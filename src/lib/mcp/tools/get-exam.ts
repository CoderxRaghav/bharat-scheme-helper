import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { EXAMS } from "@/data/exams";

export default defineTool({
  name: "get_exam",
  title: "Get exam details",
  description:
    "Fetch full details for one government exam by id: eligibility, documents required, application fees, age limit, application window, exam date, and official website.",
  inputSchema: {
    id: z.string().min(1).describe("Exam id, e.g. 'upsc-cse'."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ id }) => {
    const exam = EXAMS.find((e) => e.id === id);
    if (!exam) {
      return {
        content: [{ type: "text", text: `No exam found with id "${id}".` }],
        isError: true,
      };
    }
    return {
      content: [{ type: "text", text: JSON.stringify(exam, null, 2) }],
      structuredContent: { exam },
    };
  },
});
