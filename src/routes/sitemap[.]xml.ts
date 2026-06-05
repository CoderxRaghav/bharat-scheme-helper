import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { SCHEMES } from "@/data/schemes";
import { EXAM_STATES } from "@/data/exams";
import { slugifyState } from "@/lib/stateSlug";

const BASE_URL = "";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const entries = [
          { path: "/", changefreq: "weekly", priority: "1.0" },
          { path: "/services", changefreq: "weekly", priority: "0.9" },
          { path: "/exams", changefreq: "weekly", priority: "0.9" },
          { path: "/eligibility", changefreq: "monthly", priority: "0.9" },
          { path: "/news", changefreq: "daily", priority: "0.8" },
          { path: "/faq", changefreq: "weekly", priority: "0.8" },
          { path: "/about", changefreq: "monthly", priority: "0.5" },
          { path: "/contact", changefreq: "yearly", priority: "0.4" },
          { path: "/disclaimer", changefreq: "yearly", priority: "0.3" },
          { path: "/privacy", changefreq: "yearly", priority: "0.3" },
          ...SCHEMES.map((s) => ({ path: `/schemes/${s.id}`, changefreq: "monthly", priority: "0.7" })),
          ...EXAM_STATES.map((s) => ({ path: `/exams/state/${slugifyState(s)}`, changefreq: "weekly", priority: "0.8" })),
        ];
        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...entries.map((e) => `  <url><loc>${BASE_URL}${e.path}</loc><changefreq>${e.changefreq}</changefreq><priority>${e.priority}</priority></url>`),
          `</urlset>`,
        ].join("\n");
        return new Response(xml, { headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" } });
      },
    },
  },
});
