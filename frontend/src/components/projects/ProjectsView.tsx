"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, FolderKanban, Plus, Trash2 } from "lucide-react";

import { PageHeader } from "@/components/layout/PageHeader";
import { StatusProgressBar } from "@/components/projects/StatusProgressBar";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getApiErrorMessage } from "@/lib/api-error";
import { TASK_STATUSES } from "@/lib/task-meta";
import { cn } from "@/lib/utils";
import projectService from "@/services/project.service";
import { Project } from "@/types/project";

export default function ProjectsView() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [isCreating, setIsCreating] = useState(false);

    const fetchProjects = useCallback(async () => {
        const data = await projectService.list();
        setProjects(data);
    }, []);

    useEffect(() => {
        let cancelled = false;

        projectService
            .list()
            .then((data) => {
                if (!cancelled) {
                    setProjects(data);
                    setError(null);
                }
            })
            .catch((err) => {
                if (!cancelled) {
                    setError(getApiErrorMessage(err));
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
    }, []);

    const handleCreate = async (event: React.FormEvent) => {
        event.preventDefault();
        setIsCreating(true);
        setError(null);

        try {
            await projectService.create(name.trim(), description.trim());
            setName("");
            setDescription("");
            await fetchProjects();
        } catch (err) {
            setError(getApiErrorMessage(err));
        } finally {
            setIsCreating(false);
        }
    };

    const handleDelete = async (project: Project) => {
        const isSure = window.confirm(
            `Delete "${project.name}" and all of its tasks?`
        );

        if (!isSure) {
            return;
        }

        setError(null);

        try {
            await projectService.remove(project.id);
            await fetchProjects();
        } catch (err) {
            setError(getApiErrorMessage(err));
        }
    };

    if (isLoading) {
        return <p className="text-sm text-muted-foreground">Loading projects...</p>;
    }

    return (
        <>
            <PageHeader
                title="Projects"
                description="Track work across Kanban boards and tables."
            />

            <Card className="mb-6">
                <CardContent className="p-4">
                    <form
                        onSubmit={handleCreate}
                        className="flex flex-col gap-2 sm:flex-row"
                    >
                        <Input
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            placeholder="New project name (e.g., E-Commerce Platform)"
                            maxLength={200}
                            className="sm:max-w-xs"
                        />
                        <Input
                            value={description}
                            onChange={(event) => setDescription(event.target.value)}
                            placeholder="Short description (optional)"
                            maxLength={400}
                            className="flex-1"
                        />
                        <Button
                            type="submit"
                            isLoading={isCreating}
                            disabled={name.trim() === ""}
                        >
                            {!isCreating && <Plus className="size-4" />}
                            Create project
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {error && (
                <div className="mb-6">
                    <Alert>{error}</Alert>
                </div>
            )}

            {projects.length === 0 && (
                <Card className="border-dashed">
                    <CardContent className="flex flex-col items-center py-12 text-center">
                        <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-muted">
                            <FolderKanban className="size-5 text-muted-foreground" />
                        </div>
                        <h2 className="font-semibold">No projects yet</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Create your first project using the bar above.
                        </p>
                    </CardContent>
                </Card>
            )}

            <div className="grid gap-4 md:grid-cols-2">
                {projects.map((project) => {
                    const percent =
                        project.task_count > 0
                            ? Math.round((project.done_count / project.task_count) * 100)
                            : 0;

                    return (
                        <Card
                            key={project.id}
                            className="transition-colors hover:border-muted-foreground/50"
                        >
                            <CardContent className="flex flex-col gap-4 p-5">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0 flex-1">
                                        <Link
                                            href={`/projects/${project.id}`}
                                            className="inline-flex items-center gap-2 text-base font-semibold hover:underline"
                                        >
                                            <FolderKanban className="size-4 shrink-0 text-muted-foreground" />
                                            <span className="truncate">{project.name}</span>
                                        </Link>
                                        {project.description && (
                                            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                                                {project.description}
                                            </p>
                                        )}
                                    </div>

                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleDelete(project)}
                                        title="Delete project"
                                        className="shrink-0 text-muted-foreground hover:text-destructive"
                                    >
                                        <Trash2 className="size-4" />
                                    </Button>
                                </div>

                                <div className="space-y-2.5">
                                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                                        <span>
                                            {project.done_count} of {project.task_count} items done
                                        </span>
                                        <span className="font-medium text-foreground">
                                            {percent}%
                                        </span>
                                    </div>

                                    <StatusProgressBar
                                        total={project.task_count}
                                        counts={project.status_counts}
                                        doneCount={project.done_count}
                                    />

                                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
                                            {TASK_STATUSES.map((s) => {
                                                const count =
                                                    project.status_counts?.[s.value] ?? 0;
                                                if (!count) return null;
                                                return (
                                                    <span
                                                        key={s.value}
                                                        className="inline-flex items-center gap-1"
                                                    >
                                                        <span
                                                            className={cn(
                                                                "size-1.5 rounded-full",
                                                                s.dotClass
                                                            )}
                                                        />
                                                        {s.shortLabel} {count}
                                                    </span>
                                                );
                                            })}
                                        </div>

                                        <Link
                                            href={`/projects/${project.id}`}
                                            className="inline-flex items-center gap-1 text-xs font-medium text-foreground hover:underline"
                                        >
                                            Open board
                                            <ArrowRight className="size-3.5" />
                                        </Link>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>
        </>
    );
}
