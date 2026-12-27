import Link from "next/link";
import { login } from "@/app/auth/actions";

export default function Page({ searchParams }: { searchParams: { error?: string } }) {
  return (
    <div className="mx-auto my-16 w-[calc(100%-2rem)] max-w-sm space-y-4 rounded-xl border bg-surface p-6">
      <h1 className="text-2xl font-semibold">Sign in</h1>
      {searchParams.error && <p role="alert" className="rounded bg-red-50 p-2 text-sm text-red-700">{searchParams.error}</p>}
      <form action={login} className="space-y-3">
        <label className="block text-sm">Email<input name="email" type="email" required autoComplete="email" className="mt-1 w-full rounded-lg border px-3 py-2" /></label>
        <label className="block text-sm">Password<input name="password" type="password" required minLength={1} autoComplete="current-password" className="mt-1 w-full rounded-lg border px-3 py-2" /></label>
        <button className="w-full rounded-lg bg-brand py-2 text-white">Sign in</button>
      </form>
      <p className="text-sm text-gray-600">No account? <Link href="/signup" className="text-brand underline">Create one</Link></p>
    </div>
  );
}
