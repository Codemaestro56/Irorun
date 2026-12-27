import type { Connector, IngestRecord } from "./types";

// Fixed base URLs only: nothing an admin types is ever used as a request address.
async function getJson(url: string, headers: Record<string, string> = {}) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 15_000);
  try {
    const r = await fetch(url, { headers: { accept: "application/json", "user-agent": "Irorun-test-ingest/0.1", ...headers }, signal: ctl.signal });
    if (r.status === 401 || r.status === 403) throw new Error("The service rejected the API key.");
    if (r.status === 429) throw new Error("The service rate limit was reached. Try again later.");
    if (!r.ok) throw new Error(`The service returned ${r.status}.`);
    return await r.json();
  } catch (e: any) {
    if (e?.name === "AbortError") throw new Error("The service took too long to answer.");
    throw e;
  } finally { clearTimeout(timer); }
}

const strip = (s: string) => s.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();

const dummyjson: Connector = {
  id: "dummyjson", name: "DummyJSON (no key)",
  description: "Free fake blog posts, reshaped into judgment-like records. Tests fetch, clean, de-duplicate, store and index.",
  url: "https://dummyjson.com", licenceNote: "Public test API. Not legal data.", attribution: "Test data from DummyJSON.",
  async fetch({ limit }) {
    const d = await getJson(`https://dummyjson.com/posts?limit=${limit}&skip=0`);
    return (d.posts ?? []).map((p: any): IngestRecord => ({
      externalId: String(p.id), title: String(p.title ?? ""), citation: `TEST-DJ-${p.id}`, court: "TEST", year: 2020 + (Number(p.id) % 6),
      jurisdiction: "TEST", subject: p.tags?.[0] ? String(p.tags[0]) : null, headnote: null, body: String(p.body ?? ""), sourceUrl: `https://dummyjson.com/posts/${p.id}`,
    }));
  },
};

const jsonplaceholder: Connector = {
  id: "jsonplaceholder", name: "JSONPlaceholder (no key)",
  description: "A second free fake API with a different shape, to prove the pipeline is not tied to one format.",
  url: "https://jsonplaceholder.typicode.com", licenceNote: "Public test API. Not legal data.", attribution: "Test data from JSONPlaceholder.",
  async fetch({ limit }) {
    const d = await getJson("https://jsonplaceholder.typicode.com/posts");
    return (Array.isArray(d) ? d : []).slice(0, limit).map((p: any): IngestRecord => ({
      externalId: String(p.id), title: String(p.title ?? ""), citation: `TEST-JP-${p.id}`, court: "TEST", year: 2018 + (Number(p.id) % 6),
      jurisdiction: "TEST", subject: `Author ${p.userId}`, headnote: null, body: String(p.body ?? ""), sourceUrl: `https://jsonplaceholder.typicode.com/posts/${p.id}`,
    }));
  },
};

// Real legal-shaped data, and it needs a free token, so it exercises the key settings end to end.
const courtlistener: Connector = {
  id: "courtlistener", name: "CourtListener (needs free token)",
  description: "US court opinions from the Free Law Project. Real legal fields, and it proves the saved-key flow works.",
  provider: "courtlistener", url: "https://www.courtlistener.com", licenceNote: "CourtListener public API, used for testing only.", attribution: "Test data from CourtListener (Free Law Project).",
  async fetch({ limit, key, query }) {
    if (!key) throw new Error("No CourtListener token saved.");
    const out: IngestRecord[] = [];
    let url: string | null = `https://www.courtlistener.com/api/rest/v4/search/?${new URLSearchParams({ q: query?.trim() || "contract", type: "o" })}`;
    for (let page = 0; page < 3 && url && out.length < limit; page++) {
      const d: any = await getJson(url, { authorization: `Token ${key}` });
      for (const r of d.results ?? []) {
        if (out.length >= limit) break;
        const snippet = strip(String(r.opinions?.[0]?.snippet ?? ""));
        const meta = `${r.caseNameFull || r.caseName}. ${r.court ?? ""}, docket ${r.docketNumber ?? "n/a"}, filed ${r.dateFiled ?? "n/a"}.`;
        out.push({
          externalId: String(r.cluster_id ?? r.docket_id ?? r.absolute_url), title: String(r.caseName ?? ""),
          citation: r.citation?.[0] ? String(r.citation[0]) : `TEST-CL-${r.cluster_id ?? r.docket_id}`,
          court: "TEST", year: Number(String(r.dateFiled ?? "").slice(0, 4)), jurisdiction: "TEST", subject: r.court ? String(r.court) : null,
          headnote: null, body: snippet.length >= 20 ? snippet : meta, sourceUrl: r.absolute_url ? `https://www.courtlistener.com${r.absolute_url}` : null,
        });
      }
      url = typeof d.next === "string" && d.next.startsWith("https://www.courtlistener.com/") ? d.next : null;
    }
    return out;
  },
};

export const CONNECTORS: Record<string, Connector> = { dummyjson, jsonplaceholder, courtlistener };
