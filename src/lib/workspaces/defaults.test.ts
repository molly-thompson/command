import { describe, expect, it } from "vite-plus/test";

import { defaultTaskPriorities, defaultTaskStatuses, defaultTimeBlockTypes } from "./defaults.ts";

describe("workspace option defaults", () => {
  it.each([
    ["status", defaultTaskStatuses],
    ["priority", defaultTaskPriorities],
    ["time-block type", defaultTimeBlockTypes],
  ])("defines exactly one default %s option", (_label, options) => {
    expect(options.filter((option) => option.isDefault)).toHaveLength(1);
  });

  it("preserves status, priority, and workload semantics", () => {
    expect(defaultTaskStatuses.map((option) => option.underlyingStatus)).toEqual([
      "backlog",
      "todo",
      "in progress",
      "done",
      "cancelled",
    ]);
    expect(defaultTaskPriorities.map((option) => option.underlyingPriority)).toEqual([
      "low",
      "medium",
      "high",
    ]);
    expect(
      Object.fromEntries(defaultTimeBlockTypes.map((option) => [option.name, option.countsAsWork])),
    ).toEqual({
      meeting: true,
      appointment: false,
      personal: false,
      focus: false,
      unavailable: false,
    });
  });
});
