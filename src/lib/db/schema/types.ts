export type TaskStatus = "backlog" | "todo" | "in progress" | "done" | "cancelled";

export type TaskPriority = "low" | "medium" | "high";

export type PlanGranularity = "week" | "day" | "slot";

export type ActivityLogStatus = "success" | "denied" | "error";

export type ActivityLogChangeKind = "create" | "update" | "trash" | "restore";
