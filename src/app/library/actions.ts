"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function me() {
  const sb = supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/login");
  return { sb, uid: user.id };
}

export async function toggleBookmark(judgmentId: string) {
  if (!UUID.test(judgmentId)) return;
  const { sb, uid } = await me();
  const { data } = await sb.from("bookmarks").select("judgment_id").eq("user_id", uid).eq("judgment_id", judgmentId).maybeSingle();
  if (data) await sb.from("bookmarks").delete().eq("user_id", uid).eq("judgment_id", judgmentId);
  else await sb.from("bookmarks").insert({ user_id: uid, judgment_id: judgmentId });
  revalidatePath(`/judgments/${judgmentId}`);
  revalidatePath("/library");
}

export async function createFolder(fd: FormData) {
  const name = String(fd.get("name") ?? "").trim().slice(0, 80);
  if (!name) return;
  const { sb, uid } = await me();
  await sb.from("folders").insert({ user_id: uid, name });
  revalidatePath("/library");
}

export async function addToFolder(judgmentId: string, fd: FormData) {
  const folderId = String(fd.get("folder") ?? "");
  if (!UUID.test(judgmentId) || !UUID.test(folderId)) return;
  const { sb } = await me();
  await sb.from("folder_items").upsert({ folder_id: folderId, judgment_id: judgmentId }, { onConflict: "folder_id,judgment_id", ignoreDuplicates: true });
  revalidatePath(`/judgments/${judgmentId}`);
  revalidatePath(`/folders/${folderId}`);
  revalidatePath("/library");
}

export async function removeFromFolder(folderId: string, judgmentId: string) {
  if (!UUID.test(judgmentId) || !UUID.test(folderId)) return;
  const { sb } = await me();
  await sb.from("folder_items").delete().eq("folder_id", folderId).eq("judgment_id", judgmentId);
  revalidatePath(`/folders/${folderId}`);
  revalidatePath("/library");
}

export async function deleteFolder(folderId: string) {
  if (!UUID.test(folderId)) return;
  const { sb } = await me();
  await sb.from("folders").delete().eq("id", folderId);
  revalidatePath("/library");
  redirect("/library");
}
