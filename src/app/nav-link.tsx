"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const path = usePathname();
  const on = path.startsWith(href);
  return (
    <Link href={href} className={`rounded-full px-3.5 py-2 transition sm:px-4 ${on ? "bg-white/85 text-brand shadow-sm" : "text-mut hover:bg-white/50 hover:text-ink"}`}>
      {children}
    </Link>
  );
}
