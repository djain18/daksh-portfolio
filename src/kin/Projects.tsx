import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Building2, FileText, Filter, Inbox, ListChecks, Mail, PenLine, Rows3, ScanSearch, ScanText, ShieldCheck, Upload,
  type LucideIcon,
} from 'lucide-react';
import CountUp from '../components/CountUp';
import { PROJECTS, type Project, type StepIcon } from '../data';
import { useBustPose } from '../stage';
import { Reveal, Tag, darkCard } from './Work';

const BASE = import.meta.env.BASE_URL;
const EASE = [0.22, 1, 0.36, 1] as const;
const SHORT = ['Rise', 'Lead engine', 'Catalog'];

const ICONS: Record<StepIcon, LucideIcon> = {
  collect: Inbox, filter: Filter, shield: ShieldCheck, publish: Upload,
  find: Building2, scrape: ScanSearch, write: PenLine, send: Mail,
  doc: FileText, parse: ScanText, extract: ListChecks, rows: Rows3,
};

// four steps on one rail; a lime pulse runs along it and each step lights as it passes
// (CSS keyframes in index.css, transform and colour only)
function Pipeline({ steps }: { steps: Project['steps'] }) {
  return (
    <div className="relative mt-5 rounded-[12px] border border-white/[0.06] bg-white/[0.025] px-2 pb-3.5 pt-4">
      <div className="pointer-events-none absolute left-[12.5%] right-[12.5%] top-[33px] h-px bg-white/[0.12]" aria-hidden="true" />
      <div className="pointer-events-none absolute left-[12.5%] right-[12.5%] top-[32px] h-[3px] overflow-hidden" aria-hidden="true">
        <span className="pipe-pulse block h-full w-full">
          <span className="block h-[3px] w-12 -translate-x-1/2 rounded-full bg-lime shadow-[0_0_14px_rgba(228,239,75,0.85)]" />
        </span>
      </div>
      <ol className="relative grid grid-cols-4">
        {steps.map((st, k) => {
          const Icon = ICONS[st.icon];
          return (
            <li key={st.label} className="flex flex-col items-center px-1 text-center">
              <span
                className="pipe-node flex h-9 w-9 items-center justify-center rounded-[10px] border border-white/[0.1] bg-[#1c1c1f] text-white"
                style={{ animationDelay: `${(k * 0.8 * 3.2) / 3}s` }}
              >
                <Icon size={15} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <span className="mt-2 text-[12.5px] leading-tight text-white">{st.label}</span>
              <span className="mt-0.5 text-[10.5px] leading-tight text-[#7c7c83]">{st.note}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

// the live site's address bar, so the loop reads as the real product
function BrowserBar({ url }: { url: string }) {
  return (
    <div className="flex items-center gap-3 border-b border-white/[0.07] bg-[#161618] px-3 py-2" aria-hidden="true">
      <span className="flex gap-1.5">
        {[0, 1, 2].map((d) => (
          <span key={d} className="h-[7px] w-[7px] rounded-full bg-white/[0.14]" />
        ))}
      </span>
      <span className="mx-auto flex items-center gap-1.5 rounded-[6px] bg-white/[0.06] px-3 py-[3px] font-mono text-[10.5px] text-[#8e8e94]">
        <span className="h-[5px] w-[5px] rounded-full bg-lime" />
        {url}
      </span>
      <span className="w-[33px]" />
    </div>
  );
}

// the demo loop downloads and plays only while it is on screen; until then the poster shows
function LazyVideo({ src, poster, label }: { src: string; poster: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          if (!reduced && v.currentSrc) v.play().catch(() => {});
        } else v.pause();
      },
      { rootMargin: '200px 0px' },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [reduced]);
  return (
    <video
      ref={ref}
      src={near ? src : undefined}
      autoPlay={!reduced}
      poster={poster}
      aria-label={label}
      muted
      loop
      playsInline
      preload="none"
      width={960}
      height={600}
      className="block aspect-[16/9] w-full object-cover object-top"
    />
  );
}

export default function Projects() {
  const ref = useRef<HTMLElement>(null);
  // the bust re-forms on the right after the burst
  useBustPose('projects-in', ref, 0.16, { x: -0.36, y: -0.04, z: -2.05, turn: -0.5 });
  useBustPose('projects-hold', ref, 0.75, { x: -0.34, y: -0.06, z: -1.95, turn: -0.42 });
  const [i, setI] = useState(0);
  const p = PROJECTS[i];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.isContentEditable || /input|textarea|select/i.test(t.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
      const n = Number(e.key);
      if (n >= 1 && n <= PROJECTS.length) {
        const r = ref.current?.getBoundingClientRect();
        if (r && r.top < window.innerHeight && r.bottom > 0) setI(n - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <section id="projects" ref={ref} className="relative z-[2] min-h-[190vh] px-4 pb-24 pt-[60vh] sm:px-8 md:pt-[52vh]">
      <div className="w-full max-w-[540px] md:ml-[3%]">
        <Reveal className="rounded-[16px] bg-[#0b0b0d]/90 p-4 xl:bg-transparent xl:p-0">
          <div className="flex flex-wrap items-center gap-3">
            <Tag dot="bg-[#7c5cff]">Projects</Tag>
            <span className="text-[12px] text-[#8e8e94]">Shipped, with the code public</span>
          </div>
          <h2 className="mt-4 text-[clamp(1.6rem,3vw,2.3rem)] leading-[1.12] tracking-[-0.025em] text-white">
            Systems that do the busywork.
            <span className="block text-[#8e8e94]">And check before they ship.</span>
          </h2>
        </Reveal>

        <Reveal delay={0.1} className="mt-6">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Projects">
            {PROJECTS.map((pr, k) => (
              <button
                key={pr.number}
                type="button"
                role="tab"
                aria-selected={i === k}
                onClick={() => setI(k)}
                className={`flex items-center gap-2 rounded-[9px] px-3 py-[7px] text-[13px] transition-colors ${
                  i === k ? 'bg-white text-black' : 'bg-[#1c1c1f] text-[#d6d6da] hover:bg-[#2a2a2e]'
                }`}
              >
                {SHORT[k]}
                <kbd className={`rounded-[5px] px-1.5 font-mono text-[10.5px] ${i === k ? 'bg-black/10' : 'bg-white/10'}`}>{k + 1}</kbd>
              </button>
            ))}
          </div>
        </Reveal>

        <Reveal delay={0.15} className="mt-4">
          <div className={`${darkCard} overflow-hidden`} role="tabpanel">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={p.number}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.45, ease: EASE }}
              >
                {p.image && (
                  <div className="border-b border-white/[0.07] bg-black">
                    {p.live && <BrowserBar url={new URL(p.live).host} />}
                    {p.image.video ? (
                      <LazyVideo src={`${BASE}${p.image.video}`} poster={`${BASE}${p.image.src}`} label={p.image.alt} />
                    ) : (
                      <img src={`${BASE}${p.image.src}`} alt={p.image.alt} className="block aspect-[16/10] w-full object-cover" />
                    )}
                  </div>
                )}
                <div className="p-5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#8e8e94]">
                      {p.number} · {p.category}
                    </p>
                    {p.live && (
                      <span className="flex items-center gap-1.5 text-[11.5px] text-lime">
                        <span className="h-[5px] w-[5px] rounded-full bg-lime" aria-hidden="true" />
                        Live
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 text-[21px] leading-snug tracking-[-0.02em] text-white">{p.name}</h3>
                  <p className="mt-3 text-[14.5px] leading-relaxed text-[#a0a0a7]">{p.description}</p>

                  <Pipeline steps={p.steps} />

                  {/* results, as a scoreboard in the pixel face of the page's big lines */}
                  <ul className={`mt-5 grid ${p.cards.length > 2 ? 'grid-cols-3' : 'grid-cols-2'}`}>
                    {p.cards.map((c, k) => (
                      <li key={c.label} className={`min-w-0 ${k ? 'border-l border-white/[0.08] pl-4' : 'pr-4'}`}>
                        <p className="text-[11px] leading-snug text-[#8e8e94]">{c.label}</p>
                        <p className="mt-1.5 font-pixel text-[clamp(26px,3.4vw,36px)] leading-[0.9] text-white">
                          <CountUp value={c.value} />
                        </p>
                        {c.note && <p className="mt-1 text-[11px] text-[#66666d]">{c.note}</p>}
                      </li>
                    ))}
                  </ul>
                  {p.impact && <p className="mt-5 border-t border-white/[0.07] pt-4 text-[14px] leading-relaxed text-white">{p.impact}</p>}

                  <p className="mt-4 font-mono text-[11px] leading-relaxed text-[#77777e]">{p.tech.join('  ·  ')}</p>
                  {(p.live || p.github) && (
                    <div className="mt-5 flex flex-wrap gap-2">
                      {p.live && (
                        <a href={p.live} target="_blank" rel="noopener noreferrer" className="rounded-[9px] bg-lime px-3.5 py-2 text-[13px] font-medium text-black transition-opacity hover:opacity-85">
                          Live demo ↗
                        </a>
                      )}
                      {p.github && (
                        <a href={p.github} target="_blank" rel="noopener noreferrer" className="rounded-[9px] bg-white/[0.08] px-3.5 py-2 text-[13px] text-white transition-colors hover:bg-white/[0.14]">
                          GitHub ↗
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
