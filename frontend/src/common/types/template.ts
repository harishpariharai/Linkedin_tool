import type { Channel } from "./lead";

export interface MessageTemplate {
  id: string;
  name: string;
  channel: Channel;
  tags: string[];
  subject: string;
  body: string;
}
