import { redirect } from "next/navigation";
import { supabaseServer } from "./supabase/server";

// Admins are listed by Supabase user ID (not email), so nobody can gain access by registering an email address.
export const adminIds = () => (process.env.ADMIN_USER_IDS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
export const isAdminId = (id?: string | null) => !!id && adminIds().includes(id.toLowerCase());

// For pages: send non-admins away.
export async function requireAdmin() {
  const { data: { user } } = await supabaseServer().auth.getUser();
  if (!user || !isAdminId(user.id)) redirect("/dashboard");
  return user;
}

// For server actions: always re-check on the server, whatever the page showed.
export async function assertAdmin() {
  const { data: { user } } = await supabaseServer().auth.getUser();
  if (!user || !isAdminId(user.id)) throw new Error("Not allowed");
  return user;
}
