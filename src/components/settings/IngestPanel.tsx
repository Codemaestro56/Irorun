"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { runIngestAction, purgeTestAction } from "@/app/settings/actions";
import { call } from "./call";

type C = { id: string; name: string; description: string; needsKey: boolean; keySet: boolean };
type Summary = { connector: string; status: string; fetched: number; added: number; duplicates: number; invalid: number; errors: string[]; indexed: boolean };

export default function IngestPanel({ connectors }: { connectors: C[] }) {
  const router = useRouter();
  const [id, setId] = useState(connectors[0]?.id ?? "");
  const [limit, setLimit] = useState(10);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<Summary | null>(null);
  const [err, setErr] = useState("");
  const [note, setNote] = useState("");
  const c = connectors.find((x) => x.id === id);

  async function run(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr(""); setRes(null); setNote("");
    const r = await call(() => runIngestAction(id, limit || 10, query));
    setBusy(false);
    if (!r.ok) setErr(r.message);
    else if ("error" in r.value) setErr(r.value.error);
    else setRes(r.value);
    router.refresh();
  }
  async function purge() {
    if (!window.confirm("Delete every test record from the library and the search index?")) return;
    const r = await call(() => purgeTestAction());
    setNote(r.ok ? r.value.message : r.message); setRes(null); router.refresh();
  }

  return (
    <div className="space-y-4">
      <form onSubmit={run} className="space-y-3">
        <div className="flex flex-wrap gap-3">
          <label className="block min-w-[240px] flex-1 text-sm">Test source
            <select value={id} onChange={(e) => setId(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-lg border bg-paper px-3">
              {connectors.map((x) => <option key={x.id} value={x.id}>{x.name}{x.needsKey && !x.keySet ? " (token missing)" : ""}</option>)}
            </select>
          </label>
          <label className="block w-28 text-sm">How many
            <input type="number" min={1} max={50} value={limit} onChange={(e) => setLimit(Number(e.target.value))} className="mt-1 min-h-[44px] w-full rounded-lg border bg-paper px-3" />
          </label>
          {id === "courtlistener" && (
            <label className="block min-w-[180px] flex-1 text-sm">Search term
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="contract" className="mt-1 min-h-[44px] w-full rounded-lg border bg-paper px-3" />
            </label>
          )}
        </div>
        {c && <p className="text-sm text-mut">{c.description}</p>}
        <div className="flex flex-wrap gap-2">
          <button disabled={busy} className="min-h-[44px] rounded-lg bg-brand px-5 text-sm font-medium text-white disabled:opacity-50">{busy ? "Running…" : "Run test ingestion"}</button>
          <button type="button" onClick={purge} className="min-h-[44px] rounded-lg border px-5 text-sm text-red-700">Delete all test data</button>
        </div>
      </form>
      {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
      {note && <p role="status" className="text-sm text-goldtext">{note}</p>}
      {res && (
        <div role="status" className="space-y-2 border bg-paper p-4 text-sm">
          <p className="font-medium">Run {res.status === "ok" ? "succeeded" : res.status === "partial" ? "finished with problems" : "failed"}</p>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-5">
            {([["Fetched", res.fetched], ["Added", res.added], ["Duplicates", res.duplicates], ["Rejected", res.invalid], ["Indexed", res.indexed ? "yes" : "no"]] as const).map(([k, v]) => (
              <div key={k}><dt className="text-xs text-mut">{k}</dt><dd className="font-serif text-xl">{v}</dd></div>
            ))}
          </dl>
          {res.errors.length > 0 && <ul className="list-disc pl-5 text-xs text-mut">{res.errors.map((m, i) => <li key={i}>{m}</li>)}</ul>}
        </div>
      )}
    </div>
  );
}
