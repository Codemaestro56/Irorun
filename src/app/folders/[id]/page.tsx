import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import MemoGenerator from "@/components/MemoGenerator";
import { deleteFolder, removeFromFolder } from "@/app/library/actions";

export const dynamic = "force-dynamic";

export default async function Folder({ params }: { params: { id: string } }) {
  const sb = supabaseServer();
  const { data: folder } = await sb.from("folders").select("id,name").eq("id", params.id).maybeSingle();
  if (!folder) notFound();
  const { data: items } = await sb.from("folder_items").select("added_at, judgments(id,title,citation,court,year)").eq("folder_id", folder.id).order("added_at", { ascending: false });
  return (
    <div className="space-y-4">
      <Link href="/library" className="text-sm text-brand underline">← Library</Link>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{folder.name}</h1>
        <form action={deleteFolder.bind(null, folder.id)}><button className="rounded-lg border px-3 py-1 text-sm text-red-700">Delete folder</button></form>
      </div>
      <MemoGenerator folderId={folder.id} />
      <div className="rounded-xl border bg-surface px-4">
        {(items ?? []).map((i: any) => i.judgments && (
          <div key={i.judgments.id} className="flex items-center justify-between gap-4 border-b py-3 last:border-0">
            <Link href={`/judgments/${i.judgments.id}`} className="block">
              <div className="font-medium">{i.judgments.title}</div>
              <div className="text-sm text-gray-500">{i.judgments.citation} · {i.judgments.court} · {i.judgments.year}</div>
            </Link>
            <form action={removeFromFolder.bind(null, folder.id, i.judgments.id)}><button className="text-sm text-gray-600 underline">Remove</button></form>
          </div>
        ))}
        {(items ?? []).length === 0 && <p className="py-4 text-sm text-gray-500">This folder is empty. Add judgments from their pages.</p>}
      </div>
    </div>
  );
}
