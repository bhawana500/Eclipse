import { TaskPriority, TaskStatus } from "@/types/project";

export interface StatusColumnMeta {
    value: TaskStatus;
    label: string;
    shortLabel: string;
    description: string;
    dotClass: string;
    badgeClass: string;
    barClass: string;
    borderTopClass: string;
    headerBgClass: string;
}

export const TASK_STATUSES: StatusColumnMeta[] = [
    {
        value: "backlog",
        label: "Backlog",
        shortLabel: "Backlog",
        description: "Ideas and items queued for later",
        dotClass: "bg-slate-400",
        badgeClass: "bg-slate-500/15 text-slate-300 border-slate-500/30",
        barClass: "bg-slate-500",
        borderTopClass: "border-t-slate-400",
        headerBgClass: "bg-slate-500/8",
    },
    {
        value: "todo",
        label: "Todo",
        shortLabel: "Todo",
        description: "Ready to pick up next",
        dotClass: "bg-sky-400",
        badgeClass: "bg-sky-500/15 text-sky-400 border-sky-500/30",
        barClass: "bg-sky-500",
        borderTopClass: "border-t-sky-400",
        headerBgClass: "bg-sky-500/8",
    },
    {
        value: "in_progress",
        label: "In Progress",
        shortLabel: "In Progress",
        description: "Actively being worked on",
        dotClass: "bg-amber-400",
        badgeClass: "bg-amber-500/15 text-amber-400 border-amber-500/30",
        barClass: "bg-amber-500",
        borderTopClass: "border-t-amber-400",
        headerBgClass: "bg-amber-500/8",
    },
    {
        value: "in_review",
        label: "In Review",
        shortLabel: "Review",
        description: "Waiting for verification or review",
        dotClass: "bg-violet-400",
        badgeClass: "bg-violet-500/15 text-violet-400 border-violet-500/30",
        barClass: "bg-violet-500",
        borderTopClass: "border-t-violet-400",
        headerBgClass: "bg-violet-500/8",
    },
    {
        value: "done",
        label: "Done",
        shortLabel: "Done",
        description: "Completed and verified",
        dotClass: "bg-emerald-400",
        badgeClass: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
        barClass: "bg-emerald-500",
        borderTopClass: "border-t-emerald-400",
        headerBgClass: "bg-emerald-500/8",
    },
];

export const STATUS_MAP: Record<TaskStatus, StatusColumnMeta> = Object.fromEntries(
    TASK_STATUSES.map((item) => [item.value, item])
) as Record<TaskStatus, StatusColumnMeta>;

export interface PriorityMeta {
    value: TaskPriority;
    label: string;
    badgeClass: string;
    dotClass: string;
}

export const TASK_PRIORITIES: PriorityMeta[] = [
    {
        value: "urgent",
        label: "Urgent",
        badgeClass: "bg-rose-500/15 text-rose-400 border-rose-500/30",
        dotClass: "bg-rose-500",
    },
    {
        value: "high",
        label: "High",
        badgeClass: "bg-orange-500/15 text-orange-400 border-orange-500/30",
        dotClass: "bg-orange-500",
    },
    {
        value: "medium",
        label: "Medium",
        badgeClass: "bg-blue-500/15 text-blue-400 border-blue-500/30",
        dotClass: "bg-blue-500",
    },
    {
        value: "low",
        label: "Low",
        badgeClass: "bg-zinc-500/15 text-zinc-400 border-zinc-500/30",
        dotClass: "bg-zinc-400",
    },
];

export const PRIORITY_MAP: Record<TaskPriority, PriorityMeta> = Object.fromEntries(
    TASK_PRIORITIES.map((item) => [item.value, item])
) as Record<TaskPriority, PriorityMeta>;

export const TASK_LABELS = [
    "Feature",
    "Bug",
    "Frontend",
    "Backend",
    "Design",
    "Docs",
    "Testing",
] as const;

const LABEL_COLORS: Record<string, string> = {
    feature: "bg-indigo-500/15 text-indigo-400 border-indigo-500/30",
    bug: "bg-red-500/15 text-red-400 border-red-500/30",
    frontend: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
    backend: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    design: "bg-pink-500/15 text-pink-400 border-pink-500/30",
    docs: "bg-sky-500/15 text-sky-400 border-sky-500/30",
    testing: "bg-amber-500/15 text-amber-400 border-amber-500/30",
};

const FALLBACK_LABEL_PALETTE = [
    "bg-indigo-500/15 text-indigo-400 border-indigo-500/30",
    "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
    "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    "bg-pink-500/15 text-pink-400 border-pink-500/30",
    "bg-amber-500/15 text-amber-400 border-amber-500/30",
    "bg-violet-500/15 text-violet-400 border-violet-500/30",
];

export const getLabelBadgeClass = (label: string) => {
    const normalized = label.trim().toLowerCase();
    if (LABEL_COLORS[normalized]) {
        return LABEL_COLORS[normalized];
    }

    let hash = 0;
    for (let i = 0; i < normalized.length; i += 1) {
        hash = (hash * 31 + normalized.charCodeAt(i)) >>> 0;
    }
    return FALLBACK_LABEL_PALETTE[hash % FALLBACK_LABEL_PALETTE.length];
};

export const getTodayDateInput = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

export const isTaskOverdue = (dueDate: string | null, status: TaskStatus) => {
    if (!dueDate || status === "done") return false;
    const today = new Date().toISOString().slice(0, 10);
    return dueDate < today;
};

export const formatDueDate = (dueDate: string | null) => {
    if (!dueDate) return null;
    const date = new Date(`${dueDate}T00:00:00`);
    return date.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
    });
};
