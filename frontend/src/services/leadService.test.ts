import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Lead } from "@/common/types/lead";
import { API_CONFIG } from "@/config/api.config";
import { leadService } from "./leadService";

const lead = (id: string) => ({ id, name: id, owner: null }) as Lead;
const respond = (body: unknown, status = 200) =>
  vi.fn(async (...args: [string, RequestInit?]) => (void args, new Response(JSON.stringify(body), { status })));

beforeEach(() => {
  const data = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  Object.assign(API_CONFIG, { baseUrl: "" });
  Object.assign(API_CONFIG.leads, { list: null, create: null, update: null, remove: null });
});

it("keeps browser changes on top of a fresh sheet sync", async () => {
  vi.stubGlobal("fetch", respond([lead("a"), lead("b")]));
  await leadService.update("a", { owner: "Neha" });
  await leadService.update("a", { notes: "hi" });
  await leadService.remove("b");
  await leadService.create(lead("c"));
  expect(await leadService.list()).toEqual([lead("c"), { ...lead("a"), owner: "Neha", notes: "hi" }]);
});

it("calls the backend once its path is set", async () => {
  const fetchMock = respond(null);
  vi.stubGlobal("fetch", fetchMock);
  Object.assign(API_CONFIG, { baseUrl: "https://api.test" });
  Object.assign(API_CONFIG.leads, { update: "/leads/:id" });
  await leadService.update("a/1", { owner: "Neha" });
  expect(fetchMock.mock.calls[0][0]).toBe("https://api.test/leads/a%2F1");
  expect(fetchMock.mock.calls[0][1]?.method).toBe("PATCH");
});

it("passes on the server's error message", async () => {
  vi.stubGlobal("fetch", respond({ message: "Sheet is private" }, 502));
  await expect(leadService.list()).rejects.toThrow("Sheet is private");
});
