import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { LIMIT, UUID, Doc, askClaude, buildContext, logUsage, stripBadRefs, tokensUsed, unverifiedCitations, SAFETY } from "@/lib/ai";

const MAX_DOCS = 6;

export async function POST(req: NextRequest) {
  const sb = supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const folderId = typeof body.folderId === "string" && UUID.test(body.folderId) ? body.folderId : null;
  const topic = typeof body.topic === "string" ? body.topic.trim().slice(0, 1000) : "";
  if (!folderId) return NextResponse.json({ error: "folderId required" }, { status: 400 });

  let used: number;
  try { used = await tokensUsed(user.id); } catch { return NextResponse.json({ error: "Usage check failed" }, { status: 500 }); }
  if (LIMIT - used < 4000) return NextResponse.json({ error: "Not enough AI allowance left this month for a memo", used, limit: LIMIT }, { status: 429 });

  // RLS means this only returns folders the signed-in user owns.
  const { data: folder } = await sb.from("folders").select("id,name").eq("id", folderId).maybeSingle();
  if (!folder) return NextResponse.json({ error: "Folder not found" }, { status: 404 });
  const { data: items } = await sb.from("folder_items")
    .select("judgments(id,title,citation,court,year,headnote,body)")
    .eq("folder_id", folderId).order("added_at", { ascending: false }).limit(MAX_DOCS + 1);
  const all = (items ?? []).map((i: any) => i.judgments).filter(Boolean) as Doc[];
  if (all.length === 0) return NextResponse.json({ error: "This folder is empty. Add judgments first." }, { status: 400 });
  const docs = all.slice(0, MAX_DOCS);

  try {
    const { text, inTok, outTok, provider, model } = await askClaude({
      system: `You draft research memos on Nigerian law for a lawyer or student to review. Use ONLY the numbered judgments provided. Write these sections, each starting with a line like '## Issue': Issue, Brief answer, Authorities, Analysis, Gaps and next steps. In Authorities, list each judgment you rely on with its citation and one line on its holding. In Gaps and next steps, say what the supplied judgments do not cover. If the judgments do not address the topic, say so in the Brief answer. This is a draft, not legal advice. ${SAFETY}`,
      user: `Folder: ${folder.name}\nTopic or question: ${topic || "The issues these authorities address"}\n\nJudgments:\n${buildContext(docs, 6000)}`,
      maxTokens: 2000,
    });
    await logUsage(user.id, inTok, outTok);
    const memo = stripBadRefs(text, docs.length);
    return NextResponse.json({
      memo,
      sources: docs.map((d, i) => ({ n: i + 1, id: d.id, title: d.title, citation: d.citation })),
      warnings: unverifiedCitations(memo, docs.map((d) => d.citation)),
      truncated: all.length > MAX_DOCS,
      usage: { used: used + inTok + outTok, limit: LIMIT },
      llm: { provider, model },
    });
  } catch (e: any) {
    return NextResponse.json({ error: e?.userMessage ?? "Memo generation unavailable" }, { status: e?.status ?? 502 });
  }
}
