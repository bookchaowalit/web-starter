import { describe, expect, it } from "vitest";
import robots from "@/app/robots";

describe("robots.txt (AI policy, owner decision 2026-11-29)", () => {
  it("disallows AI training crawlers first and keeps search engines and AI assistants allowed", () => {
    const rules = robots().rules as { userAgent?: string | string[]; allow?: string; disallow?: string }[];
    expect(rules[0].disallow).toBe("/");
    expect(rules[0].userAgent).toEqual(expect.arrayContaining(["GPTBot", "CCBot", "Google-Extended", "Applebot-Extended"]));
    for (const bot of ["Googlebot", "Bingbot", "Applebot", "ChatGPT-User", "OAI-SearchBot", "Claude-User"]) {
      expect(rules[0].userAgent).not.toContain(bot);
    }
    expect(rules[1]).toEqual({ userAgent: "*", allow: "/" });
  });
});
