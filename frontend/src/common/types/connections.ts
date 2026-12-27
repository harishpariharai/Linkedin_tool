export interface EmailInbox {
  address: string;
  domain: string;
  status: "Sending" | "Warming up" | "Auto-paused";
  /** 0 to 100 */
  health: number;
  sentToday: number;
  dailyCap: number;
  /** Percentages over 7 days, null when there is not enough data */
  openRate: number | null;
  replyRate: number | null;
  bounceRate: number;
  placement: string;
}

export interface Connections {
  inboxes: EmailInbox[];
  domains: { name: string; spf: boolean; dkim: boolean; dmarc: boolean }[];
  whatsapp: { connected: boolean; number: string; provider: string; quality: string; usedToday: number };
  whatsappTemplates: { name: string; step: string; status: string }[];
}
