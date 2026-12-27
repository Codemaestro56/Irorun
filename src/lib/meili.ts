import { MeiliSearch } from "meilisearch";
// Created on first use, so importing this file never fails when MEILI_HOST is not set.
let client: MeiliSearch | null = null;
export const meili = () => (client ??= new MeiliSearch({ host: process.env.MEILI_HOST!, apiKey: process.env.MEILI_MASTER_KEY }));
export const judgmentsIndex = () => meili().index("judgments");

export interface SearchParams { q?: string; court?: string; year?: string; subject?: string; limit?: number }

// Highlights use ⟦ ⟧ markers (not HTML) so the page can render them safely as React elements.
export async function searchJudgments(p: SearchParams) {
  const filter: string[] = [];
  if (p.court) filter.push(`court = "${p.court.replace(/"/g, "")}"`);
  if (p.year && /^\d{4}$/.test(p.year)) filter.push(`year = ${p.year}`);
  if (p.subject) filter.push(`subject = "${p.subject.replace(/"/g, "")}"`);
  return judgmentsIndex().search(p.q ?? "", {
    filter, limit: p.limit ?? 20,
    attributesToHighlight: ["title", "citation"],
    highlightPreTag: "⟦", highlightPostTag: "⟧",
  });
}
