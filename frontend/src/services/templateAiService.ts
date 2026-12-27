import type { Channel } from "@/common/types/lead";
import { API_CONFIG } from "@/config/api.config";
import { callApi } from "./httpClient";

export const PURPOSES = ["First message", "Follow-up", "Reply", "Meeting", "Pricing", "Nurture"] as const;
export const AI_TONES = ["Friendly", "Value-first", "Direct"] as const;

export interface AiRequest {
  request: string;
  channel: Channel;
  purpose: (typeof PURPOSES)[number];
  tone: (typeof AI_TONES)[number];
}

export interface AiOption {
  angle: string;
  subject: string;
  body: string;
}

const find = (text: string, options: [RegExp, string][], fallback: string) =>
  options.find(([pattern]) => pattern.test(text))?.[1] ?? fallback;

/** Fills fixed sentences from keywords in the request. Used until ai.generateTemplate is set. */
export function sampleOptions({ request, channel, purpose, tone }: AiRequest, seed: number): AiOption[] {
  const text = request.toLowerCase();
  const service = find(text, [[/google/, "Google Ads"], [/meta|facebook|instagram/, "Meta ads"], [/\bseo\b/, "SEO"], [/shopify|store|e-?com/, "Shopify ads"]], "performance ads");
  const audience = find(text, [[/d2c/, "D2C brands"], [/clinic|health|hospital|doctor/, "healthcare brands"], [/saas|software/, "SaaS companies"], [/real estate|property/, "real estate brands"], [/jewel/, "jewellery brands"], [/ed-?tech|coaching|education/, "education brands"]], "brands like {company}");
  const offer = find(text, [[/audit|review|teardown/, "a free audit of your current ads"], [/case stud/, "a short case study"], [/proposal/, "a short proposal"], [/plan/, "a 1-page plan"]], "a few ideas for your ads");
  const hook = find(text, [[/post/, "Saw your post about {post_topic}"], [/diwali|festive|sale/, "The festive season is coming up"]], "Came across {company}");

  const lines: Record<AiRequest["purpose"], [string, string, string]> = {
    "First message": [`${hook}. We run ${service} for ${audience}. Can I share ${offer}?`, `Quick idea for {company}: [your idea for their ${service}]. Happy to send ${offer}.`, `We help ${audience} with ${service}. Open to a 15-minute call this week?`],
    "Follow-up": [`Just bumping my last message in case it got buried. Still happy to send ${offer}.`, `Sharing a quick win from a similar brand: [result]. Want the details?`, `Should I send ${offer} for {company}, or is now not the right time?`],
    Reply: ["Thanks for getting back! Happy to answer that on a quick call. Does tomorrow work?", `Great question. For ${service} it depends on your monthly spend, but I can send a clear breakdown for {company} today.`, `Short answer: yes, we can do that. Shall I send ${offer}?`],
    Meeting: ["Would a 15-minute call this week work? Share a time that suits you and I will send an invite.", `Happy to walk you through ${offer} on a short call. Do Tuesday or Thursday afternoon work?`, "Can we lock 15 minutes this week? Here is my calendar: [booking link]"],
    Pricing: [`For ${service}, our fee is [YOUR PRICE] per month at your spend. Happy to explain on a call.`, "Pricing depends on spend; for {company} it would be [YOUR PRICE] per month.", "Our fee is [YOUR PRICE] per month. Shall I send a proposal?"],
    Nurture: [`Hope things are going well at {company}. Sharing a short guide on ${service}: [link]. No reply needed.`, `This month's tip for ${audience}: [one useful tip].`, `If ${service} is in next quarter's plan, I would love to help {company}. Open to a quick call?`],
  };
  const subjects: Record<AiRequest["purpose"], string> = {
    "First message": `${service} for {company}`, "Follow-up": `Following up: ${service} for {company}`, Reply: "Re: your question",
    Meeting: "Quick call this week?", Pricing: "Pricing for {company}", Nurture: "One idea for {company} this month",
  };
  const openers = ["Hi", "Hello", "Hey"];
  const order = { Friendly: [0, 1, 2], "Value-first": [1, 0, 2], Direct: [2, 0, 1] }[tone];

  return order.map((line, index) => {
    const hello = `${openers[(seed + index) % openers.length]} {first_name}`;
    const core = lines[purpose][line];
    return {
      angle: ["Short & friendly", "Value-first", "Direct ask"][line],
      subject: channel === "email" ? subjects[purpose] : "",
      body: channel === "email" ? `${hello},\n\n${core}\n\n— {your_name}` : `${hello}, ${core[0].toLowerCase()}${core.slice(1)}`,
    };
  });
}

export const templateAiService = {
  isLive: () => API_CONFIG.ai.generateTemplate !== null,
  async generate(request: AiRequest, seed: number): Promise<AiOption[]> {
    if (!API_CONFIG.ai.generateTemplate) return sampleOptions(request, seed);
    return (await callApi(API_CONFIG.ai.generateTemplate, { method: "POST", body: request })) as AiOption[];
  },
};
