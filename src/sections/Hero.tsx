import { useEffect, useRef } from 'react';
import BrandMark from '../components/BrandMark';
import { startParticles } from '../hero/particles';
import { EMAIL } from '../data';

export default function Hero() {
  const bgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = bgRef.current;
    if (!el) return;
    let stop: (() => void) | null = null;
    let cancelled = false;
    const mobile = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 760;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    startParticles(el, { mobile, reduced })
      .then((s) => {
        if (cancelled) s();
        else stop = s;
      })
      .catch(() => {
        /* no WebGL2: the page reads fine on plain black */
      });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);

  return (
    <section id="top" className="relative h-[100svh] min-h-[600px] overflow-hidden bg-black">
      <div ref={bgRef} className="absolute inset-0 z-0" />

      <div className="pointer-events-none absolute inset-0 z-[1]">
        <header className="flex items-center justify-between px-5 pt-5 sm:px-10 sm:pt-8">
          <a href="#top" className="pointer-events-auto flex items-center gap-3 text-white">
            <BrandMark size={34} />
            <span className="ui-mono text-[14px]">Daksh Jain</span>
          </a>
          <nav className="ui-mono pointer-events-auto hidden items-center gap-7 text-[12px] text-muted sm:flex">
            <a href="#log" className="transition-colors duration-300 hover:text-white">Work</a>
            <a href="#projects" className="transition-colors duration-300 hover:text-white">Projects</a>
            <a href="#contact" className="transition-colors duration-300 hover:text-white">Contact</a>
          </nav>
        </header>

        <div className="absolute inset-x-5 bottom-10 pb-[env(safe-area-inset-bottom)] sm:inset-x-10 sm:bottom-14 md:right-auto md:top-1/2 md:bottom-auto md:w-[min(640px,50vw)] md:-translate-y-1/2">
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-[#0d0d0d] px-3 py-[5px] font-mono text-[10.5px] uppercase tracking-[0.06em] text-[#bdbdbd]">
            <span className="h-[5px] w-[5px] rounded-full bg-accent" aria-hidden="true" />
            Now at Multibagg AI
          </p>
          <h1 className="mt-6 text-[clamp(2.35rem,4.3vw,4.1rem)] font-light leading-[1.02] tracking-[-0.045em] text-white">
            I build <span className="font-serif text-[1.08em] italic tracking-[-0.01em]">AI automation</span>
            <br />
            <span className="text-[#8c8c8c]">for early-stage startups.</span>
          </h1>
          <div className="pointer-events-auto mt-9 flex flex-wrap gap-3">
            <a href="#projects" className="btn-solid">
              See my work
            </a>
            <a href={`mailto:${EMAIL}`} className="btn-line bg-black/60">
              Email me
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
