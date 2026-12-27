import "./globals.css";
import Link from "next/link";
import type { Metadata } from "next";
import { Inter, Cormorant_Garamond } from "next/font/google";
import { headers } from "next/headers";
import { logout } from "@/app/auth/actions";
import Logo from "@/components/Logo";
import { isAdminId } from "@/lib/admin";
import NavLink from "./nav-link";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-serif" });

export const metadata: Metadata = {
  title: { default: "Irorun – Legal research, with ease", template: "%s · Irorun" },
  description: "Irorun helps Nigerian lawyers, students and researchers find, read and cite the right authority with ease.",
};

function Footer() {
  return (
    <footer className="px-3 pb-3 pt-6 sm:px-4">
      <div className="glass mx-auto grid max-w-7xl gap-8 rounded-3xl px-6 py-10 md:grid-cols-[1.4fr_1fr] md:px-10">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-sm text-sm text-mut">Legal research, with ease. Built for Nigerian lawyers, students and researchers.</p>
        </div>
        <nav className="flex flex-wrap gap-x-8 gap-y-2 text-sm md:justify-end">
          <Link href="/" className="text-mut hover:text-ink">Home</Link>
          <Link href="/about" className="text-mut hover:text-ink">About</Link>
          <Link href="/login" className="text-mut hover:text-ink">Sign in</Link>
          <Link href="/signup" className="text-mut hover:text-ink">Create account</Link>
        </nav>
        <p className="border-t pt-6 text-xs text-mut md:col-span-2">
          © 2026 Irorun. Irorun is a research tool. It does not provide legal advice.
        </p>
      </div>
    </footer>
  );
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // The middleware has already verified the session and passes the email along.
  const email = headers().get("x-user-email");
  const admin = isAdminId(headers().get("x-user-id"));
  const user = email ? { email } : null;
  return (
    <html lang="en" className={`${inter.variable} ${serif.variable}`}>
      <body className="flex min-h-screen flex-col overflow-x-clip font-sans">
        {user ? (
          <header className="sticky top-3 z-30 px-3 sm:px-4">
            <div className="glass mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl px-4 py-2.5">
              <Logo />
              <nav className="order-last flex w-full gap-1 overflow-x-auto text-sm no-scrollbar md:order-none md:w-auto">
                <NavLink href="/dashboard">Dashboard</NavLink>
                <NavLink href="/search">Search</NavLink>
                <NavLink href="/library">Library</NavLink>
                <NavLink href="/assistant">Assistant</NavLink>
                {admin && <NavLink href="/settings">Settings</NavLink>}
              </nav>
              <form action="/search" className="hidden max-w-xs flex-1 lg:ml-auto lg:flex">
                <input name="q" aria-label="Search" placeholder="Search cases and files" className="min-h-[44px] w-full rounded-full border bg-paper px-4 text-sm" />
              </form>
              <form action={logout} className="ml-auto flex items-center gap-3 lg:ml-0">
                <span className="hidden max-w-[180px] truncate text-sm text-mut xl:inline">{user.email}</span>
                <button className="min-h-[44px] rounded-full border bg-white/50 px-5 text-sm transition hover:bg-white/80">Sign out</button>
              </form>
            </div>
          </header>
        ) : (
          <header className="sticky top-3 z-30 px-3 sm:px-4">
            <div className="glass mx-auto flex max-w-7xl items-center gap-2 rounded-2xl px-4 py-2.5">
              <Logo />
              <nav className="ml-auto flex items-center gap-1 text-sm sm:gap-2">
                <Link href="/about" className="hidden min-h-[44px] items-center rounded-full px-4 text-mut transition hover:bg-white/50 hover:text-ink sm:inline-flex">About</Link>
                <Link href="/login" className="inline-flex min-h-[44px] items-center rounded-full px-3 text-mut transition hover:bg-white/50 hover:text-ink sm:px-4">Sign in</Link>
                <Link href="/signup" className="btn-primary inline-flex min-h-[44px] items-center rounded-full px-4 text-sm font-medium sm:px-6">Create account</Link>
              </nav>
            </div>
          </header>
        )}
        <div className="flex-1">{user ? <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">{children}</main> : children}</div>
        <Footer />
      </body>
    </html>
  );
}
