import Link from "next/link";

// Irorun wordmark with a small balanced-scales mark. Links home from every page.
export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" aria-label="Irorun home" className={`inline-flex items-center gap-2.5 ${light ? "text-white" : "text-brand"}`}>
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <circle cx="14" cy="14" r="13" stroke="currentColor" strokeWidth="1.3" />
        <path d="M14 6.5v14.5M10.5 21h7" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M8 10h12" stroke="#a8873f" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M8 10l-2.3 4.6h4.6L8 10zM20 10l-2.3 4.6h4.6L20 10z" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round" />
      </svg>
      <span className="font-serif text-[28px] font-semibold leading-none tracking-wide">Irorun</span>
    </Link>
  );
}
