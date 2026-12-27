import type { ChipTone } from "@/common/components";
import { TEAM } from "@/config/app.config";

/** Example messages and invented leads from the wireframe. */
export const SEQUENCE_STEPS = [
  { name: "FU1 · First touch", goal: "Start a conversation from their own post.", channels: "WhatsApp + Email", mode: "Human approves",
    whatsapp: "Hi [First name], this is [Your name] from [Agency]. Saw your LinkedIn post on [post topic] — sent you a short email with an idea. Okay to share it here too?",
    subject: "Your post on [post topic]", email: "Hi [First name],\n\nYour post about [pain in their words] stood out. We solved the same thing for [similar client type] — [one result].\n\nWorth a 15-minute chat this week?\n\n[Your name]",
    rule: "WhatsApp: approved template only (first contact). Email: AI fills the brackets from the post." },
  { name: "FU2 · Gentle nudge", goal: "Bring the first message back to the top.", channels: "Same channel as FU1", mode: "Human approves",
    whatsapp: "Hi [First name], just bumping this up. Happy to send a 1-page plan for [Company] if useful.",
    subject: "Re: Your post on [post topic]", email: "Hi [First name], floating this back up in case it got buried. Should I send the 1-page plan?",
    rule: "Email replies in the same thread from the same inbox. No new subject line." },
  { name: "FU3 · Proof", goal: "Give a reason to reply: a real result.", channels: "Email (+ WhatsApp if read)", mode: "Auto-send",
    whatsapp: "Hi [First name], quick proof: [Client] got [result] in [time] with a similar setup. Want the details?",
    subject: "Re: Your post on [post topic]", email: "Short case study: [Client], [industry], [result] in [time]. 1-pager attached — 2 minutes to read.",
    rule: "If WhatsApp FU1 or FU2 shows Read but no reply, send this on WhatsApp too." },
  { name: "FU4 · Free value", goal: "Help first, no ask.", channels: "WhatsApp or Email", mode: "Auto-send",
    whatsapp: "Hi [First name], one tip for [industry]: [AI-written tip tied to their post]. No reply needed.",
    subject: "1 idea for [Company]", email: "Hi [First name], not selling anything in this one — here is one change that usually helps [industry]: [tip].",
    rule: "The channel with the best signal so far (opens, reads) is used." },
  { name: "FU5 · Close the loop", goal: "A polite last message.", channels: "Email", mode: "Auto-send",
    whatsapp: "(not sent on WhatsApp — avoids blocks and reports)",
    subject: "Re: Your post on [post topic]", email: "Hi [First name], I don’t want to crowd your inbox. Should I close your file for now? If timing is off, just reply “later” and I’ll check back.",
    rule: "Reply “later” → AI snoozes and asks when." },
  { name: "Nurture", goal: "Stay remembered without chasing.", channels: "Email", mode: "Auto · monthly",
    whatsapp: "(none)",
    subject: "[Month] ideas for [industry]", email: "One useful idea or short case study per month. Any reply moves the lead back to “Replied — your turn”.",
    rule: "After 6 nurture emails with no opens → archive." },
];

type Row = [name: string, company: string, source: string, owner: number, from: string, touches: string, stage: string, tone: ChipTone, ai: string, next: string];

const ROWS: Row[] = [
  ["Vikram Rao", "B2B SaaS · Bengaluru", "Auto", 1, "Inbox 03 + WA", "FU1 email + WA · FU2 WA · FU3 email → replied on WA", "Replied", "danger", "Price question · hot · budget ₹3L/mo", "Reply now · book call"],
  ["Pooja Shah", "Jewellery · Jaipur", "Auto", 2, "Inbox 07", "FU1 email · FU2 email → replied", "Replied", "danger", "Wants meeting Tue afternoon", "Send 3 slots"],
  ["Rohit Jain", "Furniture e-com · Indore", "Organic", 1, "Inbox 01 + WA", "Inbound WA · call · proposal · counter-offer", "Prospect ★", "warning", "Negotiating · wants Meta added", "Revised proposal due today"],
  ["Sana Iqbal", "Fintech app · Mumbai", "Auto", 2, "WA only", "FU1 WA → replied · call done", "Prospect ★", "warning", "Budget approved for Q1", "Pricing call Wed 3 pm"],
  ["Karan Mehta", "Interior studio · Pune", "Organic", 0, "Inbox 01", "Event intro · proposal · signed 27 Nov", "Client", "success", "—", "Hand over to delivery team"],
  ["Arjun Nair", "Clinic chain · Kochi", "Auto", 3, "WA", "FU1 WA · FU2 WA → “maybe Feb”", "Snoozed", "neutral", "Not now · revisit February", "Restart FU1 on 2 Feb"],
  ["Aman Verma", "D2C skincare · Delhi", "Auto", 0, "Inbox 02 + WA", "FU1 email + WA sent today", "In sequence", "brand", "—", "FU2 auto on 2 Dec"],
  ["Sneha Kulkarni", "Coaching institute · Nagpur", "Auto", 2, "Inbox 11", "FU1 email · FU2 email (opened 3×)", "In sequence", "brand", "—", "FU3 draft · approve today"],
  ["Isha Gupta", "Travel agency · Pune", "Auto", 4, "Inbox 05 + WA", "FU1 → FU5, no reply (FU4 read on WA)", "Nurture", "neutral", "No reply · low opens on inbox 05", "Nurture 15 Dec"],
  ["Tarun Bose", "Logistics · Kolkata", "Auto", 2, "Inbox 08", "FU1 → FU5, no reply", "Nurture", "neutral", "No reply", "Nurture 15 Dec"],
  ["Meera Iyer", "Ed-tech · Chennai", "Auto", 1, "Inbox 04", "FU1 → FU4 → “went with another agency”", "Lost", "neutral", "Lost · reason: chose competitor", "Nurture in 90 days"],
  ["Dev Malhotra", "Real estate · Gurugram", "Auto", 1, "Inbox 09 + WA", "FU1 email · FU2 WA · FU3 email → “remove me”", "Opt-out", "neutral", "Opt-out · do not contact", "Never contact again"],
];

export const DEMO_LEADS = ROWS.map(([name, company, source, owner, from, touches, stage, tone, ai, next]) => ({
  name, company, source, owner: TEAM[owner], from, touches, stage, tone, ai, next,
}));
