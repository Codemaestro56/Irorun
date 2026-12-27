import Link from "next/link";

type Source = { n: number; id: string };

function inline(line: string, sources: Source[], key: string) {
  return line.split(/(\[\d+\])/g).map((part, i) => {
    const m = part.match(/^\[(\d+)\]$/);
    const s = m && sources.find((x) => x.n === Number(m[1]));
    return s ? <Link key={key + i} href={`/judgments/${s.id}`} className="text-goldtext underline">{part}</Link> : part;
  });
}

// Renders model text safely: headings, bullets and [n] links, with no raw HTML.
export default function AiText({ text, sources }: { text: string; sources: Source[] }) {
  return (
    <div className="space-y-2 text-sm leading-relaxed">
      {text.split("\n").filter((l) => l.trim()).map((l, i) =>
        l.startsWith("## ") ? <h3 key={i} className="pt-3 text-xl">{l.slice(3)}</h3>
        : l.startsWith("- ") ? <p key={i} className="pl-4">• {inline(l.slice(2), sources, `b${i}`)}</p>
        : <p key={i}>{inline(l, sources, `p${i}`)}</p>
      )}
    </div>
  );
}
