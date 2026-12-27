import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "About" };

const principles = [
  { n: "01", t: "Authority before convenience", d: "Speed means little if the source is wrong. Every record shows its court, its citation and where it came from." },
  { n: "02", t: "Clarity over clutter", d: "A calm, uncrowded page helps you think. We remove steps and noise, not substance." },
  { n: "03", t: "Respect for your work", d: "Your searches and folders belong to you. We collect only what we need to make Irorun work." },
  { n: "04", t: "Honesty about limits", d: "Our assistant says when it cannot find an answer, and Irorun never presents research as legal advice." },
];

const audiences = [
  ["Lawyers and chambers", "Prepare faster, with the authority and the citation in front of you."],
  ["Students and academics", "Learn how courts reason, and keep your reading organised by course or topic."],
  ["Researchers and in-house counsel", "Trace an issue across courts and years without losing your place."],
];

const Eyebrow = ({ children }: { children: React.ReactNode }) => (
  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-goldtext">{children}</p>
);

export default function About() {
  return (
    <div className="space-y-20 pb-10 sm:space-y-28">
      <section className="px-3 pt-3 sm:px-4">
        <div className="relative isolate mx-auto max-w-7xl overflow-hidden rounded-[1.75rem] text-white sm:rounded-[2.25rem]">
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-cover bg-center"
            style={{ backgroundImage: "linear-gradient(100deg, rgba(7,23,51,.9) 0%, rgba(7,23,51,.55) 70%, rgba(7,23,51,.3) 100%), url(/images/about.jpg), url(/images/about.svg)" }} />
          <div className="px-5 py-16 sm:px-10 md:py-24 lg:px-16 lg:py-28">
            <p className="glass-dark inline-block animate-fade-up rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-accent">About Irorun</p>
            <h1 className="mt-6 max-w-4xl animate-fade-up text-5xl leading-[1.02] [animation-delay:120ms] sm:text-6xl lg:text-7xl">Ease, in a profession that rarely has it.</h1>
            <p className="mt-6 max-w-2xl animate-fade-up text-base leading-relaxed text-white/85 [animation-delay:240ms] sm:text-lg">
              Irorun makes Nigerian legal research clear, calm and dependable, so that your time goes to the argument and not the hunt.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_1.3fr] lg:gap-14">
        <div className="glass rounded-[2rem] p-8 text-center sm:p-12 lg:text-left">
          <Eyebrow>The name</Eyebrow>
          <p className="text-gradient mt-4 font-serif text-6xl font-bold leading-none sm:text-7xl lg:text-8xl">Irorun</p>
          <p className="mt-4 text-sm uppercase tracking-[0.2em] text-mut">Ease · Comfort · Convenience</p>
        </div>
        <div className="space-y-5 text-base leading-relaxed text-mut sm:text-lg">
          <p>In Yoruba, <em>irọrun</em> speaks of ease: the relief that comes when something difficult has been made manageable.</p>
          <p>
            We chose the name deliberately. Legal work will always demand rigour, and it should. Our task is to remove the friction
            around that rigour, never the care within it.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="glass grid gap-8 rounded-[2rem] p-8 sm:p-12 lg:grid-cols-[1fr_1.3fr] lg:gap-14">
          <div>
            <Eyebrow>Why we exist</Eyebrow>
            <h2 className="mt-4 text-4xl sm:text-5xl">The right authority, found without the struggle.</h2>
          </div>
          <div className="space-y-5 text-base leading-relaxed text-mut sm:text-lg">
            <p>
              Nigerian law is rich, and its authorities are spread across courts, decades and publications. Finding the right one can
              take longer than reading it.
            </p>
            <p>
              Irorun brings search, reading and organisation into one calm place. You find the judgment, read it with its source in
              view, and keep it where you can return to it.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <Eyebrow>What we stand for</Eyebrow>
        <h2 className="mt-4 max-w-2xl text-4xl sm:text-5xl">Four principles behind every decision.</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {principles.map((p) => (
            <div key={p.n} className="glass rounded-3xl p-7 transition duration-300 hover:-translate-y-1">
              <p className="text-gradient font-serif text-3xl font-bold">{p.n}</p>
              <h3 className="mt-3 text-2xl">{p.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mut">{p.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <Eyebrow>Who it is for</Eyebrow>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {audiences.map(([t, d]) => (
            <div key={t} className="glass rounded-3xl p-7">
              <div className="mb-5 h-1 w-12 rounded-full bg-accent" />
              <h3 className="text-2xl">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mut">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_1.3fr] lg:gap-14">
        <div>
          <Eyebrow>Sources and AI</Eyebrow>
          <h2 className="mt-4 text-4xl sm:text-5xl">Trust is built in the details.</h2>
        </div>
        <div className="space-y-5 text-base leading-relaxed text-mut sm:text-lg">
          <p>We aim to include only material we have the right to use, and every judgment shows where it came from.</p>
          <p>
            Our assistant answers from the library, shows its sources and admits what it cannot find. Irorun is a research tool.
            It supports your judgment and does not replace it, and it does not give legal advice.
          </p>
        </div>
      </section>

      <section className="px-3 sm:px-4">
        <div className="relative isolate mx-auto max-w-7xl overflow-hidden rounded-[1.75rem] sm:rounded-[2.25rem]">
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-cover bg-center"
            style={{ backgroundImage: "linear-gradient(rgba(7,23,51,.55), rgba(7,23,51,.55)), url(/images/cta.jpg), url(/images/cta.svg)" }} />
          <div className="px-4 py-14 text-center text-white sm:px-8 sm:py-20">
            <div className="glass-dark mx-auto max-w-xl rounded-3xl px-6 py-10 sm:px-10 sm:py-12">
              <h2 className="text-4xl sm:text-5xl">Research, with ease.</h2>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link href="/signup" className="btn-primary inline-flex min-h-[48px] items-center rounded-full px-8 font-medium">Create an account</Link>
                <Link href="/" className="inline-flex min-h-[48px] items-center rounded-full border border-white/40 px-8 font-medium transition hover:bg-white/15">Back to home</Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
