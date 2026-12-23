import type { TaskPriority, TaskStatus } from "#/lib/db/schema/types.ts";

export const defaultTaskStatuses = [
  {
    name: "backlog",
    color: "#6B7280",
    underlyingStatus: "backlog",
    isDefault: false,
  },
  {
    name: "todo",
    color: "#3B82F6",
    underlyingStatus: "todo",
    isDefault: true,
  },
  {
    name: "in progress",
    color: "#F59E0B",
    underlyingStatus: "in progress",
    isDefault: false,
  },
  {
    name: "done",
    color: "#10B981",
    underlyingStatus: "done",
    isDefault: false,
  },
  {
    name: "cancelled",
    color: "#EF4444",
    underlyingStatus: "cancelled",
    isDefault: false,
  },
] satisfies Array<{
  name: string;
  color: string;
  underlyingStatus: TaskStatus;
  isDefault: boolean;
}>;

export const defaultTaskPriorities = [
  {
    name: "low",
    color: "#6B7280",
    underlyingPriority: "low",
    isDefault: false,
  },
  {
    name: "medium",
    color: "#F59E0B",
    underlyingPriority: "medium",
    isDefault: true,
  },
  {
    name: "high",
    color: "#EF4444",
    underlyingPriority: "high",
    isDefault: false,
  },
] satisfies Array<{
  name: string;
  color: string;
  underlyingPriority: TaskPriority;
  isDefault: boolean;
}>;

export const defaultTimeBlockTypes = [
  {
    name: "meeting",
    color: "#8B5CF6",
    countsAsWork: true,
    isDefault: false,
  },
  {
    name: "appointment",
    color: "#3B82F6",
    countsAsWork: false,
    isDefault: false,
  },
  {
    name: "personal",
    color: "#EC4899",
    countsAsWork: false,
    isDefault: false,
  },
  {
    name: "focus",
    color: "#10B981",
    countsAsWork: false,
    isDefault: false,
  },
  {
    name: "unavailable",
    color: "#6B7280",
    countsAsWork: false,
    isDefault: true,
  },
];
