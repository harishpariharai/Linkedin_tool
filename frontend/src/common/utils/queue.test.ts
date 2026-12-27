import { expect, it } from "vitest";
import type { Activity, Lead } from "@/common/types/lead";
import { blankLead } from "./lead";
import { queueEntry } from "./queue";

const NOW = new Date(2026, 11, 20, 15);
const daysAgo = (days: number, hour = 10) => new Date(2026, 11, 20 - days, hour).toISOString();
const msg = (days: number, direction: "in" | "out", hour?: number): Activity => ({
  id: `${days}${direction}${hour}`, at: daysAgo(days, hour), channel: "email", direction, title: "", text: "Hello",
});
const entry = (stage: Lead["stage"], activity: Activity[] = []) =>
  queueEntry(blankLead({ id: "1", name: "A", stage, activity }), NOW);

it("leaves New, Client and Lost out of the queue", () => {
  for (const stage of ["New", "Client", "Lost"] as const) expect(entry(stage)).toBeNull();
});
it("waits, then moves to the next follow-up when it is due", () => {
  expect(entry("Contacted", [msg(1, "out")])).toMatchObject({ column: "first", due: -1 });
  expect(entry("Contacted", [msg(2, "out")])).toMatchObject({ column: "fu2", due: 0 });
  expect(entry("Contacted", [msg(5, "out")])).toMatchObject({ column: "fu2", due: 3 });
});
it("counts two channels on one day as a single touch", () => {
  expect(entry("Contacted", [msg(1, "out", 9), msg(1, "out", 11)])).toMatchObject({ column: "first" });
});
it("ends in Nurture after five touches", () => {
  const five = (last: number) => [12, 10, 8, 6, last].map((d) => msg(d, "out"));
  expect(entry("Contacted", five(1))).toMatchObject({ column: "fu5", due: -2 });
  expect(entry("Contacted", five(3))).toMatchObject({ column: "cold", due: 0 });
});
it("asks for a reply until the team has answered", () => {
  expect(entry("Replied", [msg(3, "out"), msg(1, "in")])).toMatchObject({ column: "replied", due: 1 });
  expect(entry("Replied", [msg(1, "in"), msg(0, "out")])).toMatchObject({ column: "replied", due: null });
});
