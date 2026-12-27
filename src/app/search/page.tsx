import Link from "next/link";
import { searchJudgments } from "@/lib/meili";

export const dynamic = "force-dynamic";
type SP = { q?: string; court?: string; year?: string; subject?: string };

function Hl({ text }: { text: string }) {
  return <>{text.split(/(⟦[^⟧]*⟧)/g).map((p, i) => (p.startsWith("⟦") ? <mark key={i}>{p.slice(1, -1)}</mark> : p))}</>;
}

export default async function Search({ searchParams }: { searchParams: SP }) {
  const r = await searchJudgments(searchParams).catch(() => null);
  return (
    <div className="space-y-5">
      <h1 className="text-3xl">Search judgments</h1>
      <form className="flex flex-wrap gap-2">
        <input name="q" defaultValue={searchParams.q} placeholder="Case name, citation, judge or subject" className="min-h-[44px] min-w-[200px] flex-1 rounded-lg border bg-surface px-3" />
        <select name="court" defaultValue={searchParams.court ?? ""} className="min-h-[44px] rounded-lg border bg-surface px-3">
          <option value="">All courts</option><option>SC</option><option>CA</option><option>HC</option>
        </select>
        <input name="year" defaultValue={searchParams.year} placeholder="Year" className="min-h-[44px] w-24 rounded-lg border bg-surface px-3" />
        <button className="min-h-[44px] rounded-lg bg-brand px-5 text-white">Search</button>
      </form>
      {!r && <p className="text-sm text-red-700">Search is unavailable. Check that Meilisearch is running.</p>}
      {r && (
        <div className="rounded-xl border bg-surface px-4">
          {r.hits.map((h: any) => (
            <Link key={h.id} href={`/judgments/${h.id}`} className="block border-b py-3 last:border-0">
              <div className="font-medium"><Hl text={h._formatted?.title ?? h.title} /></div>
              <div className="text-sm text-mut">
                <span className="mr-1.5 inline-block rounded-full bg-acs px-2 text-xs text-brand">{h.court}</span>
                <Hl text={h._formatted?.citation ?? h.citation ?? ""} /> · {h.year}{h.subject ? ` · ${h.subject}` : ""}
              </div>
            </Link>
          ))}
          {r.hits.length === 0 && <p className="py-4 text-sm text-mut">No judgments match.</p>}
        </div>
      )}
    </div>
  );
}
