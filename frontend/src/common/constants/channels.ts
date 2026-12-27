import type { Channel } from "@/common/types/lead";

export const CHANNELS: Channel[] = ["whatsapp", "email", "linkedin"];

export const CHANNEL_LABELS: Record<Channel | "system", string> = {
  whatsapp: "WhatsApp",
  email: "Email",
  linkedin: "LinkedIn DM",
  system: "System",
};
