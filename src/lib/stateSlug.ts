import { EXAM_STATES } from "@/data/exams";

export const slugifyState = (s: string) =>
  s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const STATE_BY_SLUG: Record<string, string> = Object.fromEntries(
  EXAM_STATES.map((s) => [slugifyState(s), s]),
);

export const stateFromSlug = (slug: string): string | undefined => STATE_BY_SLUG[slug];
