import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { SCHEMES } from "@/data/schemes";

export default defineTool({
  name: "search_schemes",
  title: "Search government schemes",
  description:
    "Search Indian government welfare schemes by keyword, category, or ministry. Returns a summary list with id, name, short description, category, and ministry.",
  inputSchema: {
    query: z.string().trim().optional().describe("Free-text search across name, description, and tags."),
    category: z
      .enum(["Student", "Farmer", "Worker", "Business Owner", "Senior Citizen", "Woman", "Other"])
      .optional()
      .describe("Filter by beneficiary category."),
    limit: z.number().int().min(1).max(50).default(10).describe("Max results to return."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ query, category, limit }) => {
    const q = query?.toLowerCase().trim();
    const results = SCHEMES.filter((s) => {
      if (category && !s.category.includes(category)) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.short.toLowerCase().includes(q) ||
        s.ministry.toLowerCase().includes(q)
      );
    })
      .slice(0, limit)
      .map((s) => ({
        id: s.id,
        name: s.name,
        short: s.short,
        category: s.category,
        ministry: s.ministry,
      }));

    return {
      content: [{ type: "text", text: JSON.stringify(results, null, 2) }],
      structuredContent: { count: results.length, results },
    };
  },
});
