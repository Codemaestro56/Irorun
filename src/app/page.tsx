import Link from "next/link";
import FeatureCarousel, { type Slide } from "@/components/FeatureCarousel";

const slides: Slide[] = [
  { n: "01", title: "Search every level of court", text: "One search across Supreme Court, Court of Appeal and High Court judgments, filtered by court and year.", art: "/images/cards/courts.svg", photo: "/images/cards/courts.jpg" },
  { n: "02", title: "Find it the way you remember it", text: "Search by case name, citation, judge, year or subject. Half a name is often enough.", art: "/images/cards/find.svg", photo: "/images/cards/find.jpg" },
  { n: "03", title: "Read the full judgment", text: "A clean reading view with the headnote up front and related cases on the same subject beside it.", art: "/images/cards/read.svg", photo: "/images/cards/read.jpg" },
  { n: "04", title: "Ask, and see the sources", text: "An assistant that answers only from the library and shows you the judgments behind every answer.", art: "/images/cards/assistant.svg", photo: "/images/cards/assistant.jpg", soon: true },
  { n: "05", title: "Check before you cite", text: "Confirm that a citation is well formed and that the judgment is in the library before you rely on it.", art: "/images/cards/cite.svg", photo: "/images/cards/cite.jpg", soon: true },
  { n: "06", title: "Keep your research in order", text: "Bookmark what matters and file judgments into folders by matter, topic or course.", art: "/images/cards/folders.svg", photo: "/images/cards/folders.jpg" },
];

const steps = [
  { n: "1", t: "Search or ask", d: "Type what you remember, or the question in front of you." },
  { n: "2", t: "Read with the source in view", d: "Every result shows its court, citation and where it came from." },
  { n: "3", t: "Save and cite with confidence", d: "File it in a folder, check the citation, and return to it whenever you need." },
];

const Eyebrow = ({ children }: { children: React.ReactNode }) => (
  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-goldtext">{children}</p>
);

export default function Home() {
  return (
    <div className="space-y-20 pb-10 sm:space-y-28">
      {/* Hero */}
      <section className="px-3 pt-3 sm:px-4">
        <div className="relative isolate mx-auto max-w-7xl overflow-hidden rounded-[1.75rem] text-white sm:rounded-[2.25rem]">
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-cover bg-[70%_center] md:bg-center"
            style={{ backgroundImage: "linear-gradient(100deg, rgba(7,23,51,.92) 0%, rgba(7,23,51,.62) 55%, rgba(7,23,51,.25) 100%), url(/images/hero.jpg), url(/images/hero.svg)" }} />
          <div className="grid items-center gap-10 px-5 py-14 sm:px-10 md:grid-cols-[1.1fr_1fr] md:py-24 lg:px-16 lg:py-32">
            <div>
              <p className="glass-dark inline-block animate-fade-up rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-accent">Nigerian legal research</p>
              <h1 className="mt-6 animate-fade-up text-5xl leading-[1.02] [animation-delay:120ms] sm:text-6xl lg:text-7xl">Legal research, with ease.</h1>
              <p className="mt-6 max-w-xl animate-fade-up text-base leading-relaxed text-white/85 [animation-delay:240ms] sm:text-lg">
                Irorun is a Yoruba word for ease and comfort. It is the standard we hold ourselves to: helping Nigerian lawyers,
                students and researchers find the right authority, understand it, and cite it with confidence.
              </p>
              <div className="mt-9 flex animate-fade-up flex-wrap gap-3 [animation-delay:360ms]">
                <Link href="/signup" className="btn-primary inline-flex min-h-[48px] items-center rounded-full px-8 font-medium">Create an account</Link>
                <Link href="/about" className="glass-dark inline-flex min-h-[48px] items-center rounded-full px-8 font-medium transition hover:bg-white/20">About Irorun</Link>
              </div>
              <p className="mt-6 text-xs text-white/70">Research support for Nigerian law. Not legal advice.</p>
            </div>
            <div aria-hidden="true" className="glass-dark animate-float rounded-3xl p-6 sm:p-7">
              <p className="text-xs uppercase tracking-[0.2em] text-white/70">Search</p>
              <div className="mt-3 rounded-2xl border border-white/25 bg-white/10 px-4 py-4 text-white/80">Case name, citation, judge, year or subject</div>
              <div className="mt-4 flex flex-wrap gap-2 text-xs">
                {["Supreme Court", "Court of Appeal", "High Court"].map((c) => (
                  <span key={c} className="rounded-full border border-white/25 bg-white/10 px-3 py-1.5">{c}</span>
                ))}
              </div>
              <p className="mt-6 border-t border-white/20 pt-5 text-sm text-white/80">One search box. Every level of court. Each result shows where it came from.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Statement */}
      <section className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="glass rounded-[2rem] px-6 py-14 text-center sm:px-14 sm:py-20">
          <h2 className="text-4xl leading-tight sm:text-5xl md:text-6xl">The law is demanding. <span className="text-gradient">Finding it should not be.</span></h2>
          <div className="mx-auto my-8 h-1 w-16 rounded-full bg-accent" />
          <p className="mx-auto max-w-2xl text-base leading-relaxed text-mut sm:text-lg">
            Hours spent chasing scattered sources, uncertain citations and half-remembered case names are hours taken from the
            work that matters. Irorun is built to give them back.
          </p>
        </div>
      </section>

      {/* What Irorun does: sliding carousel */}
      <section className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="max-w-2xl">
          <Eyebrow>What Irorun does</Eyebrow>
          <h2 className="mt-4 text-4xl sm:text-5xl">Everything you need to research with calm.</h2>
          <p className="mt-4 text-mut">Our library is growing, and every record shows where it came from. Swipe or use the arrows.</p>
        </div>
        <div className="mt-8">
          <FeatureCarousel slides={slides} label="What Irorun does" />
        </div>
        <p className="mt-2 text-sm text-mut">Also on the way: the Laws of Nigeria and downloadable research reports.</p>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <Eyebrow>How it works</Eyebrow>
        <h2 className="mt-4 max-w-2xl text-4xl sm:text-5xl">From question to citation, without the detour.</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="glass rounded-3xl p-7 transition duration-300 hover:-translate-y-1">
              <span className="btn-primary grid h-12 w-12 place-items-center rounded-full font-serif text-2xl font-bold">{s.n}</span>
              <h3 className="mt-5 text-2xl">{s.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mut">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Responsible AI */}
      <section className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_1.2fr] lg:gap-14">
        <div>
          <Eyebrow>Responsible AI</Eyebrow>
          <h2 className="mt-4 text-4xl sm:text-5xl">An assistant that shows its work.</h2>
          <p className="mt-5 text-base leading-relaxed text-mut sm:text-lg">
            Irorun&rsquo;s assistant is designed to answer only from the judgments in the library, and to show you which ones.
            If the library does not hold the answer, it says so.
          </p>
        </div>
        <ul className="grid gap-4">
          {[
            ["Sourced answers", "Every answer points to the judgments behind it."],
            ["Honest about gaps", "No invented cases. No confident guesses."],
            ["Your judgment stays final", "It supports your research. It is not legal advice."],
          ].map(([t, d]) => (
            <li key={t} className="glass rounded-2xl p-5 sm:p-6">
              <span className="font-serif text-xl font-bold">{t}</span>
              <span className="mt-1 block text-sm text-mut">{d}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Closing call to action */}
      <section className="px-3 sm:px-4">
        <div className="relative isolate mx-auto max-w-7xl overflow-hidden rounded-[1.75rem] sm:rounded-[2.25rem]">
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-cover bg-center"
            style={{ backgroundImage: "linear-gradient(rgba(7,23,51,.55), rgba(7,23,51,.55)), url(/images/cta.jpg), url(/images/cta.svg)" }} />
          <div className="px-4 py-14 text-center text-white sm:px-8 sm:py-24">
            <div className="glass-dark mx-auto max-w-2xl rounded-3xl px-6 py-10 sm:px-12 sm:py-14">
              <h2 className="text-4xl sm:text-5xl">Bring ease to your research.</h2>
              <p className="mt-4 text-white/85 sm:text-lg">Create your account and begin with a single search.</p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link href="/signup" className="btn-primary inline-flex min-h-[48px] items-center rounded-full px-8 font-medium">Create an account</Link>
                <Link href="/login" className="inline-flex min-h-[48px] items-center rounded-full border border-white/40 px-8 font-medium transition hover:bg-white/15">Sign in</Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
