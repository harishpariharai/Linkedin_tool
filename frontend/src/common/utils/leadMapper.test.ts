import { describe, expect, it } from "vitest";
import { leadId, mapSheetToLeads, parseContacts, parseSheetDate } from "./leadMapper";

describe("parseContacts", () => {
  it("splits values but keeps commas inside notes", () => {
    expect(parseContacts("+911 (mobile, verified), 033 (landline)")).toEqual([
      { value: "+911", note: "mobile, verified" },
      { value: "033", note: "landline" },
    ]);
  });
  it("returns nothing for an empty cell", () => expect(parseContacts("")).toEqual([]));
});

it("pads single-digit hours", () => {
  expect(parseSheetDate("2026-11-03 9:53")).toBe("2026-11-03T09:53:00");
  expect(parseSheetDate("soon")).toBe("");
});

it("uses the post number as id and falls back to a hash", () => {
  expect(leadId("https://linkedin.com/posts/a-6224b7285_x-activity-7522935474605187072-L7y5")).toBe(
    "7522935474605187072",
  );
  expect(leadId("manual-lead")).toMatch(/^k/);
});

describe("mapSheetToLeads", () => {
  const header = "Added On,Name,Lead Key,Content,Email(s),Phone Number(s),Status,Intent Points";
  it("maps a row, including line breaks and quotes in the post", () => {
    const [lead] = mapSheetToLeads(
      `${header}\r\n2026-11-02 14:10,Asha,post-7522935474605187072,"Need ""ads""\nhelp, now",a@x.com,"033 (landline), +91 (mobile)",Client,15`,
    );
    expect(lead).toMatchObject({
      postText: 'Need "ads"\nhelp, now',
      email: "a@x.com",
      whatsapp: "+91",
      stage: "Client",
      intentPoints: 15,
      owner: null,
    });
  });
  it("does not offer WhatsApp for landline-only leads", () => {
    expect(mapSheetToLeads(`${header}\n,A,key-1,,,033 (landline),,`)[0].whatsapp).toBe("");
  });
  it("skips blank rows, keeps one lead per key and sorts newest first", () => {
    const leads = mapSheetToLeads(`${header}\n,,,,,,,\n2026-11-01 1:00,A,k1,,,,,\n2026-11-02 1:00,B,k2,,,,,\n2026-11-01 1:00,A,k1,,,,,`);
    expect(leads.map((lead) => lead.name)).toEqual(["B", "A"]);
  });
  it("explains which columns are missing", () => {
    expect(() => mapSheetToLeads("Name\nA")).toThrow("Added On, Lead Key");
  });
});
