export type TaskStatus =
    | "backlog"
    | "todo"
    | "in_progress"
    | "in_review"
    | "done";

export type TaskPriority = "urgent" | "high" | "medium" | "low";

export type StatusCounts = Record<TaskStatus, number>;

export interface Task {
    id: number;
    project: number;
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    label: string;
    due_date: string | null;
    created_at: string;
}

export interface Project {
    id: number;
    name: string;
    description: string;
    created_at: string;
    tasks: Task[];
    task_count: number;
    done_count: number;
    status_counts: StatusCounts;
}
