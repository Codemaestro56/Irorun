"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { saveKey, removeKey } from "@/app/settings/actions";
import { call } from "./call";

type Props = { provider: string; label: string; hint: string; source: "database" | "environment" | null; last4: string | null; updatedAt: string | null; canSave: boolean };

export default function KeyForm({ provider, label, hint, source, last4, updatedAt, canSave }: Props) {
  const router = useRouter();
  const [secret, setSecret] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !secret) return;
    setBusy(true);
    const r = await call(() => saveKey(provider, secret));
    setBusy(false);
    if (!r.ok) { setMsg({ ok: false, text: r.message }); return; }
    setMsg({ ok: r.value.ok, text: r.value.message });
    if (r.value.ok) { setSecret(""); router.refresh(); }
  }
  async function remove() {
    if (!window.confirm(`Remove the saved ${label}?`)) return;
    const r = await call(() => removeKey(provider));
    setMsg(r.ok ? { ok: r.value.ok, text: r.value.message } : { ok: false, text: r.message });
    router.refresh();
  }

  return (
    <div className="space-y-2 border-b py-5 last:border-0">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-xl">{label}</h3>
        <span className={`text-xs ${source ? "text-goldtext" : "text-mut"}`}>
          {source === "database" ? `Saved, ends in ${last4}` : source === "environment" ? `From server environment, ends in ${last4}` : "Not set"}
          {updatedAt && source === "database" ? ` · ${new Date(updatedAt).toLocaleDateString("en-GB")}` : ""}
        </span>
      </div>
      <p className="text-sm text-mut">{hint}</p>
      <form onSubmit={save} className="flex flex-wrap gap-2">
        <input type="password" autoComplete="off" spellCheck={false} value={secret} onChange={(e) => setSecret(e.target.value)} disabled={!canSave}
          placeholder={source ? "Paste a new key to replace it" : "Paste the key"} aria-label={`${label} key`}
          className="min-h-[44px] min-w-[220px] flex-1 rounded-lg border bg-paper px-3 text-sm disabled:opacity-50" />
        <button disabled={busy || !secret || !canSave} className="min-h-[44px] rounded-lg bg-brand px-5 text-sm font-medium text-white disabled:opacity-50">Save</button>
        {source === "database" && <button type="button" onClick={remove} className="min-h-[44px] rounded-lg border px-4 text-sm">Remove</button>}
      </form>
      {msg && <p role="status" className={`text-sm ${msg.ok ? "text-goldtext" : "text-red-700"}`}>{msg.text}</p>}
    </div>
  );
}
