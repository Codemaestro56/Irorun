import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  const pending: { name: string; value: string; options?: any }[] = [];
  const sb = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list: { name: string; value: string; options?: any }[]) => list.forEach(({ name, value, options }) => { req.cookies.set(name, value); pending.push({ name, value, options }); }),
    },
  });
  const { data: { user } } = await sb.auth.getUser(); // the one network check per request

  // Pass the verified email on to the layout so it does not have to ask Supabase again.
  const forward = new Headers(req.headers);
  forward.delete("x-user-email"); // never trust values sent by the browser
  forward.delete("x-user-id");
  if (user?.id) forward.set("x-user-id", user.id);
  if (user?.email) forward.set("x-user-email", user.email);
  const done = (res: NextResponse) => { pending.forEach(({ name, value, options }) => res.cookies.set(name, value, options)); return res; };

  const p = req.nextUrl.pathname;
  const authPage = p === "/login" || p === "/signup";
  const open = authPage || p === "/" || p === "/about" || p.startsWith("/auth/");
  if (!user && !open) {
    if (p.startsWith("/api/")) return done(NextResponse.json({ error: "Unauthorized" }, { status: 401 }));
    if (req.headers.get("next-action")) return done(new NextResponse("You are signed out. Sign in again.", { status: 401 }));
    const url = req.nextUrl.clone(); url.pathname = "/login"; url.search = "";
    return done(NextResponse.redirect(url));
  }
  if (user && authPage) {
    const url = req.nextUrl.clone(); url.pathname = "/dashboard"; url.search = "";
    return done(NextResponse.redirect(url));
  }
  return done(NextResponse.next({ request: { headers: forward } }));
}

// Static files (images, fonts) skip the sign-in check, so the public pages can load their artwork.
export const config = { matcher: ["/((?!_next/static|_next/image|images/|favicon.ico|.*\\.(?:svg|png|jpe?g|gif|webp|avif|ico|woff2?)$).*)"] };
