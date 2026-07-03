import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { EXAMS } from "@/data/exams";

export default defineTool({
  name: "list_exams",
  title: "List government exams",
  description:
    "List Indian government exams. Filter by level (National/State), state name, or search query. Returns id, name, short description, conducting body, application window, and exam date.",
  inputSchema: {
    query: z.string().trim().optional().describe("Free-text search across name, tags, and body."),
    level: z.enum(["National", "State"]).optional().describe("Filter by exam level."),
    state: z.string().trim().optional().describe("Filter state-level exams by state name (e.g. 'Maharashtra')."),
    limit: z.number().int().min(1).max(100).default(20),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ query, level, state, limit }) => {
    const q = query?.toLowerCase().trim();
    const st = state?.toLowerCase().trim();
    const results = EXAMS.filter((e) => {
      if (level && e.level !== level) return false;
      if (st && (e.state ?? "").toLowerCase() !== st) return false;
      if (!q) return true;
      return (
        e.name.toLowerCase().includes(q) ||
        e.short.toLowerCase().includes(q) ||
        e.conductingBody.toLowerCase().includes(q) ||
        e.tags.some((t) => t.toLowerCase().includes(q))
      );
    })
      .slice(0, limit)
      .map((e) => ({
        id: e.id,
        name: e.name,
        short: e.short,
        conductingBody: e.conductingBody,
        level: e.level,
        state: e.state,
        applicationOpen: e.applicationOpen,
        examDate: e.examDate,
      }));

    return {
      content: [{ type: "text", text: JSON.stringify(results, null, 2) }],
      structuredContent: { count: results.length, results },
    };
  },
});
