import { expect, it } from "vitest";
import { blankLead, systemActivity } from "@/common/utils/lead";
import { funnel, inRange, presetRange, previousRange, summarize } from "./metrics";

const NOW = new Date(2026, 11, 27, 15);
const lead = (id: string, addedOn: string) => blankLead({ id, name: id, addedOn });

it("includes both ends of a range", () => {
  const week = presetRange("d7", NOW);
  expect(inRange("2026-12-21T00:00:00", week)).toBe(true);
  expect(inRange("2026-12-27T23:59:00", week)).toBe(true);
  expect(inRange("2026-12-20T23:59:00", week)).toBe(false);
  expect(inRange("", week)).toBe(false);
});
it("compares with the days just before", () => {
  const previous = previousRange(presetRange("d7", NOW));
  expect(inRange("2026-12-20T12:00:00", previous)).toBe(true);
  expect(inRange("2026-12-14T00:00:00", previous)).toBe(true);
  expect(inRange("2026-12-13T23:00:00", previous)).toBe(false);
});
it("counts new leads by the date in the sheet", () => {
  expect(summarize([lead("a", "2026-12-22T10:00:00"), lead("b", "2026-11-02T10:00:00")], presetRange("month", NOW)).added).toBe(1);
});
it("keeps lost leads at the furthest step they reached", () => {
  const lost = { ...lead("a", ""), stage: "Lost" as const, activity: [systemActivity("", "", "Replied"), systemActivity("", "", "Lost")] };
  expect(funnel([lost, lead("b", "")]).map((step) => step.count)).toEqual([2, 1, 1, 0, 0, 0]);
});
