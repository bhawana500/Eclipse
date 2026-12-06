"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    AlertTriangle,
    ArrowRight,
    CheckCircle2,
    Clock,
    FolderKanban,
    Layers,
} from "lucide-react";

import { PageHeader } from "@/components/layout/PageHeader";
import { StatusProgressBar } from "@/components/projects/StatusProgressBar";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import {
    formatDueDate,
    isTaskOverdue,
    PRIORITY_MAP,
    STATUS_MAP,
    TASK_STATUSES,
} from "@/lib/task-meta";
import { cn } from "@/lib/utils";
import projectService from "@/services/project.service";
import { Project, StatusCounts, Task } from "@/types/project";

const getGreeting = () => {
    const hour = new Date().getHours();

    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
};

export default function DashboardView() {
    const { user } = useAuth();
    const [projects, setProjects] = useState<Project[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;

        projectService
            .list()
            .then((data) => {
                if (!cancelled) {
                    setProjects(data);
                }
            })
            .catch(() => {
                // Keep empty state on failure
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

    const stats = useMemo(() => {
        const totals: StatusCounts = {
            backlog: 0,
            todo: 0,
            in_progress: 0,
            in_review: 0,
            done: 0,
        };

        let totalTasks = 0;
        let urgentOrOverdueCount = 0;

        const attentionList: Array<{ task: Task; projectName: string }> = [];

        for (const project of projects) {
            totalTasks += project.task_count;
            for (const s of TASK_STATUSES) {
                totals[s.value] += project.status_counts?.[s.value] ?? 0;
            }
            for (const task of project.tasks ?? []) {
                const overdue = isTaskOverdue(task.due_date, task.status);
                if (
                    task.status !== "done" &&
                    (overdue || task.priority === "urgent" || task.priority === "high")
                ) {
                    if (overdue || task.priority === "urgent") {
                        urgentOrOverdueCount += 1;
                    }
                    attentionList.push({ task, projectName: project.name });
                }
            }
        }

        // Sort attention items: overdue first, then urgent, then high
        attentionList.sort((a, b) => {
            const aOverdue = isTaskOverdue(a.task.due_date, a.task.status) ? 0 : 1;
            const bOverdue = isTaskOverdue(b.task.due_date, b.task.status) ? 0 : 1;
            if (aOverdue !== bOverdue) return aOverdue - bOverdue;

            const rank = { urgent: 0, high: 1, medium: 2, low: 3 };
            return rank[a.task.priority] - rank[b.task.priority];
        });

        const activeCount = totals.in_progress + totals.in_review;
        const doneCount = totals.done;
        const completionRate =
            totalTasks > 0 ? Math.round((doneCount / totalTasks) * 100) : 0;

        return {
            totals,
            totalTasks,
            activeCount,
            doneCount,
            completionRate,
            urgentOrOverdueCount,
            attentionList: attentionList.slice(0, 5),
        };
    }, [projects]);

    return (
        <div className="space-y-6">
            <PageHeader
                title={`${getGreeting()}, ${user?.first_name || user?.username}`}
                description="Live overview of your projects, workflow stages, and urgent tasks."
            />

            {/* Top 4 KPI cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardContent className="flex items-center justify-between p-4">
                        <div>
                            <p className="text-xs font-medium text-muted-foreground">
                                Projects
                            </p>
                            <p className="mt-1 text-2xl font-semibold">{projects.length}</p>
                        </div>
                        <div className="flex size-9 items-center justify-center rounded-md border border-border bg-muted text-muted-foreground">
                            <FolderKanban className="size-4" />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="flex items-center justify-between p-4">
                        <div>
                            <p className="text-xs font-medium text-muted-foreground">
                                Active (Progress + Review)
                            </p>
                            <p className="mt-1 text-2xl font-semibold">{stats.activeCount}</p>
                        </div>
                        <div className="flex size-9 items-center justify-center rounded-md border border-amber-500/30 bg-amber-500/10 text-amber-400">
                            <Clock className="size-4" />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="flex items-center justify-between p-4">
                        <div>
                            <p className="text-xs font-medium text-muted-foreground">
                                Completed
                            </p>
                            <p className="mt-1 text-2xl font-semibold">
                                {stats.doneCount}
                                <span className="ml-1.5 text-sm font-normal text-muted-foreground">
                                    / {stats.totalTasks} ({stats.completionRate}%)
                                </span>
                            </p>
                        </div>
                        <div className="flex size-9 items-center justify-center rounded-md border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                            <CheckCircle2 className="size-4" />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="flex items-center justify-between p-4">
                        <div>
                            <p className="text-xs font-medium text-muted-foreground">
                                Urgent / Overdue
                            </p>
                            <p className="mt-1 text-2xl font-semibold">
                                {stats.urgentOrOverdueCount}
                            </p>
                        </div>
                        <div className="flex size-9 items-center justify-center rounded-md border border-rose-500/30 bg-rose-500/10 text-rose-400">
                            <AlertTriangle className="size-4" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                {/* Workflow breakdown */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <Layers className="size-4 text-muted-foreground" />
                            Workflow breakdown
                        </CardTitle>
                        <CardDescription>
                            Items across all project boards.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <StatusProgressBar
                            total={stats.totalTasks}
                            counts={stats.totals}
                            doneCount={stats.doneCount}
                        />
                        <ul className="space-y-2.5 text-sm">
                            {TASK_STATUSES.map((statusMeta) => {
                                const count = stats.totals[statusMeta.value];
                                const pct =
                                    stats.totalTasks > 0
                                        ? Math.round((count / stats.totalTasks) * 100)
                                        : 0;

                                return (
                                    <li
                                        key={statusMeta.value}
                                        className="flex items-center justify-between"
                                    >
                                        <span className="inline-flex items-center gap-2 text-muted-foreground">
                                            <span
                                                className={cn(
                                                    "size-2 rounded-full",
                                                    statusMeta.dotClass
                                                )}
                                            />
                                            {statusMeta.label}
                                        </span>
                                        <span className="font-medium">
                                            {count}{" "}
                                            <span className="text-xs font-normal text-muted-foreground">
                                                ({pct}%)
                                            </span>
                                        </span>
                                    </li>
                                );
                            })}
                        </ul>
                    </CardContent>
                </Card>

                {/* Needs attention */}
                <Card className="lg:col-span-2">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="text-base">Needs attention</CardTitle>
                            <CardDescription>
                                Overdue, urgent, and high-priority items across boards.
                            </CardDescription>
                        </div>
                        <Link
                            href="/projects"
                            className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                        >
                            All boards
                            <ArrowRight className="size-3.5" />
                        </Link>
                    </CardHeader>
                    <CardContent>
                        {isLoading ? (
                            <p className="py-6 text-sm text-muted-foreground">
                                Loading workspace items...
                            </p>
                        ) : stats.attentionList.length === 0 ? (
                            <p className="py-6 text-sm text-muted-foreground">
                                You are all caught up — no urgent or overdue tasks right now.
                            </p>
                        ) : (
                            <ul className="divide-y divide-border">
                                {stats.attentionList.map(({ task, projectName }) => {
                                    const priorityMeta = PRIORITY_MAP[task.priority];
                                    const statusMeta = STATUS_MAP[task.status];
                                    const overdue = isTaskOverdue(
                                        task.due_date,
                                        task.status
                                    );
                                    const formatted = formatDueDate(task.due_date);

                                    return (
                                        <li key={task.id}>
                                            <Link
                                                href={`/projects/${task.project}`}
                                                className="-mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-3 hover:bg-muted"
                                            >
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="truncate text-sm font-medium">
                                                            {task.title}
                                                        </span>
                                                        <span
                                                            className={cn(
                                                                "rounded-full border px-2 py-0.5 text-[10px] font-medium",
                                                                priorityMeta.badgeClass
                                                            )}
                                                        >
                                                            {priorityMeta.label}
                                                        </span>
                                                        <span
                                                            className={cn(
                                                                "rounded-full border px-2 py-0.5 text-[10px] font-medium",
                                                                statusMeta.badgeClass
                                                            )}
                                                        >
                                                            {statusMeta.shortLabel}
                                                        </span>
                                                    </div>
                                                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                                        {projectName}
                                                        {formatted &&
                                                            ` · ${
                                                                overdue
                                                                    ? `Overdue (${formatted})`
                                                                    : `Due ${formatted}`
                                                            }`}
                                                    </p>
                                                </div>
                                                <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </CardContent>
                </Card>

                {/* Project boards */}
                <Card className="lg:col-span-3">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-base">Your project boards</CardTitle>
                        <Link
                            href="/projects"
                            className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                        >
                            Manage all
                            <ArrowRight className="size-3.5" />
                        </Link>
                    </CardHeader>
                    <CardContent>
                        {projects.length === 0 ? (
                            <div className="flex flex-col items-center py-10 text-center">
                                <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-muted">
                                    <FolderKanban className="size-5 text-muted-foreground" />
                                </div>
                                <h3 className="font-semibold">No projects yet</h3>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Create a project to start adding items.
                                </p>
                                <Link
                                    href="/projects"
                                    className="mt-4 inline-flex items-center gap-1 text-sm font-medium hover:underline"
                                >
                                    Go to projects
                                    <ArrowRight className="size-3.5" />
                                </Link>
                            </div>
                        ) : (
                            <ul className="divide-y divide-border">
                                {projects.map((project) => (
                                    <li key={project.id}>
                                        <Link
                                            href={`/projects/${project.id}`}
                                            className="-mx-2 flex items-center gap-4 rounded-lg px-2 py-3 hover:bg-muted"
                                        >
                                            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                                                <FolderKanban className="size-4 text-muted-foreground" />
                                            </div>
                                            <div className="min-w-0 flex-1 space-y-1.5">
                                                <div className="flex items-center justify-between gap-2">
                                                    <p className="truncate text-sm font-medium">
                                                        {project.name}
                                                    </p>
                                                    <span className="shrink-0 text-xs text-muted-foreground">
                                                        {project.done_count}/{project.task_count}{" "}
                                                        done
                                                    </span>
                                                </div>
                                                <StatusProgressBar
                                                    total={project.task_count}
                                                    counts={project.status_counts}
                                                    doneCount={project.done_count}
                                                    className="h-1.5"
                                                />
                                            </div>
                                            <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
