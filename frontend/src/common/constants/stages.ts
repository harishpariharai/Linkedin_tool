export const STAGES = [
  "New",
  "Contacted",
  "Replied",
  "In conversation",
  "Prospect ★",
  "Cold / Nurture",
  "Client",
  "Lost",
] as const;

export type Stage = (typeof STAGES)[number];
