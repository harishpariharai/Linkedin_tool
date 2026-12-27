import type { MessageTemplate } from "@/common/types/template";

export const WHATSAPP_LIMIT = 1024;

export function validateTemplate(form: MessageTemplate, all: MessageTemplate[]) {
  const name = form.name.trim();
  const taken = all.some((other) => other.id !== form.id && other.name.trim().toLowerCase() === name.toLowerCase());
  return {
    name: !name ? "Give the template a name." : taken ? `A template called “${name}” already exists. Choose a different name.` : "",
    subject: form.channel === "email" && !form.subject.trim() ? "Add a subject line." : "",
    body: !form.body.trim() ? "Write the message." : form.channel === "whatsapp" && form.body.length > WHATSAPP_LIMIT ? "WhatsApp templates can be at most 1,024 characters." : "",
  };
}
