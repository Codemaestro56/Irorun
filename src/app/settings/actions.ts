"use server";
import { revalidatePath } from "next/cache";
import { assertAdmin } from "@/lib/admin";
import { isProvider, setCredential, deleteCredential, setSetting } from "@/lib/settings";
import { listGithubModels, testLlmConnection } from "@/lib/llm";
import { CONNECTORS } from "@/lib/ingest/connectors";
import { purgeTestData, runIngest, type IngestSummary } from "@/lib/ingest/pipeline";

type Result = { ok: boolean; message: string };

export async function saveKey(provider: string, secret: string): Promise<Result> {
  const admin = await assertAdmin();
  if (!isProvider(provider)) return { ok: false, message: "Unknown service." };
  const s = secret.trim();
  if (s.length < 8 || s.length > 600 || /\s/.test(s)) return { ok: false, message: "That does not look like a valid key." };
  try { await setCredential(provider, s, admin.id); }
  catch (e: any) { return { ok: false, message: String(e?.message).includes("CREDENTIALS_ENCRYPTION_KEY") ? "Set CREDENTIALS_ENCRYPTION_KEY on the server first." : "Could not save the key." }; }
  revalidatePath("/settings");
  return { ok: true, message: "Saved. The key is encrypted and cannot be shown again." };
}

export async function removeKey(provider: string): Promise<Result> {
  await assertAdmin();
  if (!isProvider(provider)) return { ok: false, message: "Unknown service." };
  await deleteCredential(provider);
  revalidatePath("/settings");
  return { ok: true, message: "Removed." };
}

export async function saveLlm(provider: string, githubModel: string): Promise<Result> {
  await assertAdmin();
  if (provider !== "anthropic" && provider !== "github") return { ok: false, message: "Unknown provider." };
  const model = githubModel.trim();
  if (provider === "github" && !/^[A-Za-z0-9._\-/]{3,80}$/.test(model)) return { ok: false, message: "Enter a model ID such as openai/gpt-4.1-mini." };
  await setSetting("llm_provider", provider);
  if (provider === "github") await setSetting("github_model", model);
  revalidatePath("/settings");
  return { ok: true, message: provider === "github" ? "Using GitHub Models (test mode)." : "Using Anthropic." };
}

export async function testLlm() {
  await assertAdmin();
  return testLlmConnection();
}

export async function listModels(): Promise<{ ok: boolean; message: string; models: string[] }> {
  await assertAdmin();
  try { return { ok: true, message: "", models: await listGithubModels() }; }
  catch (e: any) { return { ok: false, message: e?.userMessage ?? "Could not load the list.", models: [] }; }
}

export async function runIngestAction(connector: string, limit: number, query: string): Promise<IngestSummary | { error: string }> {
  const admin = await assertAdmin();
  if (!CONNECTORS[connector]) return { error: "Unknown connector." };
  try {
    const summary = await runIngest(connector, { limit: Number(limit), query: String(query ?? "").slice(0, 100), runBy: admin.email ?? admin.id });
    revalidatePath("/settings");
    return summary;
  } catch (e: any) {
    console.error("ingest failed", e);
    return { error: `The run crashed: ${e?.message ?? "unknown error"}` };
  }
}

export async function purgeTestAction(): Promise<Result> {
  await assertAdmin();
  const { deleted } = await purgeTestData();
  revalidatePath("/settings");
  return { ok: true, message: `Deleted ${deleted} test record${deleted === 1 ? "" : "s"}.` };
}
