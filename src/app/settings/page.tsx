import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import { credentialStatus } from "@/lib/settings";
import { currentLlm } from "@/lib/llm";
import { CONNECTORS } from "@/lib/ingest/connectors";
import { recentRuns } from "@/lib/ingest/pipeline";
import KeyForm from "@/components/settings/KeyForm";
import LlmSettings from "@/components/settings/LlmSettings";
import IngestPanel from "@/components/settings/IngestPanel";

export const metadata: Metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  await requireAdmin();
  const [creds, llm, runs] = await Promise.all([credentialStatus(), currentLlm(), recentRuns()]);
  const canSave = !!process.env.CREDENTIALS_ENCRYPTION_KEY;
  const keySet = (p?: string) => !!creds.find((c) => c.provider === p && c.source);
  const connectors = Object.values(CONNECTORS).map((c) => ({ id: c.id, name: c.name, description: c.description, needsKey: !!c.provider, keySet: keySet(c.provider) }));

  return (
    <div className="mx-auto max-w-3xl space-y-12">
      <div>
        <h1 className="text-4xl">Settings</h1>
        <p className="mt-2 text-mut">Administrators only. Keys are encrypted before they are stored and are never shown again.</p>
      </div>

      {!canSave && (
        <p role="alert" className="border border-accent bg-acs p-3 text-sm">
          Keys cannot be saved yet. Add <code>CREDENTIALS_ENCRYPTION_KEY</code> to the server environment and restart. Generate one with:{" "}
          <code className="break-all">node -e &quot;console.log(require(&apos;crypto&apos;).randomBytes(32).toString(&apos;base64&apos;))&quot;</code>
        </p>
      )}

      <section className="space-y-2">
        <h2 className="text-2xl">API keys</h2>
        <div className="rounded-xl border bg-surface px-5">
          {creds.map((c) => <KeyForm key={c.provider} {...c} canSave={canSave} />)}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl">AI provider</h2>
        <p className="text-sm text-mut">Currently using <strong>{llm.provider === "github" ? "GitHub Models" : "Anthropic"}</strong> ({llm.model}). GitHub Models is for testing only: it is rate limited, and prompts go to GitHub and its model providers, so do not use real client documents with it.</p>
        <div className="rounded-xl border bg-surface p-5">
          <LlmSettings provider={llm.provider} githubModel={llm.provider === "github" ? llm.model : "openai/gpt-4.1-mini"} />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl">Test ingestion</h2>
        <p className="text-sm text-mut">Runs the full pipeline (fetch, clean, de-duplicate, store, index) on free public test data. Records are marked as test data, use the court code TEST, and can be deleted in one click.</p>
        <div className="rounded-xl border bg-surface p-5"><IngestPanel connectors={connectors} /></div>
        <div className="overflow-x-auto rounded-xl border bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="border-b text-xs uppercase tracking-wide text-mut">
              <tr><th className="p-3">When</th><th className="p-3">Source</th><th className="p-3">Result</th><th className="p-3">Fetched</th><th className="p-3">Added</th><th className="p-3">Dup.</th><th className="p-3">Rej.</th></tr>
            </thead>
            <tbody>
              {runs.map((r: any) => (
                <tr key={r.id} className="border-b last:border-0">
                  <td className="p-3">{new Date(r.started_at).toLocaleString("en-GB", { timeZone: "Africa/Lagos" })}</td>
                  <td className="p-3">{r.connector}</td><td className="p-3">{r.status}</td>
                  <td className="p-3">{r.fetched}</td><td className="p-3">{r.added}</td><td className="p-3">{r.duplicates}</td><td className="p-3">{r.invalid}</td>
                </tr>
              ))}
              {runs.length === 0 && <tr><td colSpan={7} className="p-4 text-mut">No runs yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
