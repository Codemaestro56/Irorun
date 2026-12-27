import { db as admin } from "./supabase-admin";
import { encrypt, decrypt } from "./crypto";

// Every key the app can hold. Add a line here to support a new service.
export const PROVIDERS = {
  anthropic: { label: "Anthropic (Claude), production AI", env: "ANTHROPIC_API_KEY", hint: "Used when the AI provider is set to Anthropic." },
  github_models: { label: "GitHub Models token, test AI", env: "GITHUB_MODELS_TOKEN", hint: "A fine-grained GitHub token with only the Models: Read-only permission." },
  courtlistener: { label: "CourtListener token, test data", env: "COURTLISTENER_TOKEN", hint: "A free token from courtlistener.com, used by the test ingestion." },
  nigerialii: { label: "NigeriaLII API key", env: "NIGERIALII_API_KEY", hint: "For when NigeriaLII grants access. Not used yet." },
} as const;
export type ProviderId = keyof typeof PROVIDERS;
export const isProvider = (p: string): p is ProviderId => Object.prototype.hasOwnProperty.call(PROVIDERS, p);

// The saved key wins; the environment variable is the fallback.
export async function getCredential(p: ProviderId): Promise<string | null> {
  try {
    const { data } = await admin().from("api_credentials").select("ciphertext").eq("provider", p).maybeSingle();
    if (data?.ciphertext) return decrypt(data.ciphertext, p);
  } catch {
    console.error(`Saved credential for ${p} could not be read; falling back to the environment`);
  }
  return process.env[PROVIDERS[p].env] || null;
}

export async function setCredential(p: ProviderId, secret: string, updatedBy: string) {
  const { error } = await admin().from("api_credentials").upsert(
    { provider: p, ciphertext: encrypt(secret, p), last4: secret.slice(-4), updated_by: updatedBy, updated_at: new Date().toISOString() },
    { onConflict: "provider" },
  );
  if (error) throw new Error("save failed");
}

export async function deleteCredential(p: ProviderId) {
  await admin().from("api_credentials").delete().eq("provider", p);
}

export interface CredentialStatus { provider: ProviderId; label: string; hint: string; source: "database" | "environment" | null; last4: string | null; updatedAt: string | null }

// Never returns the secret itself, only whether it exists and its last four characters.
export async function credentialStatus(): Promise<CredentialStatus[]> {
  const { data } = await admin().from("api_credentials").select("provider,last4,updated_at");
  const saved = new Map((data ?? []).map((r: any) => [r.provider as string, r]));
  return (Object.keys(PROVIDERS) as ProviderId[]).map((p) => {
    const row: any = saved.get(p);
    const envVal = process.env[PROVIDERS[p].env];
    return {
      provider: p, label: PROVIDERS[p].label, hint: PROVIDERS[p].hint,
      source: row ? "database" : envVal ? "environment" : null,
      last4: row ? row.last4 : envVal ? envVal.slice(-4) : null,
      updatedAt: row?.updated_at ?? null,
    };
  });
}

export async function getSetting(key: string): Promise<string | null> {
  try {
    const { data } = await admin().from("app_settings").select("value").eq("key", key).maybeSingle();
    return data?.value ?? null;
  } catch { return null; }
}
export async function setSetting(key: string, value: string) {
  await admin().from("app_settings").upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: "key" });
}
