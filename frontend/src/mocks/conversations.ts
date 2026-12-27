import type { Conversation, ConversationMessage } from "@/common/types/conversation";
import { TEAM } from "@/config/app.config";

/** Invented people and chats from the wireframe. Shown until an inbox API is connected. */
type Row = [kind: "in" | "out" | "system", channel: "whatsapp" | "email" | null, meta: string, text: string, status?: string];

const thread = (id: string, rows: Row[]): ConversationMessage[] =>
  rows.map(([kind, channel, meta, text, status], index) => ({ id: `${id}-${index}`, kind, channel, meta, text, status }));

const sample = (conversation: Omit<Conversation, "sample" | "leadId">): Conversation => ({ ...conversation, sample: true, leadId: null });

export const SAMPLE_CONVERSATIONS: Conversation[] = [
  sample({
    id: "sample-vikram", name: "Vikram Rao", company: "B2B SaaS · Bengaluru", contact: "vikram@example.com · +91 98••• ••221", owner: TEAM[1], stage: "Replied",
    when: "40 min", needsReply: true, hot: true, intent: "Price question · Hot", channels: ["whatsapp", "email"], whatsappHoursLeft: 23,
    summary: "Interested. Asked for pricing. Spends about ₹3L/month on Google Ads. Started engaging after the case-study email.",
    next: "Book a call and mark as Prospect ★.",
    suggestions: {
      suggested: "Thanks Vikram! For a ₹3L/month spend our fee is [FEE]. Easier to explain on a 15-min call — does today 4 pm or tomorrow 11 am work?",
      shorter: "Thanks Vikram! Fee for ₹3L/month is [FEE]. Free for a 15-min call today 4 pm or tomorrow 11 am?",
      formal: "Thank you for your reply, Vikram. For a monthly spend of ₹3L, our fee would be [FEE]. Would you be available for a 15-minute call today at 4 pm or tomorrow at 11 am?",
      hinglish: "Thanks Vikram! ₹3L/month spend ke liye hamari fee [FEE] hai. 15 min call pe samjha deta hoon — aaj 4 baje ya kal 11 baje theek rahega?",
    },
    messages: thread("vikram", [
      ["system", null, "", "24 Nov · Lead captured from Auto LinkedIn"],
      ["out", "email", "Inbox 03 · FU1 · 24 Nov, 10:12", "Subject: Your post on SaaS sign-ups\n\nHi Vikram, saw your post about trial-to-paid dropping after the price change. Worth a 15-min chat?", "Opened 2×"],
      ["out", "whatsapp", "Template “Post intro v2” · 24 Nov, 10:13", "Hi Vikram, saw your LinkedIn post on trial conversions and sent you a short email with an idea. Okay to share details here?", "Read ✓✓"],
      ["system", null, "", "28 Nov · No reply → moved to Follow-up 3"],
      ["out", "email", "Inbox 03 · FU3 · 28 Nov, 11:20", "Re: Your post on SaaS sign-ups\n\nQuick case study: [Client] cut cost per trial by [X]% in 6 weeks.", "Opened"],
      ["in", "whatsapp", "30 Nov, 09:52", "Sure, what does it cost? We spend around ₹3L/month on Google right now."],
    ]),
  }),
  sample({
    id: "sample-pooja", name: "Pooja Shah", company: "Jewellery brand · Jaipur", contact: "pooja@example.com", owner: TEAM[2], stage: "Replied",
    when: "2 h", needsReply: true, hot: false, intent: "Wants a meeting", channels: ["email"], whatsappHoursLeft: 0,
    summary: "Wants a call next week, Tuesday afternoon. No budget mentioned yet.",
    next: "Send three slots. The lead then moves to In conversation.",
    suggestions: {
      suggested: "Hi Pooja, Tuesday works. Pick any slot: 2:00, 3:30 or 5:00 pm — or book here: [booking link].",
      shorter: "Hi Pooja, Tuesday works. 2:00, 3:30 or 5:00 pm?",
      formal: "Dear Pooja, thank you for your reply. Tuesday works well for us. Please choose a convenient slot: 2:00, 3:30 or 5:00 pm.",
      hinglish: "Hi Pooja, Tuesday chalega! 2:00, 3:30 ya 5:00 baje mein se koi slot bata dijiye.",
    },
    messages: thread("pooja", [
      ["out", "email", "Inbox 07 · FU1 · 26 Nov, 11:02", "Subject: Festive season ads for [Brand]\n\nHi Pooja, loved your post on the new bridal line. Open to a quick idea for the wedding season?", "Opened"],
      ["out", "email", "Inbox 07 · FU2 · 28 Nov, 10:40", "Re: Festive season ads for [Brand]\n\nSharing 3 ad formats that worked for bridal collections last season.", "Opened 3×"],
      ["in", "email", "30 Nov, 08:40", "Hi, this sounds interesting. Can we talk next week? Tuesday afternoon works."],
    ]),
  }),
  sample({
    id: "sample-rohit", name: "Rohit Jain", company: "Furniture e-com · Indore", contact: "rohit@example.com · +91 97••• ••448", owner: TEAM[1], stage: "Prospect ★",
    when: "Yesterday", needsReply: true, hot: true, intent: "Negotiating", channels: ["whatsapp", "email"], whatsappHoursLeft: 0,
    summary: "Referred by a client. Wants a lower fee and Meta ads added. We promised a revised proposal by Monday.",
    next: "Promise due today: send the revised proposal.",
    suggestions: {
      suggested: "Hi Rohit, revised proposal attached: Google Shopping + Meta at [PRICE]/month. Happy to go through it on a call.",
      shorter: "Hi Rohit, revised proposal attached: Google Shopping + Meta at [PRICE]/month.",
      formal: "Dear Rohit, please find attached the revised proposal covering Google Shopping and Meta ads at [PRICE] per month.",
      hinglish: "Hi Rohit, revised proposal attach kar diya hai — Google Shopping + Meta, [PRICE]/month. Call pe discuss kar lete hain?",
    },
    messages: thread("rohit", [
      ["in", "whatsapp", "25 Nov, 18:20", "Hi, [Client] gave me your number. Need help with Google Shopping for our store."],
      ["out", "whatsapp", "25 Nov, 18:31", "Hi Rohit! Happy to help. Can we do a 20-min call tomorrow?", "Read ✓✓"],
      ["out", "email", "Inbox 01 · 27 Nov, 12:05", "Subject: Proposal — Google Shopping for [Store]\n\nHi Rohit, proposal attached as discussed.", "Opened 4×"],
      ["in", "email", "28 Nov, 21:10", "Looks good. Can you do ₹[X] instead? Also we need Meta ads."],
      ["out", "whatsapp", "29 Nov, 10:02", "Let me revise and send by Monday.", "Read ✓✓"],
    ]),
  }),
  sample({
    id: "sample-arjun", name: "Arjun Nair", company: "Clinic chain · Kochi", contact: "+91 90••• ••118", owner: TEAM[3], stage: "Replied",
    when: "Yesterday", needsReply: false, hot: false, intent: "Not now · revisit", channels: ["whatsapp"], whatsappHoursLeft: 2,
    summary: "A timing objection, not a no. Opening a new branch; asked to revisit in February.",
    next: "Snooze until February, then start again with a new-branch angle.",
    suggestions: {
      suggested: "Totally understand, Arjun — all the best for the launch! I will check in early February.",
      shorter: "All the best for the launch, Arjun! I will check in early February.",
      formal: "Thank you for letting me know, Arjun. Best wishes for the new branch launch. I will reach out again in early February.",
      hinglish: "Bilkul samajh sakte hain, Arjun — launch ke liye all the best! February mein phir baat karte hain.",
    },
    messages: thread("arjun", [
      ["out", "whatsapp", "Template “Post intro v2” · 25 Nov, 10:20", "Hi Arjun, saw your post about patient bookings at your clinics. Okay to share how we help?", "Read ✓✓"],
      ["in", "whatsapp", "29 Nov, 12:30", "Not right now, we are busy with a new branch launch. Maybe in February."],
    ]),
  }),
  sample({
    id: "sample-isha", name: "Isha Gupta", company: "Travel agency · Pune", contact: "isha@example.com · +91 99••• ••640", owner: TEAM[4], stage: "Cold / Nurture",
    when: "26 Nov", needsReply: false, hot: false, intent: "No reply · Nurture", channels: ["email", "whatsapp"], whatsappHoursLeft: 0,
    summary: "Five touches, no reply. Read a WhatsApp message but did not answer.",
    next: "Monthly nurture message. Any reply moves this lead back to Replied.",
    suggestions: { suggested: "Hi Isha, sharing 3 ad ideas travel agencies are using for the winter season. No reply needed — just thought it might help.", shorter: "Hi Isha, 3 winter ad ideas for travel agencies. No reply needed." },
    messages: thread("isha", [
      ["out", "email", "Inbox 05 · FU1 · 16 Nov, 10:30", "Subject: Winter bookings for [Agency]\n\nHi Isha, saw your post on slow international bookings. Worth a look at an idea?", "Opened"],
      ["out", "whatsapp", "Template “Value tip” · FU4 · 23 Nov, 10:05", "Hi Isha, one quick tip: show prices in the first card of a carousel ad.", "Read ✓✓"],
      ["out", "email", "Inbox 05 · FU5 · 26 Nov, 10:40", "Re: Winter bookings\n\nHi Isha, should I close your file for now? If timing changes, just reply “later”.", "Not opened"],
    ]),
  }),
  sample({
    id: "sample-dev", name: "Dev Malhotra", company: "Real estate · Gurugram", contact: "dev@example.com", owner: TEAM[1], stage: "Lost",
    when: "28 Nov", needsReply: false, hot: false, intent: "Opt-out", channels: ["email"], whatsappHoursLeft: 0, doNotContact: true,
    summary: "Asked to be removed. Email and WhatsApp are blocked for this person.",
    next: "Nothing. This person stays on the do-not-contact list.",
    suggestions: { suggested: "" },
    messages: thread("dev", [
      ["out", "email", "Inbox 09 · FU1 · 21 Nov, 10:00", "Subject: Site-visit leads for [Project]\n\nHi Dev, saw your post on the new launch. Open to an idea?", "Opened"],
      ["in", "email", "28 Nov, 09:15", "Please remove me from your list."],
      ["system", null, "", "Opt-out → added to do-not-contact list"],
    ]),
  }),
];
