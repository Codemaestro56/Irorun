import { getCredential, getSetting } from "./settings";

export class LlmError extends Error {
  constructor(public userMessage: string, public status = 502) { super(userMessage); }
}
export type LlmProvider = "anthropic" | "github";
export interface LlmOpts { system: string; user: string; maxTokens: number }
export interface LlmResult { text: string; inTok: number; outTok: number; provider: LlmProvider; model: string }

export const GITHUB_URL = "https://models.github.ai/inference/chat/completions";
const est = (s: string) => Math.ceil(s.length / 4);

export async function callAnthropic(key: string, model: string, o: LlmOpts): Promise<LlmResult> {
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model, max_tokens: o.maxTokens, system: o.system, messages: [{ role: "user", content: o.user }] }),
  });
  if (r.status === 401) throw new LlmError("Anthropic rejected the API key.");
  if (r.status === 429) throw new LlmError("Anthropic rate limit reached. Try again shortly.", 429);
  if (!r.ok) throw new LlmError(`Anthropic error (${r.status}).`);
  const d = await r.json();
  const text = (d.content ?? []).filter((b: any) => b.type === "text").map((b: any) => b.text).join("\n");
  return { text, inTok: Number(d.usage?.input_tokens ?? 0), outTok: Number(d.usage?.output_tokens ?? 0), provider: "anthropic", model };
}

// GitHub Models speaks the OpenAI chat-completions format.
export async function callGithub(token: string, model: string, o: LlmOpts): Promise<LlmResult> {
  const r = await fetch(GITHUB_URL, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/vnd.github+json", authorization: `Bearer ${token}`, "x-github-api-version": "2022-11-28" },
    body: JSON.stringify({ model, max_tokens: o.maxTokens, messages: [{ role: "system", content: o.system }, { role: "user", content: o.user }] }),
  });
  if (r.status === 401 || r.status === 403) throw new LlmError("GitHub rejected the token. It needs the Models: Read-only permission.");
  if (r.status === 404 || r.status === 400) throw new LlmError(`GitHub Models does not accept the model "${model}". Pick another one in Settings.`);
  if (r.status === 429) throw new LlmError("GitHub Models free-tier rate limit reached. Wait a few minutes and try again.", 429);
  if (!r.ok) throw new LlmError(`GitHub Models error (${r.status}).`);
  const d = await r.json();
  const text: string = d.choices?.[0]?.message?.content ?? "";
  return { text, inTok: Number(d.usage?.prompt_tokens ?? est(o.system + o.user)), outTok: Number(d.usage?.completion_tokens ?? est(text)), provider: "github", model };
}

export async function currentLlm(): Promise<{ provider: LlmProvider; model: string }> {
  const p = (await getSetting("llm_provider")) ?? process.env.LLM_PROVIDER ?? "anthropic";
  if (p === "github") {
    return { provider: "github", model: (await getSetting("github_model")) ?? process.env.GITHUB_MODELS_MODEL ?? "openai/gpt-4.1-mini" };
  }
  return { provider: "anthropic", model: process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-6" };
}

// The one entry point the rest of the app uses. The provider is chosen in Settings.
export async function askLLM(o: LlmOpts): Promise<LlmResult> {
  const { provider, model } = await currentLlm();
  if (provider === "github") {
    const token = await getCredential("github_models");
    if (!token) throw new LlmError("The GitHub Models token is not set. An admin can add it in Settings.", 503);
    return callGithub(token, model, o);
  }
  const key = await getCredential("anthropic");
  if (!key) throw new LlmError("The Anthropic key is not set. An admin can add it in Settings.", 503);
  return callAnthropic(key, model, o);
}

export async function testLlmConnection() {
  const t0 = Date.now();
  try {
    const r = await askLLM({ system: "Reply with exactly one word.", user: "Say: ready", maxTokens: 20 });
    return { ok: true, message: `Connected. The model replied: "${r.text.trim().slice(0, 60)}"`, latencyMs: Date.now() - t0, tokens: r.inTok + r.outTok, provider: r.provider, model: r.model };
  } catch (e: any) {
    return { ok: false, message: e?.userMessage ?? "The connection failed.", latencyMs: Date.now() - t0, tokens: 0, provider: "", model: "" };
  }
}

export async function listGithubModels(): Promise<string[]> {
  const token = await getCredential("github_models");
  if (!token) throw new LlmError("The GitHub Models token is not set.", 503);
  const r = await fetch("https://models.github.ai/catalog/models", { headers: { accept: "application/vnd.github+json", authorization: `Bearer ${token}`, "x-github-api-version": "2022-11-28" } });
  if (!r.ok) throw new LlmError(`Could not load the model list (${r.status}).`);
  const d = await r.json();
  return (Array.isArray(d) ? d : []).map((m: any) => String(m.id)).filter(Boolean).slice(0, 60);
}
