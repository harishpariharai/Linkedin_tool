import { expect, it } from "vitest";
import { sampleOptions } from "./templateAiService";

const request = { request: "First message for D2C founders, offer a free audit of Meta ads", channel: "email", purpose: "First message", tone: "Direct" } as const;

it("picks up service, audience and offer, with the chosen tone first", () => {
  const options = sampleOptions(request, 0);
  expect(options.map((option) => option.angle)).toEqual(["Direct ask", "Short & friendly", "Value-first"]);
  expect(options[1].body).toContain("Meta ads for D2C brands. Can I share a free audit");
  expect(options[0].subject).toBe("Meta ads for {company}");
});
it("leaves the subject out for WhatsApp", () => {
  expect(sampleOptions({ ...request, channel: "whatsapp" }, 1).every((option) => option.subject === "")).toBe(true);
});
