import { expect, it } from "vitest";
import { blankLead, newActivity } from "@/common/utils/lead";
import { buildAlerts } from "./alerts";

const NOW = new Date(2026, 11, 27, 15);
const reply = { ...newActivity({ channel: "email", direction: "in", title: "", text: "Price?" }), at: new Date(2026, 11, 27, 9).toISOString() };

it("puts replies and due reminders first, and leaves future reminders out", () => {
  const alerts = buildAlerts(
    [
      blankLead({ id: "a", name: "A", owner: "Neha", stage: "Replied", activity: [reply] }),
      blankLead({ id: "b", name: "B", owner: "Neha", reminder: { at: "2026-12-27T18:00", note: "Call" } }),
      blankLead({ id: "c", name: "C", owner: "Neha", reminder: { at: "2026-12-29T10:00", note: "Later" } }),
    ],
    NOW,
  );
  expect(alerts.filter((alert) => alert.urgent).map((alert) => alert.title)).toEqual(["A is waiting for a reply", "B: Call"]);
  expect(alerts.some((alert) => alert.title.includes("not assigned"))).toBe(false);
});
it("counts unassigned leads and the latest batch", () => {
  const alerts = buildAlerts([blankLead({ id: "a", name: "A", addedOn: "2026-12-22T10:00:00" }), blankLead({ id: "b", name: "B", addedOn: "2026-12-20T10:00:00" })], NOW);
  expect(alerts.map((alert) => alert.title)).toEqual(["2 leads not assigned", "1 lead added on 22 Dec"]);
});
