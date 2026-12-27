// Wraps a server action so the page shows a clear message instead of crashing
// when the server sends nothing back (for example after a lost session) or throws.
export async function call<T>(fn: () => Promise<T | undefined | null>): Promise<{ ok: true; value: T } | { ok: false; message: string }> {
  try {
    const v = await fn();
    if (v === undefined || v === null) {
      return { ok: false, message: "The server sent no response. Your session may have expired: reload the page and sign in again. If it keeps happening, look for an error in the terminal running npm run dev." };
    }
    return { ok: true, value: v };
  } catch (e: any) {
    return { ok: false, message: `The request failed: ${e?.message ?? "unknown error"}. Check the terminal running npm run dev for details.` };
  }
}
