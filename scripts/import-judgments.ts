import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { MeiliSearch } from "meilisearch";
import { parse } from "csv-parse/sync";
// @ts-ignore (no types; the deep import avoids a debug-mode bug in the package root)
import pdf from "pdf-parse/lib/pdf-parse.js";

// Usage: npm run import -- ./folder --source "Source name" [--licence "..."] [--source-url https://...]
const args = process.argv.slice(2);
const dir = args.find((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--"));
const flag = (n: string) => { const i = args.indexOf(`--${n}`); return i > -1 ? args[i + 1] : undefined; };
const sourceName = flag("source"), sourceUrl = flag("source-url"), licence = flag("licence"), jurisdictionFlag = flag("jurisdiction");
if (!dir || !sourceName) {
  console.error('Usage: npm run import -- <folder> --source "Source name" [--licence "..."] [--source-url https://...] [--jurisdiction NG|GB]');
  process.exit(1);
}

const CITE = /\(\d{4}\)\s\d+\s(?:NWLR|SCNJ|FWLR|NLR)\s\(Pt\.\s\d+\)\s\d+|\(\d{4}\)\sLPELR-\d+\((?:SC|CA|HC)\)/i;
const clean = (t: string) => t.replace(/\u0000/g, "").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();

function courtFrom(citation: string | undefined, text: string): string | undefined {
  const m = citation?.match(/\((SC|CA|HC)\)\s*$/i);
  if (m) return m[1].toUpperCase();
  const head = text.slice(0, 3000);
  const found = ([["SC", /supreme court of nigeria/i], ["CA", /court of appeal/i], ["HC", /high court/i]] as [string, RegExp][])
    .map(([c, re]) => ({ c, i: head.search(re) })).filter((x) => x.i >= 0).sort((a, b) => a.i - b.i)[0];
  return found?.c;
}

const sourceNameSafe = sourceName as string; // checked above
async function main() {
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
  const meili = new MeiliSearch({ host: process.env.MEILI_HOST!, apiKey: process.env.MEILI_MASTER_KEY });

  // 1. The source must exist and be approved. New sources are created unapproved on purpose.
  let { data: source } = await sb.from("sources").select("*").eq("name", sourceNameSafe).maybeSingle();
  if (!source) {
    const ins = await sb.from("sources").insert({ name: sourceNameSafe, url: sourceUrl ?? null, licence: licence ?? null, approved: false }).select("*").single();
    if (ins.error) throw ins.error;
    source = ins.data;
  }
  if (!source.approved) {
    console.error(`\nSource "${sourceNameSafe}" is not approved yet. Confirm that its licence allows this use, then run this in the Supabase SQL Editor and try again:\n\n  update sources set approved = true where name = '${sourceNameSafe.replace(/'/g, "''")}';\n`);
    process.exit(1);
  }

  // 2. Optional manifest.csv with title, citation, court, year, judge, subject, source_url per file
  const manifest = new Map<string, Record<string, string>>();
  const mpath = path.join(dir!, "manifest.csv");
  if (fs.existsSync(mpath)) for (const r of parse(fs.readFileSync(mpath), { columns: true, skip_empty_lines: true, trim: true }) as Record<string, string>[]) manifest.set(r.file, r);

  const files = fs.readdirSync(dir!).filter((f) => /\.(pdf|txt)$/i.test(f));
  console.log(`Found ${files.length} files in ${dir}`);
  const slug = sourceNameSafe.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const skipped: [string, string][] = [];
  const added: any[] = [];

  for (const f of files) {
    try {
      const buf = fs.readFileSync(path.join(dir!, f));
      const isPdf = /\.pdf$/i.test(f);
      const text = clean(isPdf ? (await pdf(buf)).text : buf.toString("utf8"));
      const hash = crypto.createHash("sha256").update(text.length > 200 ? text : buf).digest("hex");

      const dup = await sb.from("judgments").select("id").eq("content_hash", hash).maybeSingle();
      if (dup.data) { skipped.push([f, "already imported"]); continue; }

      const m = manifest.get(f) ?? {};
      const citation = m.citation || text.match(CITE)?.[0];
      const court = (m.court || courtFrom(citation, text) || "").toUpperCase();
      const year = Number(m.year || citation?.match(/\((\d{4})\)/)?.[1]);
      if (!/^[A-Z]{2,6}$/.test(court) || !year) { skipped.push([f, "missing court or year: add it to manifest.csv"]); continue; }

      const scanned = text.length < 200; // image-only PDF: needs OCR before it is searchable
      let pdf_path: string | null = null;
      if (isPdf) {
        pdf_path = `${slug}/${hash}.pdf`;
        const up = await sb.storage.from("judgments").upload(pdf_path, buf, { contentType: "application/pdf", upsert: true });
        if (up.error) { skipped.push([f, `upload failed: ${up.error.message}`]); continue; }
      }
      const ins = await sb.from("judgments").insert({
        title: m.title || f.replace(/\.[^.]+$/, ""), citation: citation ?? null, court, year, jurisdiction: (m.jurisdiction || jurisdictionFlag || "NG").toUpperCase(),
        judge: m.judge || null, subject: m.subject || null, headnote: m.headnote || null,
        body: scanned ? null : text, pdf_path, source_id: source.id, source_url: m.source_url || sourceUrl || null,
        content_hash: hash, needs_review: scanned || !m.title,
      }).select("id,title,citation,court,year,jurisdiction,judge,subject,headnote,body").single();
      if (ins.error) { skipped.push([f, ins.error.code === "23505" ? "duplicate citation" : ins.error.message]); continue; }
      added.push(ins.data);
      console.log(`  added: ${ins.data.title}${scanned ? "  (scanned PDF, needs OCR)" : ""}`);
    } catch (e: any) {
      skipped.push([f, `error: ${e.message}`]);
    }
  }

  if (added.length) await meili.index("judgments").addDocuments(added);
  if (skipped.length) {
    fs.writeFileSync("import-report.csv", "file,reason\n" + skipped.map(([f, r]) => `"${f}","${r}"`).join("\n"));
    console.log(`\nSkipped ${skipped.length}. See import-report.csv`);
  }
  console.log(`\nDone. Added ${added.length} judgments and indexed them for search.`);
}
main().catch((e) => { console.error(e); process.exit(1); });
