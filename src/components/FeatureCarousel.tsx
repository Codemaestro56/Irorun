"use client";
import { useCallback, useEffect, useRef, useState } from "react";

export interface Slide { n: string; title: string; text: string; art: string; photo: string; soon?: boolean }

// Native scroll-snap carousel: swipes on phones, buttons and dots everywhere, gentle autoplay that stops on touch, hover, focus or reduced motion.
export default function FeatureCarousel({ slides, label }: { slides: Slide[]; label: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [pages, setPages] = useState(slides.length);
  const activeRef = useRef(0);
  const pauseUntil = useRef(0);
  const hovering = useRef(false);

  const stepSize = () => {
    const t = track.current;
    const c = t?.firstElementChild as HTMLElement | null;
    if (!t || !c) return 0;
    return c.getBoundingClientRect().width + (parseFloat(getComputedStyle(t).columnGap) || 0);
  };
  const measure = useCallback(() => {
    const t = track.current, s = stepSize();
    if (t && s) setPages(Math.max(1, Math.round((t.scrollWidth - t.clientWidth) / s) + 1));
  }, []);
  const goTo = useCallback((i: number) => {
    track.current?.scrollTo({ left: i * stepSize(), behavior: "smooth" });
  }, []);
  const onScroll = () => {
    const t = track.current, s = stepSize();
    if (!t || !s) return;
    const i = Math.round(t.scrollLeft / s);
    activeRef.current = i; setActive(i);
  };
  const touch = () => { pauseUntil.current = Date.now() + 10_000; };
  const move = (dir: number) => { touch(); goTo((activeRef.current + dir + pages) % pages); };

  useEffect(() => {
    measure();
    const t = track.current;
    if (!t) return;
    const ro = new ResizeObserver(measure);
    ro.observe(t);
    return () => ro.disconnect();
  }, [measure]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const id = window.setInterval(() => {
      if (reduce.matches || hovering.current || document.hidden || Date.now() < pauseUntil.current) return;
      goTo(activeRef.current >= pages - 1 ? 0 : activeRef.current + 1);
    }, 5000);
    return () => window.clearInterval(id);
  }, [goTo, pages]);

  const btn = "glass grid h-11 w-11 place-items-center rounded-full text-brand transition hover:scale-105 active:scale-95";
  return (
    <div role="region" aria-roledescription="carousel" aria-label={label}
      onMouseEnter={() => { hovering.current = true; }} onMouseLeave={() => { hovering.current = false; }}
      onFocus={() => { hovering.current = true; }} onBlur={() => { hovering.current = false; }}>
      <div ref={track} tabIndex={0} onScroll={onScroll} onPointerDown={touch} onWheel={touch}
        onKeyDown={(e) => { if (e.key === "ArrowRight") { e.preventDefault(); move(1); } if (e.key === "ArrowLeft") { e.preventDefault(); move(-1); } }}
        className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-5 pb-6 pt-2 outline-none scroll-px-5 focus-visible:ring-2 focus-visible:ring-brand md:mx-0 md:px-1 md:scroll-px-1">
        {slides.map((s, i) => (
          <article key={s.n} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`}
            className="group relative isolate flex min-h-[26rem] shrink-0 basis-[86%] snap-start overflow-hidden rounded-3xl text-white shadow-[0_26px_50px_-26px_rgba(7,23,51,0.7)] sm:basis-[calc((100%_-_1.25rem)/2)] sm:min-h-[27rem] lg:basis-[calc((100%_-_2.5rem)/3)]">
            {/* Photo (if you add one) sits over the built-in artwork; the dark gradient keeps the text readable */}
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105"
              style={{ backgroundImage: `linear-gradient(to top, rgba(7,23,51,.9) 8%, rgba(7,23,51,.3) 60%, rgba(7,23,51,0) 100%), url(${s.photo}), url(${s.art})` }} />
            <div className="mt-auto w-full p-4 sm:p-5">
              <div className="glass-dark rounded-2xl p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-serif text-2xl font-bold text-accent">{s.n}</p>
                  {s.soon && <span className="rounded-full border border-white/30 bg-white/10 px-2.5 py-0.5 text-[10px] uppercase tracking-wider">In development</span>}
                </div>
                <h3 className="mt-2 text-2xl leading-snug">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/85">{s.text}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-center gap-4">
        <button type="button" onClick={() => move(-1)} aria-label="Previous slide" className={btn}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <div className="flex items-center">
          {Array.from({ length: pages }).map((_, i) => (
            <button key={i} type="button" onClick={() => { touch(); goTo(i); }} aria-label={`Go to slide ${i + 1}`} aria-current={i === active}
              className="grid h-11 w-6 place-items-center">
              <span className={`block h-2.5 rounded-full transition-all duration-300 ${i === active ? "btn-primary w-7" : "w-2.5 bg-brand/25"}`} />
            </button>
          ))}
        </div>
        <button type="button" onClick={() => move(1)} aria-label="Next slide" className={btn}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>
    </div>
  );
}
