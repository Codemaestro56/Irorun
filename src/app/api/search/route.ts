import { NextRequest, NextResponse } from "next/server";
import { searchJudgments } from "@/lib/meili";

export async function GET(req: NextRequest) {
  const p = Object.fromEntries(req.nextUrl.searchParams) as Record<string, string>;
  try {
    return NextResponse.json(await searchJudgments(p));
  } catch {
    return NextResponse.json({ error: "Search unavailable" }, { status: 503 });
  }
}
