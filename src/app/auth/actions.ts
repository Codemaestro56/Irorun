"use server";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";

const clean = (v: FormDataEntryValue | null) => (typeof v === "string" ? v.trim() : "");
const fail = (to: string, msg: string) => redirect(`${to}?error=${encodeURIComponent(msg)}`);

export async function login(fd: FormData) {
  const email = clean(fd.get("email")), password = clean(fd.get("password"));
  if (!email || !password) fail("/login", "Enter your email and password.");
  const { error } = await supabaseServer().auth.signInWithPassword({ email, password });
  if (error) fail("/login", "Invalid email or password.");
  redirect("/dashboard");
}

export async function signup(fd: FormData) {
  const email = clean(fd.get("email")), password = clean(fd.get("password"));
  if (!/^\S+@\S+\.\S+$/.test(email)) fail("/signup", "Enter a valid email address.");
  if (password.length < 8) fail("/signup", "Password must be at least 8 characters.");
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const { data, error } = await supabaseServer().auth.signUp({ email, password, options: { emailRedirectTo: `${site}/auth/callback` } });
  if (error) fail("/signup", "Could not create the account. Try a different email or a stronger password.");
  // With email confirmation on, there is no session yet.
  if (!data.session) redirect("/login?error=" + encodeURIComponent("Check your email to confirm your account, then sign in."));
  redirect("/dashboard");
}

export async function logout() {
  await supabaseServer().auth.signOut();
  redirect("/");
}
