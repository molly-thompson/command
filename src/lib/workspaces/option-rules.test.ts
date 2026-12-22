import { describe, expect, it } from "vite-plus/test";

import {
  assertOptionCanBeDeleted,
  completedAtForNewTask,
  completionUpdateForMapping,
  WorkspaceOptionError,
} from "./option-rules.ts";

describe("workspace option rules", () => {
  it("sets completion only for newly created done tasks", () => {
    const now = new Date("2026-01-01T00:00:00.000Z");

    expect(completedAtForNewTask("done", now)).toBe(now);
    expect(completedAtForNewTask("todo", now)).toBeNull();
  });

  it("derives the completion update for status mapping changes", () => {
    expect(completionUpdateForMapping("todo", "done")).toBe("set-missing");
    expect(completionUpdateForMapping("done", "cancelled")).toBe("clear");
    expect(completionUpdateForMapping("done", "done")).toBe("preserve");
    expect(completionUpdateForMapping("todo", "backlog")).toBe("preserve");
  });

  it("prevents deleting referenced, default, and final options", () => {
    expect(() =>
      assertOptionCanBeDeleted(
        "task status",
        [
          { id: "default", isDefault: true },
          { id: "used", isDefault: false },
        ],
        "used",
        true,
      ),
    ).toThrow(WorkspaceOptionError);
    expect(() =>
      assertOptionCanBeDeleted(
        "task status",
        [
          { id: "default", isDefault: true },
          { id: "other", isDefault: false },
        ],
        "default",
        false,
      ),
    ).toThrow(WorkspaceOptionError);
    expect(() =>
      assertOptionCanBeDeleted("task status", [{ id: "only", isDefault: true }], "only", false),
    ).toThrow(WorkspaceOptionError);
  });

  it("allows an unused non-default option to be deleted", () => {
    expect(() =>
      assertOptionCanBeDeleted(
        "task status",
        [
          { id: "default", isDefault: true },
          { id: "unused", isDefault: false },
        ],
        "unused",
        false,
      ),
    ).not.toThrow();
  });
});
