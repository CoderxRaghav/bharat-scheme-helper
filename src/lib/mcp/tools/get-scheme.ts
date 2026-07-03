import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { SCHEMES } from "@/data/schemes";

export default defineTool({
  name: "get_scheme",
  title: "Get scheme details",
  description:
    "Fetch the full details for one government scheme by id, including benefits, eligibility, documents, application steps, common rejection reasons, official website, and FAQs.",
  inputSchema: {
    id: z.string().min(1).describe("Scheme id, e.g. 'pm-kisan'."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ id }) => {
    const scheme = SCHEMES.find((s) => s.id === id);
    if (!scheme) {
      return {
        content: [{ type: "text", text: `No scheme found with id "${id}".` }],
        isError: true,
      };
    }
    return {
      content: [{ type: "text", text: JSON.stringify(scheme, null, 2) }],
      structuredContent: { scheme },
    };
  },
});
