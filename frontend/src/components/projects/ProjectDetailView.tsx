"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    ArrowLeft,
    Calendar,
    Columns3,
    GripVertical,
    Pencil,
    Plus,
    Search,
    Table2,
    Trash2,
} from "lucide-react";

import { StatusProgressBar } from "@/components/projects/StatusProgressBar";
import {
    TaskFormModal,
    TaskFormValues,
} from "@/components/projects/TaskFormModal";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getApiErrorMessage } from "@/lib/api-error";
import {
    formatDueDate,
    getLabelBadgeClass,
    isTaskOverdue,
    PRIORITY_MAP,
    STATUS_MAP,
    TASK_LABELS,
    TASK_PRIORITIES,
    TASK_STATUSES,
} from "@/lib/task-meta";
import { cn } from "@/lib/utils";
import projectService from "@/services/project.service";
import { Project, Task, TaskPriority, TaskStatus } from "@/types/project";

type ViewMode = "board" | "table";

export default function ProjectDetailView({ projectId }: { projectId: number }) {
    const [project, setProject] = useState<Project | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [viewMode, setViewMode] = useState<ViewMode>("board");
    const [searchQuery, setSearchQuery] = useState("");
    const [priorityFilter, setPriorityFilter] = useState<"all" | TaskPriority>("all");
    const [labelFilter, setLabelFilter] = useState<string>("all");

    const [modalState, setModalState] = useState<{
        mode: "create" | "edit";
        initialStatus?: TaskStatus;
        task?: Task | null;
    } | null>(null);
    const [isSubmittingModal, setIsSubmittingModal] = useState(false);
    const [modalError, setModalError] = useState<string | null>(null);

    const [draggedTaskId, setDraggedTaskId] = useState<number | null>(null);
    const [dragOverStatus, setDragOverStatus] = useState<TaskStatus | null>(null);

    const [isEditingProject, setIsEditingProject] = useState(false);
    const [editProjectName, setEditProjectName] = useState("");
    const [editProjectDesc, setEditProjectDesc] = useState("");
    const [isSavingProject, setIsSavingProject] = useState(false);

    const fetchProject = useCallback(async () => {
        const data = await projectService.get(projectId);
        setProject(data);
    }, [projectId]);

    useEffect(() => {
        let cancelled = false;

        projectService
            .get(projectId)
            .then((data) => {
                if (!cancelled) {
                    setProject(data);
                    setError(null);
                }
            })
            .catch((err) => {
                if (!cancelled) {
                    setError(
                        getApiErrorMessage(err, "This project could not be loaded.")
                    );
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setIsLoading(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [projectId]);

    const projectLabels = useMemo(() => {
        if (!project) return [...TASK_LABELS];
        const seen = new Set<string>();
        const labels: string[] = [];
        for (const t of project.tasks) {
            const trimmed = t.label.trim();
            if (trimmed && !seen.has(trimmed.toLowerCase())) {
                seen.add(trimmed.toLowerCase());
                labels.push(trimmed);
            }
        }
        return labels;
    }, [project]);

    const filteredTasks = useMemo(() => {
        if (!project) return [];
        const query = searchQuery.trim().toLowerCase();

        return project.tasks.filter((task) => {
            if (priorityFilter !== "all" && task.priority !== priorityFilter) {
                return false;
            }
            if (
                labelFilter !== "all" &&
                task.label.toLowerCase() !== labelFilter.toLowerCase()
            ) {
                return false;
            }
            if (query) {
                const matchesTitle = task.title.toLowerCase().includes(query);
                const matchesDesc = task.description.toLowerCase().includes(query);
                const matchesLabel = task.label.toLowerCase().includes(query);
                if (!matchesTitle && !matchesDesc && !matchesLabel) {
                    return false;
                }
            }
            return true;
        });
    }, [project, searchQuery, priorityFilter, labelFilter]);

    const handlePatchTask = async (
        taskId: number,
        payload: Parameters<typeof projectService.updateTask>[1]
    ) => {
        setError(null);
        try {
            await projectService.updateTask(taskId, payload);
            await fetchProject();
        } catch (err) {
            setError(getApiErrorMessage(err));
        }
    };

    const handleDeleteTask = async (task: Task) => {
        setError(null);
        try {
            await projectService.removeTask(task.id);
            await fetchProject();
        } catch (err) {
            setError(getApiErrorMessage(err));
        }
    };

    const handleModalSubmit = async (values: TaskFormValues) => {
        if (!modalState) return;
        setIsSubmittingModal(true);
        setModalError(null);

        try {
            if (modalState.mode === "create") {
                await projectService.createTask({
                    project: projectId,
                    ...values,
                });
            } else if (modalState.task) {
                await projectService.updateTask(modalState.task.id, values);
            }
            await fetchProject();
            setModalState(null);
        } catch (err) {
            setModalError(getApiErrorMessage(err));
        } finally {
            setIsSubmittingModal(false);
        }
    };

    const handleModalDelete = async () => {
        if (!modalState?.task) return;
        setIsSubmittingModal(true);
        setModalError(null);

        try {
            await projectService.removeTask(modalState.task.id);
            await fetchProject();
            setModalState(null);
        } catch (err) {
            setModalError(getApiErrorMessage(err));
        } finally {
            setIsSubmittingModal(false);
        }
    };

    const handleDropOnColumn = async (targetStatus: TaskStatus) => {
        const taskId = draggedTaskId;
        setDraggedTaskId(null);
        setDragOverStatus(null);

        if (!taskId || !project) return;
        const task = project.tasks.find((item) => item.id === taskId);
        if (!task || task.status === targetStatus) return;

        // Optimistically move card immediately, then sync with backend
        setProject((prev) =>
            prev
                ? {
                      ...prev,
                      tasks: prev.tasks.map((item) =>
                          item.id === taskId ? { ...item, status: targetStatus } : item
                      ),
                  }
                : prev
        );

        await handlePatchTask(taskId, { status: targetStatus });
    };

    const handleSaveProject = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!editProjectName.trim()) return;
        setIsSavingProject(true);
        setError(null);
        try {
            await projectService.update(projectId, {
                name: editProjectName.trim(),
                description: editProjectDesc.trim(),
            });
            await fetchProject();
            setIsEditingProject(false);
        } catch (err) {
            setError(getApiErrorMessage(err));
        } finally {
            setIsSavingProject(false);
        }
    };

    const backLink = (
        <Link
            href="/projects"
            className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
            <ArrowLeft className="size-4" />
            All projects
        </Link>
    );

    if (isLoading) {
        return <p className="text-sm text-muted-foreground">Loading project board...</p>;
    }

    if (project === null) {
        return (
            <div>
                {backLink}
                <Alert>{error || "Project not found."}</Alert>
            </div>
        );
    }

    const completionPercent =
        project.task_count > 0
            ? Math.round((project.done_count / project.task_count) * 100)
            : 0;

    return (
        <div className="space-y-6">
            <div>
                {backLink}

                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    {isEditingProject ? (
                        <form
                            onSubmit={handleSaveProject}
                            className="flex flex-1 flex-col gap-2 rounded-xl border border-border bg-card p-3 sm:max-w-xl"
                        >
                            <Input
                                value={editProjectName}
                                onChange={(e) => setEditProjectName(e.target.value)}
                                placeholder="Project name"
                                maxLength={200}
                                required
                            />
                            <Input
                                value={editProjectDesc}
                                onChange={(e) => setEditProjectDesc(e.target.value)}
                                placeholder="Project description (optional)"
                                maxLength={400}
                            />
                            <div className="flex items-center gap-2">
                                <Button
                                    type="submit"
                                    size="sm"
                                    isLoading={isSavingProject}
                                    disabled={!editProjectName.trim()}
                                >
                                    Save
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setIsEditingProject(false)}
                                >
                                    Cancel
                                </Button>
                            </div>
                        </form>
                    ) : (
                        <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2.5">
                                <h1 className="text-2xl font-semibold tracking-tight">
                                    {project.name}
                                </h1>
                                <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                                    {completionPercent}% complete
                                </span>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="size-7 text-muted-foreground hover:text-foreground"
                                    title="Edit project details"
                                    onClick={() => {
                                        setEditProjectName(project.name);
                                        setEditProjectDesc(project.description);
                                        setIsEditingProject(true);
                                    }}
                                >
                                    <Pencil className="size-3.5" />
                                </Button>
                            </div>
                            {project.description && (
                                <p className="max-w-2xl text-sm text-muted-foreground">
                                    {project.description}
                                </p>
                            )}
                        </div>
                    )}

                    <Button
                        size="sm"
                        onClick={() => {
                            setModalError(null);
                            setModalState({ mode: "create", initialStatus: "todo" });
                        }}
                    >
                        <Plus className="size-4" />
                        Add item
                    </Button>
                </div>

                {/* Progress bar + workflow status breakdown */}
                <div className="mt-4 rounded-md border border-border bg-card p-3.5">
                    <StatusProgressBar
                        total={project.task_count}
                        counts={project.status_counts}
                        doneCount={project.done_count}
                    />
                    <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-muted-foreground">
                        <span className="font-medium text-foreground">
                            {project.task_count} items
                        </span>
                        {TASK_STATUSES.map((statusMeta) => (
                            <span
                                key={statusMeta.value}
                                className="inline-flex items-center gap-1.5"
                            >
                                <span
                                    className={cn(
                                        "size-2 rounded-full",
                                        statusMeta.dotClass
                                    )}
                                />
                                {statusMeta.label}:{" "}
                                <strong className="font-medium text-foreground">
                                    {project.status_counts?.[statusMeta.value] ?? 0}
                                </strong>
                            </span>
                        ))}
                    </div>
                </div>
            </div>

            {error && <Alert>{error}</Alert>}

            {/* GitHub Projects Toolbar */}
            <div className="flex flex-col gap-2.5 rounded-md border border-border bg-card p-2.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-1 rounded-md border border-border bg-background p-0.5">
                    <button
                        type="button"
                        onClick={() => setViewMode("board")}
                        className={cn(
                            "inline-flex cursor-pointer items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors",
                            viewMode === "board"
                                ? "bg-muted text-foreground"
                                : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        <Columns3 className="size-3.5" />
                        Board
                    </button>
                    <button
                        type="button"
                        onClick={() => setViewMode("table")}
                        className={cn(
                            "inline-flex cursor-pointer items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors",
                            viewMode === "table"
                                ? "bg-muted text-foreground"
                                : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        <Table2 className="size-3.5" />
                        Table
                    </button>
                </div>

                <div className="flex flex-1 flex-wrap items-center gap-2 sm:justify-end">
                    <div className="relative min-w-[180px] flex-1 sm:max-w-xs">
                        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Filter items..."
                            className="h-8 pl-8 text-xs"
                        />
                    </div>

                    <select
                        value={priorityFilter}
                        onChange={(e) =>
                            setPriorityFilter(e.target.value as "all" | TaskPriority)
                        }
                        className="h-8 rounded-md border border-border bg-background px-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                        aria-label="Filter by priority"
                    >
                        <option value="all">All priorities</option>
                        {TASK_PRIORITIES.map((p) => (
                            <option key={p.value} value={p.value}>
                                Priority: {p.label}
                            </option>
                        ))}
                    </select>

                    <select
                        value={labelFilter}
                        onChange={(e) => setLabelFilter(e.target.value)}
                        className="h-8 rounded-md border border-border bg-background px-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                        aria-label="Filter by label"
                    >
                        <option value="all">All labels</option>
                        {projectLabels.map((label) => (
                            <option key={label} value={label}>
                                Label: {label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* BOARD (KANBAN) VIEW */}
            {viewMode === "board" ? (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                    {TASK_STATUSES.map((column) => {
                        const columnTasks = filteredTasks.filter(
                            (task) => task.status === column.value
                        );
                        const isDropTarget = dragOverStatus === column.value;

                        return (
                            <section
                                key={column.value}
                                onDragOver={(e) => {
                                    e.preventDefault();
                                    if (dragOverStatus !== column.value) {
                                        setDragOverStatus(column.value);
                                    }
                                }}
                                onDragLeave={() => {
                                    if (dragOverStatus === column.value) {
                                        setDragOverStatus(null);
                                    }
                                }}
                                onDrop={(e) => {
                                    e.preventDefault();
                                    void handleDropOnColumn(column.value);
                                }}
                                className={cn(
                                    "flex min-h-[440px] flex-col rounded-md border border-border bg-background/50 transition-colors",
                                    isDropTarget && "border-ring bg-muted/40"
                                )}
                            >
                                {/* Column header */}
                                <div className="flex items-center justify-between border-b border-border bg-card px-3 py-2.5">
                                    <div className="flex min-w-0 items-center gap-2">
                                        <span
                                            className={cn(
                                                "size-2.5 shrink-0 rounded-full",
                                                column.dotClass
                                            )}
                                        />
                                        <h2 className="truncate text-xs font-semibold">
                                            {column.label}
                                        </h2>
                                        <span className="rounded-full bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                                            {columnTasks.length}
                                        </span>
                                    </div>

                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="size-6 shrink-0"
                                        title={`Add item to ${column.label}`}
                                        onClick={() => {
                                            setModalError(null);
                                            setModalState({
                                                mode: "create",
                                                initialStatus: column.value,
                                            });
                                        }}
                                    >
                                        <Plus className="size-3.5" />
                                    </Button>
                                </div>

                                {/* Cards list */}
                                <div className="flex flex-1 flex-col gap-2 p-2">
                                    {columnTasks.length === 0 ? (
                                        <div className="flex flex-1 items-center justify-center rounded border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                                            Drop items here
                                        </div>
                                    ) : (
                                        columnTasks.map((task) => {
                                            const priorityMeta = PRIORITY_MAP[task.priority];
                                            const overdue = isTaskOverdue(
                                                task.due_date,
                                                task.status
                                            );
                                            const formattedDate = formatDueDate(task.due_date);

                                            return (
                                                <article
                                                    key={task.id}
                                                    draggable
                                                    onDragStart={() => setDraggedTaskId(task.id)}
                                                    onDragEnd={() => {
                                                        setDraggedTaskId(null);
                                                        setDragOverStatus(null);
                                                    }}
                                                    className={cn(
                                                        "group cursor-grab rounded-md border border-border bg-card p-3 transition-colors hover:border-muted-foreground/60 active:cursor-grabbing",
                                                        draggedTaskId === task.id && "opacity-50"
                                                    )}
                                                >
                                                    <div className="mb-1.5 flex items-center justify-between gap-2">
                                                        <div className="flex items-center gap-1.5">
                                                            <GripVertical className="size-3 text-muted-foreground/60" />
                                                            <span className="font-mono text-[11px] text-muted-foreground">
                                                                #{task.id}
                                                            </span>
                                                        </div>

                                                        <div className="flex items-center gap-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setModalError(null);
                                                                    setModalState({
                                                                        mode: "edit",
                                                                        task,
                                                                    });
                                                                }}
                                                                className="cursor-pointer rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                                                                title="Edit item"
                                                            >
                                                                <Pencil className="size-3" />
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    void handleDeleteTask(task)
                                                                }
                                                                className="cursor-pointer rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                                                                title="Delete item"
                                                            >
                                                                <Trash2 className="size-3" />
                                                            </button>
                                                        </div>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setModalError(null);
                                                            setModalState({
                                                                mode: "edit",
                                                                task,
                                                            });
                                                        }}
                                                        className="w-full cursor-pointer text-left"
                                                    >
                                                        <h3
                                                            className={cn(
                                                                "text-[13px] font-medium leading-snug",
                                                                task.status === "done" &&
                                                                    "text-muted-foreground line-through"
                                                            )}
                                                        >
                                                            {task.title}
                                                        </h3>
                                                        {task.description && (
                                                            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                                                                {task.description}
                                                            </p>
                                                        )}
                                                    </button>

                                                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                                                        <span
                                                            className={cn(
                                                                "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium",
                                                                priorityMeta.badgeClass
                                                            )}
                                                        >
                                                            <span
                                                                className={cn(
                                                                    "size-1.5 rounded-full",
                                                                    priorityMeta.dotClass
                                                                )}
                                                            />
                                                            {priorityMeta.label}
                                                        </span>
                                                        {task.label && (
                                                            <span
                                                                className={cn(
                                                                    "rounded-full border px-2 py-0.5 text-[10px] font-medium",
                                                                    getLabelBadgeClass(
                                                                        task.label
                                                                    )
                                                                )}
                                                            >
                                                                {task.label}
                                                            </span>
                                                        )}
                                                    </div>

                                                    {formattedDate && (
                                                        <div className="mt-2 flex items-center gap-1 text-[11px]">
                                                            <Calendar
                                                                className={cn(
                                                                    "size-3",
                                                                    overdue
                                                                        ? "text-destructive"
                                                                        : "text-muted-foreground"
                                                                )}
                                                            />
                                                            <span
                                                                className={cn(
                                                                    overdue
                                                                        ? "font-medium text-destructive"
                                                                        : "text-muted-foreground"
                                                                )}
                                                            >
                                                                {overdue
                                                                    ? `Overdue (${formattedDate})`
                                                                    : formattedDate}
                                                            </span>
                                                        </div>
                                                    )}
                                                </article>
                                            );
                                        })
                                    )}
                                </div>

                                {/* Column footer quick add */}
                                <button
                                    type="button"
                                    onClick={() => {
                                        setModalError(null);
                                        setModalState({
                                            mode: "create",
                                            initialStatus: column.value,
                                        });
                                    }}
                                    className="flex cursor-pointer items-center gap-1.5 border-t border-border px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
                                >
                                    <Plus className="size-3.5" />
                                    Add item
                                </button>
                            </section>
                        );
                    })}
                </div>
            ) : (
                /* TABLE VIEW (GitHub Projects Table) */
                <div className="overflow-x-auto rounded-md border border-border bg-card">
                    <table className="w-full border-collapse text-left text-sm">
                        <thead>
                            <tr className="border-b border-border bg-muted/40 text-xs font-medium text-muted-foreground">
                                <th className="px-4 py-3">#</th>
                                <th className="px-4 py-3">Title</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3">Priority</th>
                                <th className="px-4 py-3">Label</th>
                                <th className="px-4 py-3">Due date</th>
                                <th className="px-4 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {filteredTasks.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="px-4 py-10 text-center text-sm text-muted-foreground"
                                    >
                                        No matching items found.
                                    </td>
                                </tr>
                            ) : (
                                filteredTasks.map((task) => {
                                    const statusMeta = STATUS_MAP[task.status];
                                    const priorityMeta = PRIORITY_MAP[task.priority];
                                    const overdue = isTaskOverdue(
                                        task.due_date,
                                        task.status
                                    );
                                    const formattedDate = formatDueDate(task.due_date);

                                    return (
                                        <tr
                                            key={task.id}
                                            className="transition-colors hover:bg-muted/30"
                                        >
                                            <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                                                #{task.id}
                                            </td>
                                            <td className="max-w-xs px-4 py-3">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setModalError(null);
                                                        setModalState({
                                                            mode: "edit",
                                                            task,
                                                        });
                                                    }}
                                                    className="cursor-pointer text-left hover:underline"
                                                >
                                                    <p
                                                        className={cn(
                                                            "font-medium",
                                                            task.status === "done" &&
                                                                "text-muted-foreground line-through"
                                                        )}
                                                    >
                                                        {task.title}
                                                    </p>
                                                    {task.description && (
                                                        <p className="truncate text-xs text-muted-foreground">
                                                            {task.description}
                                                        </p>
                                                    )}
                                                </button>
                                            </td>
                                            <td className="px-4 py-3">
                                                <select
                                                    value={task.status}
                                                    onChange={(e) =>
                                                        void handlePatchTask(task.id, {
                                                            status: e.target.value as TaskStatus,
                                                        })
                                                    }
                                                    className={cn(
                                                        "h-7 cursor-pointer rounded-full border px-2.5 text-xs font-medium focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
                                                        statusMeta.badgeClass
                                                    )}
                                                >
                                                    {TASK_STATUSES.map((s) => (
                                                        <option
                                                            key={s.value}
                                                            value={s.value}
                                                            className="bg-card text-foreground"
                                                        >
                                                            {s.label}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>
                                            <td className="px-4 py-3">
                                                <select
                                                    value={task.priority}
                                                    onChange={(e) =>
                                                        void handlePatchTask(task.id, {
                                                            priority: e.target
                                                                .value as TaskPriority,
                                                        })
                                                    }
                                                    className={cn(
                                                        "h-7 cursor-pointer rounded-full border px-2.5 text-xs font-medium focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
                                                        priorityMeta.badgeClass
                                                    )}
                                                >
                                                    {TASK_PRIORITIES.map((p) => (
                                                        <option
                                                            key={p.value}
                                                            value={p.value}
                                                            className="bg-card text-foreground"
                                                        >
                                                            {p.label}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>
                                            <td className="px-4 py-3">
                                                {task.label ? (
                                                    <span
                                                        className={cn(
                                                            "inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium",
                                                            getLabelBadgeClass(task.label)
                                                        )}
                                                    >
                                                        {task.label}
                                                    </span>
                                                ) : (
                                                    <span className="text-xs text-muted-foreground">
                                                        —
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-xs">
                                                {formattedDate ? (
                                                    <span
                                                        className={cn(
                                                            overdue
                                                                ? "font-medium text-destructive"
                                                                : "text-muted-foreground"
                                                        )}
                                                    >
                                                        {overdue
                                                            ? `Overdue (${formattedDate})`
                                                            : formattedDate}
                                                    </span>
                                                ) : (
                                                    <span className="text-muted-foreground">—</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <div className="inline-flex items-center gap-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="size-7"
                                                        title="Edit item"
                                                        onClick={() => {
                                                            setModalError(null);
                                                            setModalState({
                                                                mode: "edit",
                                                                task,
                                                            });
                                                        }}
                                                    >
                                                        <Pencil className="size-3.5" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="size-7 text-muted-foreground hover:text-destructive"
                                                        title="Delete item"
                                                        onClick={() =>
                                                            void handleDeleteTask(task)
                                                        }
                                                    >
                                                        <Trash2 className="size-3.5" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {modalState && (
                <TaskFormModal
                    mode={modalState.mode}
                    initialStatus={modalState.initialStatus}
                    task={modalState.task}
                    existingLabels={projectLabels}
                    isSubmitting={isSubmittingModal}
                    error={modalError}
                    onClose={() => setModalState(null)}
                    onSubmit={handleModalSubmit}
                    onDelete={
                        modalState.mode === "edit" ? handleModalDelete : undefined
                    }
                />
            )}
        </div>
    );
}
