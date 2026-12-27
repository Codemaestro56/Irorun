import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
import { createFolder } from "./actions";

export const dynamic = "force-dynamic";

export default async function Library() {
  const sb = supabaseServer();
  const [{ data: bms }, { data: folders }] = await Promise.all([
    sb.from("bookmarks").select("created_at, judgments(id,title,citation,court,year)").order("created_at", { ascending: false }),
    sb.from("folders").select("id,name,folder_items(count)").order("created_at", { ascending: false }),
  ]);
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h1 className="text-2xl font-semibold">Research folders</h1>
        <form action={createFolder} className="flex gap-2">
          <input name="name" required maxLength={80} placeholder="New folder name, e.g. Land law research" className="flex-1 rounded-lg border px-3 py-2" />
          <button className="rounded-lg bg-brand px-4 text-white">Create</button>
        </form>
        <div className="rounded-xl border bg-surface px-4">
          {(folders ?? []).map((f: any) => (
            <Link key={f.id} href={`/folders/${f.id}`} className="flex justify-between border-b py-3 last:border-0">
              <span className="font-medium">{f.name}</span>
              <span className="text-sm text-gray-500">{f.folder_items?.[0]?.count ?? 0} judgments</span>
            </Link>
          ))}
          {(folders ?? []).length === 0 && <p className="py-4 text-sm text-gray-500">No folders yet.</p>}
        </div>
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Bookmarks</h2>
        <div className="rounded-xl border bg-surface px-4">
          {(bms ?? []).map((b: any) => b.judgments && (
            <Link key={b.judgments.id} href={`/judgments/${b.judgments.id}`} className="block border-b py-3 last:border-0">
              <div className="font-medium">{b.judgments.title}</div>
              <div className="text-sm text-gray-500">{b.judgments.citation} · {b.judgments.court} · {b.judgments.year}</div>
            </Link>
          ))}
          {(bms ?? []).length === 0 && <p className="py-4 text-sm text-gray-500">No bookmarks yet. Open a judgment and choose Bookmark.</p>}
        </div>
      </section>
    </div>
  );
}
