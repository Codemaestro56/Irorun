import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { addToFolder, toggleBookmark } from "@/app/library/actions";
import AssistantPanel from "@/components/AssistantPanel";
import type { Judgment } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function JudgmentPage({ params }: { params: { id: string } }) {
  const sb = supabaseServer();
  const { data } = await sb.from("judgments").select("*, sources(name,url,attribution)").eq("id", params.id).maybeSingle();
  if (!data) notFound();
  const j = data as Judgment;
  const [{ data: bm }, { data: folders }, { data: inFolders }, { data: related }] = await Promise.all([
    sb.from("bookmarks").select("judgment_id").eq("judgment_id", j.id).maybeSingle(),
    sb.from("folders").select("id,name").order("name"),
    sb.from("folder_items").select("folder_id").eq("judgment_id", j.id),
    j.subject
      ? sb.from("judgments").select("id,title,citation,court,year").eq("subject", j.subject).neq("id", j.id).limit(5)
      : Promise.resolve({ data: [] as any[] }),
  ]);
  const taken = new Set((inFolders ?? []).map((r: any) => r.folder_id));
  const options = (folders ?? []).filter((f: any) => !taken.has(f.id));
  const btn = "min-h-[44px] rounded-lg border bg-surface px-4 text-sm";
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <article className="rounded-xl border bg-surface p-5 md:p-6">
        {j.is_test && <p className="mb-3 border border-accent bg-acs p-2 text-xs">Test record from a public test source. Not a real judgment.</p>}
        <h1 className="text-2xl">{j.title}</h1>
        <p className="text-sm text-mut">
          <span className="mr-1.5 inline-block rounded-full bg-acs px-2 text-xs text-brand">{j.court}</span>
          {j.citation} · {j.year}{j.judge ? ` · ${j.judge}` : ""}
        </p>
        {j.sources && (
          <p className="mt-1 text-xs text-mut">
            Source:{" "}
            {j.source_url ? <a href={j.source_url} target="_blank" rel="noreferrer" className="underline">{j.sources.name}</a> : j.sources.name}
            {j.sources.attribution ? ` · ${j.sources.attribution}` : ""}
          </p>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {j.pdf_path && <a href={`/api/judgments/${j.id}/pdf`} className={`${btn} inline-flex items-center`}>Download PDF</a>}
          <form action={toggleBookmark.bind(null, j.id)}>
            <button className={btn}>{bm ? "Remove bookmark" : "Bookmark"}</button>
          </form>
          {options.length > 0 ? (
            <form action={addToFolder.bind(null, j.id)} className="flex gap-2">
              <select name="folder" aria-label="Folder" className={btn}>
                {options.map((f: any) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
              <button className="min-h-[44px] rounded-lg bg-brand px-4 text-sm text-white">Add to folder</button>
            </form>
          ) : (
            <span className="text-sm text-mut">{(folders ?? []).length === 0 ? "Create a folder in Library to file this judgment." : "Already in all your folders."}</span>
          )}
        </div>
        <h2 className="mt-6 text-lg">Headnote</h2>
        <p className="max-w-prose">{j.headnote}</p>
        <h2 className="mt-6 text-lg">Full judgment</h2>
        <p className="max-w-prose whitespace-pre-wrap">{j.body}</p>
      </article>
      <aside className="space-y-4">
        <section className="rounded-xl border bg-surface p-4">
          <h2 className="mb-3 text-lg">Ask about this judgment</h2>
          <AssistantPanel judgmentId={j.id} placeholder="Ask about this judgment" />
        </section>
        <section className="rounded-xl border bg-surface p-4">
          <h2 className="text-lg">Related cases</h2>
          {(related ?? []).map((r: any) => (
            <Link key={r.id} href={`/judgments/${r.id}`} className="block border-b py-2 last:border-0">
              <div className="text-sm font-medium">{r.title}</div>
              <div className="text-xs text-mut">{r.citation} · {r.court} · {r.year}</div>
            </Link>
          ))}
          {(related ?? []).length === 0 && <p className="mt-1 text-sm text-mut">None with the same subject yet.</p>}
        </section>
      </aside>
    </div>
  );
}
