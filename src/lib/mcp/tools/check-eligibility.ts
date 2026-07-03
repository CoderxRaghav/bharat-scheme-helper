import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { SCHEMES, type Category } from "@/data/schemes";

const CATEGORIES = ["Student", "Farmer", "Worker", "Business Owner", "Senior Citizen", "Woman", "Other"] as const;

export default defineTool({
  name: "check_eligibility",
  title: "Check scheme eligibility",
  description:
    "Given a citizen's profile (category, age, annual income, gender), return the government schemes they are likely eligible for.",
  inputSchema: {
    category: z.enum(CATEGORIES).describe("Primary beneficiary category."),
    age: z.number().int().min(0).max(120).describe("Age in years."),
    annualIncome: z.number().int().min(0).describe("Annual household income in INR."),
    gender: z.enum(["Male", "Female", "Other"]).optional().describe("Gender (optional)."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ category, age, annualIncome, gender }) => {
    const cat = category as Category;
    const matches = SCHEMES.filter((s) => {
      if (!s.category.includes(cat)) return false;
      if (s.minAge !== undefined && age < s.minAge) return false;
      if (s.maxAge !== undefined && age > s.maxAge) return false;
      if (s.maxIncome !== undefined && annualIncome > s.maxIncome) return false;
      if (gender && s.genders && !s.genders.includes(gender)) return false;
      return true;
    }).map((s) => ({
      id: s.id,
      name: s.name,
      short: s.short,
      ministry: s.ministry,
      website: s.website,
    }));

    return {
      content: [
        {
          type: "text",
          text: matches.length
            ? `Found ${matches.length} eligible scheme(s):\n${JSON.stringify(matches, null, 2)}`
            : "No matching schemes found for that profile.",
        },
      ],
      structuredContent: { count: matches.length, schemes: matches },
    };
  },
});
