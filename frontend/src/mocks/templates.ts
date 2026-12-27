import type { MessageTemplate } from "@/common/types/template";

const template = (name: string, channel: MessageTemplate["channel"], tags: string[], body: string, subject = ""): MessageTemplate => ({
  id: name.toLowerCase().replace(/\W+/g, "-"), name, channel, tags, body, subject,
});

/** Starter templates from the wireframe. */
export const STARTER_TEMPLATES: MessageTemplate[] = [
  template("Post intro v2", "whatsapp", ["First message"], "Hi {first_name}, saw your LinkedIn post about {post_topic} and thought we could help. We run Meta ads for D2C brands. Open to a quick chat?"),
  template("Gentle nudge", "whatsapp", ["Follow-up"], "Hi {first_name}, just bumping this up. Happy to send the 1-page plan for {company} if useful."),
  template("Pricing follow-up", "whatsapp", ["Follow-up", "Pricing"], "Hi {first_name}, just checking you saw the pricing I sent. Happy to answer anything on a quick call."),
  template("Book a call", "whatsapp", ["Meeting"], "Hi {first_name}, would a 15-min call this week work? Share a time and I will send an invite."),
  template("Intro — LinkedIn post", "email", ["First message"], "Hi {first_name},\n\nYour LinkedIn post about {post_topic} caught my eye. We help brands like {company} scale Meta ads without ROAS dropping.\n\nOpen to a 15-minute call this week?\n\n— {your_name}", "Your post on {post_topic}"),
  template("Case study share", "email", ["Follow-up"], "Hi {first_name},\n\nSharing a short case study: [client] went from [start] to [result] while keeping ROAS steady.\n\nWant a plan like this for {company}?\n\n— {your_name}", "How [client] scaled"),
  template("Pricing answer", "email", ["Reply", "Pricing"], "Hi {first_name},\n\nThanks for asking. Our fee is [YOUR PRICE] per month at your spend, and creatives are included.\n\nHappy to walk you through it on a call.\n\n— {your_name}", "Re: pricing for {company}"),
  template("Should I close your file?", "email", ["Follow-up", "Final follow-up"], "Hi {first_name},\n\nI have reached out a few times and do not want to crowd your inbox. Should I close your file for now? Happy to reconnect whenever ads are a priority.\n\n— {your_name}", "Close your file?"),
  template("Monthly value tip", "email", ["Nurture"], "Hi {first_name},\n\nThis month's tip: [one useful idea]. Happy to help {company} set this up.\n\n— {your_name}", "One idea for {company} this month"),
  template("Connection note", "linkedin", ["First message"], "Hi {first_name}, enjoyed your post on {post_topic}. Would love to connect and compare notes."),
  template("Post reply", "linkedin", ["First message", "Reply"], "Hi {first_name}, re your post: we help brands like {company} scale Meta ads. Happy to share what works."),
];
