import { NextRequest, NextResponse } from "next/server";
import { judgmentsIndex } from "@/lib/meili";
import { supabaseServer } from "@/lib/supabase/server";
import { LIMIT, UUID, Doc, askClaude, buildContext, logUsage, stripBadRefs, tokensUsed, unverifiedCitations, SAFETY } from "@/lib/ai";

export async function POST(req: NextRequest) {
  const sb = supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const question = typeof body.question === "string" ? body.question.trim().slice(0, 2000) : "";
  const judgmentId = typeof body.judgmentId === "string" && UUID.test(body.judgmentId) ? body.judgmentId : null;
  if (!question) return NextResponse.json({ error: "question required" }, { status: 400 });

  let used: number;
  try { used = await tokensUsed(user.id); } catch { return NextResponse.json({ error: "Usage check failed" }, { status: 500 }); }
  if (used >= LIMIT) return NextResponse.json({ error: "Monthly AI limit reached", used, limit: LIMIT }, { status: 429 });

  // One judgment (panel on a judgment page) or the best matches across the library.
  let docs: Doc[];
  if (judgmentId) {
    const { data } = await sb.from("judgments").select("id,title,citation,headnote,body").eq("id", judgmentId).maybeSingle();
    if (!data) return NextResponse.json({ error: "Judgment not found" }, { status: 404 });
    docs = [data as Doc];
  } else {
    const hits = (await judgmentsIndex().search(question, { limit: 5 }).catch(() => ({ hits: [] }))).hits as any[];
    docs = hits.map((h) => ({ id: h.id, title: h.title, citation: h.citation, headnote: h.headnote, body: h.body }));
  }
  if (docs.length === 0) {
    return NextResponse.json({ answer: "I could not find relevant judgments in the library for that question.", sources: [], warnings: [], usage: { used, limit: LIMIT } });
  }

  try {
    const { text, inTok, outTok, provider, model } = await askClaude({
      system: `You are a research assistant for Nigerian law. Answer ONLY from the numbered judgments provided. If they do not answer the question, say so plainly. You provide research support, not legal advice. ${SAFETY}`,
      user: `Judgments:\n${buildContext(docs, judgmentId ? 20000 : 3000)}\n\nQuestion: ${question}`,
      maxTokens: 1000,
    });
    await logUsage(user.id, inTok, outTok);
    const answer = stripBadRefs(text, docs.length);
    return NextResponse.json({
      answer,
      sources: docs.map((d, i) => ({ n: i + 1, id: d.id, title: d.title, citation: d.citation })),
      warnings: unverifiedCitations(answer, docs.map((d) => d.citation)),
      usage: { used: used + inTok + outTok, limit: LIMIT },
      llm: { provider, model },
    });
  } catch (e: any) {
    return NextResponse.json({ error: e?.userMessage ?? "Assistant unavailable" }, { status: e?.status ?? 502 });
  }
}
