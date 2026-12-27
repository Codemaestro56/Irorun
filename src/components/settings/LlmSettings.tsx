"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { saveLlm, testLlm, listModels } from "@/app/settings/actions";
import { call } from "./call";

export default function LlmSettings({ provider, githubModel }: { provider: "anthropic" | "github"; githubModel: string }) {
  const router = useRouter();
  const [p, setP] = useState(provider);
  const [m, setM] = useState(githubModel);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [models, setModels] = useState<string[]>([]);
  const [busy, setBusy] = useState("");

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy("save");
    const r = await call(() => saveLlm(p, m));
    setBusy(""); setMsg(r.ok ? { ok: r.value.ok, text: r.value.message } : { ok: false, text: r.message }); router.refresh();
  }
  async function test() {
    setBusy("test"); setMsg(null);
    const c = await call(() => testLlm());
    setBusy("");
    if (!c.ok) { setMsg({ ok: false, text: c.message }); return; }
    const r = c.value;
    setMsg({ ok: r.ok, text: r.ok ? `${r.message} (${r.provider}, ${r.model}, ${r.latencyMs} ms, ${r.tokens} tokens)` : r.message });
  }
  async function showModels() {
    setBusy("models");
    const c = await call(() => listModels());
    setBusy("");
    if (!c.ok) { setMsg({ ok: false, text: c.message }); return; }
    setModels(c.value.models);
    if (!c.value.ok) setMsg({ ok: false, text: c.value.message });
  }

  return (
    <form onSubmit={save} className="space-y-4">
      <fieldset className="space-y-2">
        <legend className="text-sm text-mut">Which AI answers questions and writes memos</legend>
        {([["anthropic", "Anthropic (production)"], ["github", "GitHub Models (free test mode)"]] as const).map(([v, l]) => (
          <label key={v} className="flex min-h-[44px] items-center gap-3 text-sm">
            <input type="radio" name="provider" checked={p === v} onChange={() => setP(v)} /> {l}
          </label>
        ))}
      </fieldset>
      {p === "github" && (
        <div className="space-y-2">
          <label className="block text-sm">Model ID
            <input value={m} onChange={(e) => setM(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-lg border bg-paper px-3" placeholder="openai/gpt-4.1-mini" />
          </label>
          <button type="button" onClick={showModels} disabled={!!busy} className="text-sm text-goldtext underline">{busy === "models" ? "Loading…" : "Show models available to my token"}</button>
          {models.length > 0 && (
            <p className="text-xs text-mut">{models.map((id) => (
              <button key={id} type="button" onClick={() => setM(id)} className="mr-2 underline">{id}</button>
            ))}</p>
          )}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <button disabled={!!busy} className="min-h-[44px] rounded-lg bg-brand px-5 text-sm font-medium text-white disabled:opacity-50">Save</button>
        <button type="button" onClick={test} disabled={!!busy} className="min-h-[44px] rounded-lg border px-5 text-sm disabled:opacity-50">{busy === "test" ? "Testing…" : "Test connection"}</button>
      </div>
      {msg && <p role="status" className={`text-sm ${msg.ok ? "text-goldtext" : "text-red-700"}`}>{msg.text}</p>}
    </form>
  );
}
