import { TASK_STATUSES } from "@/lib/task-meta";
import { cn } from "@/lib/utils";
import { StatusCounts } from "@/types/project";

interface StatusProgressBarProps {
    total: number;
    counts?: Partial<StatusCounts>;
    doneCount?: number;
    className?: string;
}

export function StatusProgressBar({
    total,
    counts,
    doneCount = 0,
    className,
}: StatusProgressBarProps) {
    if (total === 0) {
        return (
            <div className={cn("h-2 w-full overflow-hidden rounded-full bg-muted", className)} />
        );
    }

    const orderedStatuses = [...TASK_STATUSES].reverse(); // done -> in_review -> in_progress -> todo -> backlog

    return (
        <div
            className={cn(
                "flex h-1.5 w-full overflow-hidden rounded-full bg-muted",
                className
            )}
            title={`${doneCount} of ${total} tasks done`}
        >
            {orderedStatuses.map((statusMeta) => {
                const count =
                    counts?.[statusMeta.value] ??
                    (statusMeta.value === "done" ? doneCount : 0);
                if (!count) return null;

                const widthPercent = (count / total) * 100;
                return (
                    <div
                        key={statusMeta.value}
                        className={cn("h-full transition-all duration-300", statusMeta.barClass)}
                        style={{ width: `${widthPercent}%` }}
                        title={`${statusMeta.label}: ${count}`}
                    />
                );
            })}
        </div>
    );
}
