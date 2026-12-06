"use client";

import { useMemo, useState } from "react";
import { X } from "lucide-react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    getLabelBadgeClass,
    getTodayDateInput,
    TASK_LABELS,
    TASK_PRIORITIES,
    TASK_STATUSES,
} from "@/lib/task-meta";
import { cn } from "@/lib/utils";
import { Task, TaskPriority, TaskStatus } from "@/types/project";

export interface TaskFormValues {
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    label: string;
    due_date: string | null;
}

interface TaskFormModalProps {
    mode: "create" | "edit";
    initialStatus?: TaskStatus;
    task?: Task | null;
    existingLabels?: string[];
    isSubmitting: boolean;
    error: string | null;
    onClose: () => void;
    onSubmit: (values: TaskFormValues) => Promise<void>;
    onDelete?: () => Promise<void>;
}

const selectClass =
    "h-10 w-full rounded-lg border border-border bg-background/70 px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function TaskFormModal({
    mode,
    initialStatus = "todo",
    task,
    existingLabels = [],
    isSubmitting,
    error,
    onClose,
    onSubmit,
    onDelete,
}: TaskFormModalProps) {
    const [title, setTitle] = useState(task?.title ?? "");
    const [description, setDescription] = useState(task?.description ?? "");
    const [status, setStatus] = useState<TaskStatus>(task?.status ?? initialStatus);
    const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? "medium");
    const [label, setLabel] = useState(task?.label ?? "");
    const [dueDate, setDueDate] = useState(
        mode === "create" ? getTodayDateInput() : (task?.due_date ?? "")
    );

    const suggestedLabels = useMemo(() => {
        const seen = new Set<string>();
        const combined: string[] = [];
        for (const item of [...existingLabels, ...TASK_LABELS]) {
            const trimmed = item.trim();
            const key = trimmed.toLowerCase();
            if (trimmed && !seen.has(key)) {
                seen.add(key);
                combined.push(trimmed);
            }
        }
        return combined;
    }, [existingLabels]);

    const handleFormSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!title.trim()) return;

        await onSubmit({
            title: title.trim(),
            description: description.trim(),
            status,
            priority,
            label: label.trim(),
            due_date: dueDate || null,
        });
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
            onClick={onClose}
        >
            <div
                className="w-full max-w-lg rounded-md border border-border bg-card shadow-2xl"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="flex items-center justify-between border-b border-border px-5 py-4">
                    <div>
                        <h2 className="text-base font-semibold">
                            {mode === "create" ? "New project item" : `Edit item #${task?.id}`}
                        </h2>
                        <p className="text-xs text-muted-foreground">
                            Set status, priority, custom label, and due date.
                        </p>
                    </div>
                    <Button
                        variant="ghost"
                        size="icon"
                        type="button"
                        onClick={onClose}
                        aria-label="Close modal"
                    >
                        <X className="size-4" />
                    </Button>
                </div>

                <form onSubmit={handleFormSubmit} className="space-y-4 p-5">
                    {error && <Alert>{error}</Alert>}

                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-muted-foreground">
                            Title
                        </label>
                        <Input
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g., Implement role-based permissions"
                            maxLength={200}
                            autoFocus
                            required
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-muted-foreground">
                            Description
                        </label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Add context, acceptance criteria, or notes..."
                            rows={3}
                            className="w-full rounded-lg border border-border bg-background/70 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-muted-foreground">
                                Status
                            </label>
                            <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                                className={selectClass}
                            >
                                {TASK_STATUSES.map((s) => (
                                    <option key={s.value} value={s.value}>
                                        {s.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-muted-foreground">
                                Priority
                            </label>
                            <select
                                value={priority}
                                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                                className={selectClass}
                            >
                                {TASK_PRIORITIES.map((p) => (
                                    <option key={p.value} value={p.value}>
                                        {p.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <label className="text-xs font-medium text-muted-foreground">
                                    Due date
                                </label>
                                {dueDate && (
                                    <button
                                        type="button"
                                        onClick={() => setDueDate("")}
                                        className="cursor-pointer text-[11px] text-muted-foreground hover:text-foreground"
                                    >
                                        Clear
                                    </button>
                                )}
                            </div>
                            <Input
                                type="date"
                                value={dueDate}
                                onChange={(e) => setDueDate(e.target.value)}
                            />
                        </div>

                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <label className="text-xs font-medium text-muted-foreground">
                                    Label (custom or preset)
                                </label>
                                {label && (
                                    <button
                                        type="button"
                                        onClick={() => setLabel("")}
                                        className="cursor-pointer text-[11px] text-muted-foreground hover:text-foreground"
                                    >
                                        Clear
                                    </button>
                                )}
                            </div>
                            <Input
                                value={label}
                                onChange={(e) => setLabel(e.target.value)}
                                placeholder="Type your own label..."
                                maxLength={32}
                            />
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                        {suggestedLabels.map((item) => {
                            const isSelected =
                                label.trim().toLowerCase() === item.toLowerCase();
                            return (
                                <button
                                    key={item}
                                    type="button"
                                    onClick={() => setLabel(isSelected ? "" : item)}
                                    className={cn(
                                        "cursor-pointer rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-all",
                                        getLabelBadgeClass(item),
                                        isSelected
                                            ? "ring-2 ring-ring"
                                            : "opacity-75 hover:opacity-100"
                                    )}
                                >
                                    {item}
                                </button>
                            );
                        })}
                    </div>

                    <div className="flex items-center justify-between border-t border-border pt-4">
                        {mode === "edit" && onDelete ? (
                            <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                onClick={onDelete}
                                disabled={isSubmitting}
                            >
                                Delete item
                            </Button>
                        ) : (
                            <span />
                        )}

                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={onClose}
                                disabled={isSubmitting}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                size="sm"
                                isLoading={isSubmitting}
                                disabled={!title.trim()}
                            >
                                {mode === "create" ? "Create item" : "Save changes"}
                            </Button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}
