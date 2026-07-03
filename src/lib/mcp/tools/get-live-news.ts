import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { fetchLiveNews } from "@/lib/liveNews.functions";

export default defineTool({
  name: "get_live_news",
  title: "Get live government news",
  description:
    "Fetch the latest live news and updates about Indian government schemes, Aadhaar, PAN, UPSC, and related citizen services.",
  inputSchema: {
    limit: z.number().int().min(1).max(30).default(10),
  },
  annotations: { readOnlyHint: true, idempotentHint: false, openWorldHint: true },
  handler: async ({ limit }) => {
    try {
      const data = await fetchLiveNews();
      const items = (data?.items ?? []).slice(0, limit);
      return {
        content: [{ type: "text", text: JSON.stringify(items, null, 2) }],
        structuredContent: { count: items.length, items, fetchedAt: data?.fetchedAt },
      };
    } catch (err) {
      return {
        content: [{ type: "text", text: `Failed to fetch live news: ${(err as Error).message}` }],
        isError: true,
      };
    }
  },
});
