import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
import type { Judgment } from "@/lib/types";

export const dynamic = "force-dynamic";

function greeting() {
  const h = Number(new Date().toLocaleString("en-GB", { hour: "numeric", hour12: false, timeZone: "Africa/Lagos" }));
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export default async function Dashboard() {
  const sb = supabaseServer();
  const count = async (court: string) =>
    (await sb.from("judgments").select("*", { count: "exact", head: true }).eq("court", court)).count ?? 0;
  const [{ data: { user } }, sc, ca, hc, bm, latestRes, bms, items, used] = await Promise.all([
    sb.auth.getUser(), count("SC"), count("CA"), count("HC"),
    sb.from("bookmarks").select("*", { count: "exact", head: true }).then((r) => r.count ?? 0),
    sb.from("judgments").select("id,title,citation,court,year,subject").order("created_at", { ascending: false }).limit(8),
    sb.from("bookmarks").select("created_at, judgments(id,title)").order("created_at", { ascending: false }).limit(5),
    sb.from("folder_items").select("added_at, folders(name), judgments(id,title)").order("added_at", { ascending: false }).limit(5),
    sb.rpc("my_ai_tokens_used").then((r) => Number(r.data ?? 0)),
  ]);
  const limit = Number(process.env.AI_MONTHLY_TOKEN_LIMIT ?? 200000);
  const latest = (latestRes.data ?? []) as Pick<Judgment, "id" | "title" | "citation" | "court" | "year" | "subject">[];
  const acts = [
    ...(bms.data ?? []).filter((x: any) => x.judgments).map((x: any) => ({ at: x.created_at, text: `Bookmarked ${x.judgments.title}`, href: `/judgments/${x.judgments.id}` })),
    ...(items.data ?? []).filter((x: any) => x.judgments).map((x: any) => ({ at: x.added_at, text: `Added ${x.judgments.title} to ${x.folders?.name ?? "a folder"}`, href: `/judgments/${x.judgments.id}` })),
  ].sort((a, b) => +new Date(b.at) - +new Date(a.at)).slice(0, 6);
  const name = (user?.email ?? "").split("@")[0];
  const stats: [string, number][] = [["Supreme Court", sc], ["Court of Appeal", ca], ["High Courts", hc], ["Your bookmarks", bm]];
  return (
    <div className="space-y-12">
      <section className="space-y-6">
        <p className="text-xs uppercase tracking-[0.2em] text-mut">Irorun · Nigerian legal research</p>
        <h1 className="text-4xl leading-tight md:text-6xl">{greeting()}, {name}.</h1>
        <p className="max-w-xl text-mut">Search judgments, save the ones that matter, and keep your research organised in folders.</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/search" className="inline-flex min-h-[44px] items-center rounded-full bg-brand px-6 text-sm font-medium text-white">Search judgments →</Link>
          <Link href="/library" className="inline-flex min-h-[44px] items-center rounded-full border px-6 text-sm">Open library</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {stats.map(([k, v]) => (
            <div key={k} className="rounded-2xl border bg-surface p-5">
              <div className="text-3xl font-bold tracking-tight">{v}</div>
              <div className="mt-1 text-xs uppercase tracking-wide text-mut">{k}</div>
            </div>
          ))}
        </div>
        <div className="rounded-2xl border bg-surface p-5">
          <div className="flex items-baseline justify-between text-sm">
            <span className="text-mut">AI tokens this month</span>
            <span>{used.toLocaleString("en-GB")} / {limit.toLocaleString("en-GB")}</span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-acs">
            <div className="h-full rounded-full bg-accent" style={{ width: `${Math.min(100, (used / limit) * 100)}%` }} />
          </div>
          <p className="mt-2 text-xs text-mut">Resets at the start of each month.</p>
        </div>
      </section>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section>
          <p className="mb-3 text-xs uppercase tracking-[0.2em] text-mut">01 / Latest updates</p>
          <div className="rounded-2xl border bg-surface px-5">
            {latest.length === 0 && <p className="py-4 text-sm text-mut">No judgments yet. Add some to the database, then run <code>npm run index</code>.</p>}
            {latest.map((j) => (
              <Link key={j.id} href={`/judgments/${j.id}`} className="block border-b py-4 last:border-0">
                <div className="font-medium">{j.title} <span className="text-mut">→</span></div>
                <div className="mt-1 text-sm text-mut">
                  <span className="mr-1.5 inline-block rounded-full bg-acs px-2 text-xs text-brand">{j.court}</span>
                  {j.citation} · {j.year}{j.subject ? ` · ${j.subject}` : ""}
                </div>
              </Link>
            ))}
          </div>
        </section>
        <section>
          <p className="mb-3 text-xs uppercase tracking-[0.2em] text-mut">02 / Recent activities</p>
          <div className="rounded-2xl border bg-surface px-5">
            {acts.length === 0 && <p className="py-4 text-sm text-mut">Nothing yet. Bookmark a judgment or add one to a folder.</p>}
            {acts.map((a, i) => (
              <Link key={i} href={a.href} className="block border-b py-3 text-sm last:border-0">
                <div>{a.text}</div>
                <div className="text-xs text-mut">{new Date(a.at).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Africa/Lagos" })}</div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
