import crypto from "node:crypto";
import { db } from "../supabase-admin";
import { judgmentsIndex } from "../meili";
import { PROVIDERS, getCredential } from "../settings";
import { CONNECTORS } from "./connectors";
import type { IngestRecord } from "./types";

export interface IngestSummary { connector: string; status: "ok" | "partial" | "failed"; fetched: number; added: number; duplicates: number; invalid: number; errors: string[]; indexed: boolean }

// The "culling" rules: a record must pass these before it reaches the library.
export function validate(r: IngestRecord): string | null {
  if (!r.title || r.title.trim().length < 3) return "missing title";
  if (!r.body || r.body.trim().length < 20) return "body too short";
  if (!/^[A-Z]{2,6}$/.test(r.court)) return "bad court code";
  if (!Number.isInteger(r.year) || r.year < 1800 || r.year > new Date().getUTCFullYear() + 1) return "bad year";
  return null;
}
export const hashOf = (r: IngestRecord) => crypto.createHash("sha256").update(`${r.title.trim()}\n${r.body.trim()}`).digest("hex");

export async function runIngest(connectorId: string, o: { limit: number; query?: string; runBy?: string }): Promise<IngestSummary> {
  const started = new Date().toISOString();
  const sb = db();
  const errors: string[] = [];
  let fetched = 0, added = 0, duplicates = 0, invalid = 0, indexed = false;

  const finish = async (status: IngestSummary["status"]): Promise<IngestSummary> => {
    await sb.from("ingest_runs").insert({ connector: connectorId, status, fetched, added, duplicates, invalid, errors: errors.slice(0, 20), started_at: started, finished_at: new Date().toISOString(), run_by: o.runBy ?? null });
    return { connector: connectorId, status, fetched, added, duplicates, invalid, errors, indexed };
  };

  const c = CONNECTORS[connectorId];
  if (!c) { errors.push("Unknown connector."); return finish("failed"); }
  const limit = Math.min(50, Math.max(1, Math.floor(o.limit || 10)));

  // 1. Key, if this connector needs one
  let key: string | null = null;
  if (c.provider) {
    key = await getCredential(c.provider);
    if (!key) { errors.push(`No ${PROVIDERS[c.provider].label} is saved. Add it above first.`); return finish("failed"); }
  }

  // 2. Fetch
  let records: IngestRecord[];
  try { records = await c.fetch({ limit, key, query: o.query }); }
  catch (e: any) { errors.push(e?.message ?? "Fetch failed."); return finish("failed"); }
  fetched = records.length;

  // 3. Validate
  const valid: IngestRecord[] = [];
  for (const r of records) {
    const why = validate(r);
    if (why) { invalid++; if (errors.length < 5) errors.push(`Skipped ${r.externalId}: ${why}`); } else valid.push(r);
  }

  // 4. De-duplicate, within this batch and against the library
  const byHash = new Map<string, IngestRecord>();
  for (const r of valid) byHash.set(hashOf(r), r);
  const hashes = [...byHash.keys()];
  const known = new Set<string>();
  if (hashes.length) {
    const { data } = await sb.from("judgments").select("content_hash").in("content_hash", hashes);
    (data ?? []).forEach((d: any) => known.add(d.content_hash));
    const cites = [...byHash.values()].map((r) => r.citation).filter(Boolean) as string[];
    if (cites.length) {
      const { data: byCite } = await sb.from("judgments").select("citation").in("citation", cites);
      const taken = new Set((byCite ?? []).map((d: any) => d.citation));
      for (const [h, r] of byHash) if (r.citation && taken.has(r.citation)) known.add(h);
    }
  }
  const fresh = [...byHash.entries()].filter(([h]) => !known.has(h));
  duplicates = valid.length - fresh.length;

  // 5. Store
  let inserted: any[] = [];
  if (fresh.length) {
    const src = await sb.from("sources").upsert({ name: `Test: ${c.name}`, url: c.url, licence: c.licenceNote, attribution: c.attribution, approved: true }, { onConflict: "name" }).select("id").single();
    if (src.error) { errors.push("Could not record the source."); return finish("failed"); }
    const rows = fresh.map(([h, r]) => ({
      title: r.title.trim(), citation: r.citation, court: r.court, year: r.year, jurisdiction: r.jurisdiction, subject: r.subject, headnote: r.headnote, body: r.body.trim(),
      source_id: src.data.id, source_url: r.sourceUrl, content_hash: h, needs_review: false, is_test: true,
    }));
    const ins = await sb.from("judgments").insert(rows).select("id,title,citation,court,year,jurisdiction,judge,subject,headnote,body");
    if (ins.error) { errors.push(`Saving failed: ${ins.error.message}`); return finish("failed"); }
    inserted = ins.data ?? [];
    added = inserted.length;
  }

  // 6. Index for search
  if (inserted.length) {
    try { await judgmentsIndex().addDocuments(inserted); indexed = true; }
    catch (e: any) { errors.push(`Saved, but search indexing failed (${e?.message ?? "unknown"}). Is Meilisearch running? Run npm run index later.`); }
  }
  return finish(errors.length && !(added > 0 && indexed && errors.every((m) => m.startsWith("Skipped"))) ? (added > 0 ? "partial" : "failed") : "ok");
}

export async function purgeTestData(): Promise<{ deleted: number }> {
  const sb = db();
  const { data } = await sb.from("judgments").select("id").eq("is_test", true).limit(5000);
  const ids = (data ?? []).map((d: any) => d.id as string);
  if (!ids.length) return { deleted: 0 };
  await sb.from("judgments").delete().eq("is_test", true);
  try { for (let i = 0; i < ids.length; i += 500) await judgmentsIndex().deleteDocuments(ids.slice(i, i + 500)); } catch { /* search index can be rebuilt with npm run index */ }
  return { deleted: ids.length };
}

export async function recentRuns() {
  const { data } = await db().from("ingest_runs").select("*").order("started_at", { ascending: false }).limit(8);
  return data ?? [];
}
