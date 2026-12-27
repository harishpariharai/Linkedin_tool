import type { Connections, EmailInbox } from "@/common/types/connections";

type Row = [string, string, EmailInbox["status"], number, number, number, number | null, number | null, number, string];

const INBOXES: Row[] = [
  ["sales01", "[domain-a].com", "Sending", 96, 35, 35, 58, 6.1, 0.4, "Primary 92%"],
  ["sales02", "[domain-a].com", "Sending", 94, 35, 35, 55, 5.4, 0.6, "Primary 90%"],
  ["hello03", "[domain-a].com", "Sending", 91, 33, 35, 52, 4.9, 0.9, "Primary 88%"],
  ["team04", "[domain-b].com", "Sending", 89, 35, 35, 49, 4.2, 1.1, "Primary 85%"],
  ["sales05", "[domain-b].com", "Sending", 72, 20, 25, 31, 1.8, 2.4, "Promotions 40%"],
  ["hello06", "[domain-b].com", "Sending", 90, 35, 35, 51, 4.6, 0.8, "Primary 87%"],
  ["sales07", "[domain-c].in", "Sending", 88, 34, 35, 50, 5, 1, "Primary 84%"],
  ["team08", "[domain-c].in", "Sending", 86, 35, 35, 47, 3.9, 1.3, "Primary 82%"],
  ["sales09", "[domain-c].in", "Auto-paused", 48, 0, 0, 22, 0.9, 4.2, "Spam 35%"],
  ["hello10", "[domain-d].co", "Sending", 93, 35, 35, 54, 5.2, 0.5, "Primary 89%"],
  ["sales11", "[domain-d].co", "Warming up", 80, 12, 15, null, null, 0, "Warm-up day 9 of 21"],
  ["team12", "[domain-d].co", "Warming up", 78, 8, 10, null, null, 0, "Warm-up day 4 of 21"],
];

/** Invented figures from the wireframe. */
export const SAMPLE_CONNECTIONS: Connections = {
  inboxes: INBOXES.map(([user, domain, status, health, sentToday, dailyCap, openRate, replyRate, bounceRate, placement]) => ({
    address: `${user}@${domain}`, domain, status, health, sentToday, dailyCap, openRate, replyRate, bounceRate, placement,
  })),
  domains: ["[domain-a].com", "[domain-b].com", "[domain-c].in", "[domain-d].co"].map((name, index) => ({ name, spf: true, dkim: true, dmarc: index !== 2 })),
  whatsapp: { connected: true, number: "+91 ••••• ••210", provider: "[provider]", quality: "High", usedToday: 22 },
  whatsappTemplates: [
    { name: "Post intro v2", step: "FU1", status: "Approved" },
    { name: "Gentle nudge", step: "FU2", status: "Approved" },
    { name: "Case study", step: "FU3", status: "Approved" },
    { name: "Value tip", step: "FU4", status: "In review" },
    { name: "Meeting reminder", step: "", status: "Approved" },
  ],
};
