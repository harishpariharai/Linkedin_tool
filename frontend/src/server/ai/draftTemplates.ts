import Anthropic from "@anthropic-ai/sdk";
import { AI_TONES, PURPOSES } from "@/services/templateAiService";

/** Server only. Never import this file from a browser component. */
const MODEL = "claude-haiku-5-5";
const MAX_REQUEST_LENGTH = 1000;

export interface DraftRequest {
  request: string;
  channel: "whatsapp" | "email" | "linkedin";
  purpose: (typeof PURPOSES)[number];
  tone: (typeof AI_TONES)[number];
}

export interface DraftOption {
  angle: string;
  subject: string;
  body: string;
}

/** An error with the HTTP status the route should send back. */
export class AiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

const SYSTEM = `You write short first-contact and follow-up messages for a B2B agency that sells LinkedIn lead generation and paid ads.

Rules:
- Write like a real person: plain words, no hype, no "I hope this finds you well".
- WhatsApp: under 60 words, no subject line.
- Email: subject under 8 words, body under 120 words, sign off with {your_name}.
- Keep the placeholders exactly as written when they appear in the request: {first_name}, {company}, {post_topic}, {your_name}, and anything in [square brackets].
- Never invent results, numbers, prices, client names or case studies. Use [brackets] for anything the user has not given you.
- Return ONLY a JSON array with exactly 3 objects, each with "angle" (2-4 words), "subject" (empty string for WhatsApp) and "body". No other text.`;

const isOneOf = <T extends string>(value: unknown, list: readonly T[]): value is T => typeof value === "string" && (list as readonly string[]).includes(value);

/** Checks the body sent by the browser before it is used. */
export function isDraftRequest(value: unknown): value is DraftRequest {
  if (!value || typeof value !== "object") return false;
  const body = value as Record<string, unknown>;
  return (
    typeof body.request === "string" &&
    body.request.trim().length > 0 &&
    body.request.length <= MAX_REQUEST_LENGTH &&
    isOneOf(body.channel, ["whatsapp", "email", "linkedin"] as const) &&
    isOneOf(body.purpose, PURPOSES) &&
    isOneOf(body.tone, AI_TONES)
  );
}

function parseOptions(text: string): DraftOption[] {
  const start = text.indexOf("[");
  const end = text.lastIndexOf("]");
  if (start < 0 || end < start) throw new AiError("The AI reply was not in the expected format. Try again.", 502);
  let items: unknown;
  try {
    items = JSON.parse(text.slice(start, end + 1));
  } catch {
    throw new AiError("The AI reply was not in the expected format. Try again.", 502);
  }
  const valid = Array.isArray(items)
    ? items.filter((item): item is DraftOption => {
        const option = item as Record<string, unknown>;
        return typeof option?.angle === "string" && typeof option?.subject === "string" && typeof option?.body === "string" && option.body.trim() !== "";
      })
    : [];
  if (valid.length === 0) throw new AiError("The AI reply was empty. Try again.", 502);
  return valid.slice(0, 3);
}

/** Asks Claude Haiku 5.5 for three draft options. */
export async function draftTemplates(input: DraftRequest): Promise<DraftOption[]> {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new AiError("AI is not set up yet. Add ANTHROPIC_API_KEY to frontend/.env.local and restart the app.", 503);
  }
  const client = new Anthropic();
  const prompt = `Channel: ${input.channel}
Purpose: ${input.purpose}
Tone: ${input.tone}
What the message should do:
${input.request.trim()}`;

  try {
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 1200,
      system: SYSTEM,
      messages: [{ role: "user", content: prompt }],
    });
    if (response.stop_reason === "refusal") throw new AiError("The AI declined this request. Try different wording.", 422);
    const text = response.content.flatMap((block) => (block.type === "text" ? [block.text] : [])).join("");
    return parseOptions(text);
  } catch (error) {
    if (error instanceof AiError) throw error;
    if (error instanceof Anthropic.RateLimitError) throw new AiError("Too many requests right now. Try again in a minute.", 429);
    if (error instanceof Anthropic.APIError) throw new AiError("The AI service could not answer. Try again.", 502);
    throw error;
  }
}
