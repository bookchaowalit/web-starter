import type { MetadataRoute } from "next";

// The starter builds with `output: "export"`, which needs metadata routes to be static.
export const dynamic = "force-static";

// AI policy (owner decision 2026-11-29, anti-scraping plan D-1/D-4): search engines and AI assistants
// may read the site; crawlers that collect pages to train models may not. The Vercel Firewall
// "AI Crawlers" ruleset blocks training crawlers that ignore robots.txt. Google-Extended also stops
// Gemini Apps from grounding answers on this site (Search is unaffected); the owner accepted that (D-4).
// Keep this rule first when a new app adds its own rules or a sitemap. ai-training-opt-out
const aiTrainingCrawlers = [
  "GPTBot",
  "CCBot",
  "Google-Extended",
  "Applebot-Extended",
  "ClaudeBot",
  "anthropic-ai",
  "Bytespider",
  "meta-externalagent",
  "cohere-training-data-crawler",
  "omgili",
  "Webzio-Extended",
  "MistralAI-Training",
  "KimiBot",
  "Amazonbot",
  "AI2Bot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: aiTrainingCrawlers, disallow: "/" },
      { userAgent: "*", allow: "/" },
    ],
  };
}
