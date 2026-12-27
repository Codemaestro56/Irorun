import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { isValidCitationFormat } from "@/lib/citations";

export async function GET(req: NextRequest) {
  const c = (req.nextUrl.searchParams.get("c") ?? "").trim();
  if (!isValidCitationFormat(c)) return NextResponse.json({ format: false, found: false });
  const { data } = await supabaseServer().from("judgments").select("id,title").eq("citation", c).maybeSingle();
  return NextResponse.json({ format: true, found: !!data, judgment: data ?? null });
}
