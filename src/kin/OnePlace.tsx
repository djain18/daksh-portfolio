import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { ArrowUp, Check, Play, Search } from 'lucide-react';
import { useBustPose, useStage } from '../stage';

const BASE = import.meta.env.BASE_URL;

/*
 * The "in one place" beat: the bust shrinks into a card, widgets of real work sit
 * across the card's edges, and one prompt bar steps through four real tasks as you
 * scroll. The widget for the task lights up and the head turns to look at it.
 */

type Key = 'rise' | 'seo' | 'reel' | 'sales';
const TASKS: { key: Key; label: string; ask: string; tags: string[]; done: string }[] = [
  { key: 'rise', label: 'Rise', ask: "Find this week's real internships", tags: ['Rise', 'Nightly'], done: 'Done. Scams filtered, verified roles published.' },
  { key: 'seo', label: 'Search', ask: 'Get our pages cited in AI answers', tags: ['SEO', 'AEO', 'GEO'], done: 'Done. Audit ready, fixes ranked by impact.' },
  { key: 'reel', label: 'Reels', ask: "Script tomorrow's Multibagg reel", tags: ['Reels', 'Instagram'], done: 'Done. Hook, script and shots ready.' },
  { key: 'sales', label: 'Sales', ask: "Find this week's leads, write the first emails", tags: ['Sales', 'Outreach'], done: 'Done. 60% less manual work, 35% more replies.' },
];
// scroll progress where each task takes over
const STEP_AT = [0.3, 0.42, 0.53, 0.64];
const stepOf = (v: number) => (v < STEP_AT[0] ? -1 : v < STEP_AT[1] ? 0 : v < STEP_AT[2] ? 1 : v < STEP_AT[3] ? 2 : 3);
// progress p (offset 'start 0.65'..'end end' of a 300vh section) to a pose anchor (fraction of the section)
const atOf = (p: number) => (2.65 * p - 0.65) / 3;

// the card's edges, the same numbers stage.tsx clips the canvas with on desktop
const EDGES = {
  '--cl': 'clamp(14px, 22vw, 460px)',
  '--ct': 'clamp(84px, 15vh, 150px)',
  '--cb': 'clamp(220px, 30vh, 260px)',
} as CSSProperties;

const glass =
  'rounded-[14px] border border-white/[0.08] bg-[#232327] shadow-[0_24px_60px_-28px_rgba(0,0,0,0.75)]';

function Float({ p, from, style, className = '', children }: { p: MotionValue<number>; from: number; style?: CSSProperties; className?: string; children: ReactNode }) {
  const opacity = useTransform(p, [from, from + 0.07, 0.74, 0.8], [0, 1, 1, 0]);
  const y = useTransform(p, [from, from + 0.09], [24, 0]);
  return (
    <motion.div style={{ ...style, opacity, y }} className={`absolute ${className}`}>
      {children}
    </motion.div>
  );
}

// lifts the widget of the running task and rings it in lime
function Lit({ on, children }: { on: boolean; children: ReactNode }) {
  return (
    <motion.div
      initial={false}
      animate={{ y: on ? -4 : 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="relative"
    >
      {children}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 rounded-[14px] ring-1 ring-lime/70 transition-opacity duration-500 ${on ? 'opacity-100' : 'opacity-0'}`}
      />
    </motion.div>
  );
}

function RiseWidget() {
  return (
    <div className={`${glass} p-1.5`}>
      <img src={`${BASE}rise.jpg`} alt="Rise, the internship platform Daksh built" width={1280} height={800} loading="lazy" decoding="async" className="h-[124px] w-full rounded-[9px] object-cover object-top" />
      <div className="flex items-center justify-between px-1.5 pb-0.5 pt-2 text-[12px]">
        <span className="text-white">Rise, internship finder</span>
        <span className="flex items-center gap-1.5 text-[#8e8e94]">
          <span className="h-[5px] w-[5px] rounded-full bg-lime" aria-hidden="true" />
          Live
        </span>
      </div>
    </div>
  );
}

function ReelWidget() {
  return (
    <div className={`${glass} p-1.5`}>
      <div className="relative">
        <img src={`${BASE}reel.jpg`} alt="Opening frame of a Multibagg AI reel on the Tata Steel offer" width={360} height={640} loading="lazy" decoding="async" className="h-[190px] w-[107px] rounded-[9px] object-cover" />
        <span className="absolute bottom-1.5 left-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white" aria-hidden="true">
          <Play size={11} fill="currentColor" strokeWidth={0} />
        </span>
      </div>
      <p className="px-1 pt-2 text-[12px] leading-tight text-white">Reels</p>
      <p className="px-1 pb-0.5 text-[11px] leading-tight text-[#8e8e94]">Multibagg AI</p>
    </div>
  );
}

function SeoWidget({ on }: { on: boolean }) {
  // while its task runs, the highlight walks SEO, AEO, GEO
  const [lit, setLit] = useState(-1);
  useEffect(() => {
    if (!on) {
      setLit(-1);
      return;
    }
    let i = 0;
    setLit(0);
    const t = window.setInterval(() => {
      i += 1;
      setLit(i);
      if (i >= 2) window.clearInterval(t);
    }, 420);
    return () => window.clearInterval(t);
  }, [on]);
  return (
    <div className={`${glass} px-3 pb-3 pt-2.5`}>
      <p className="flex items-center gap-2 text-[12px] text-white">
        <Search size={13} strokeWidth={1.8} className="text-[#a3a3aa]" aria-hidden="true" />
        Search
        <span className="ml-auto text-[11px] text-[#8e8e94]">Google and AI answers</span>
      </p>
      <div className="mt-2.5 flex gap-1.5">
        {['SEO', 'AEO', 'GEO'].map((t, i) => (
          <span
            key={t}
            className={`flex-1 rounded-[8px] py-1.5 text-center text-[12px] transition-colors duration-300 ${lit >= i ? 'bg-white text-black' : 'bg-white/[0.06] text-white'}`}
          >
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

const BARS = [
  { label: 'Manual effort', delta: '-60%', before: 100, after: 40 },
  { label: 'Replies', delta: '+35%', before: 74, after: 100 },
];

function SalesWidget({ on }: { on: boolean }) {
  const reduced = useReducedMotion();
  return (
    <div className={`${glass} px-3 pb-2.5 pt-2.5`}>
      <p className="flex items-baseline justify-between text-[12px] text-white">
        Sales pipeline
        <span className="text-[11px] text-[#8e8e94]">200+ leads a week</span>
      </p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {BARS.map((b) => (
          <div key={b.label}>
            <div className="flex h-[64px] items-end gap-1.5">
              {[
                { v: b.before, c: 'bg-[#b4a5f5]/45' },
                { v: b.after, c: on ? 'bg-lime' : 'bg-white/75' },
              ].map((bar, i) => (
                <motion.span
                  key={i}
                  initial={{ height: reduced ? `${bar.v}%` : '0%' }}
                  whileInView={{ height: `${bar.v}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.9, delay: 0.15 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
                  className={`block flex-1 rounded-[4px] transition-colors duration-500 ${bar.c}`}
                />
              ))}
            </div>
            <p className="mt-1.5 flex justify-between text-[11px]">
              <span className="text-[#8e8e94]">{b.label}</span>
              <span className={on ? 'text-lime' : 'text-white'}>{b.delta}</span>
            </p>
          </div>
        ))}
      </div>
      <p className="mt-1 text-[10.5px] text-[#6b6b72]">Before and after</p>
    </div>
  );
}

// typed text and the answer's fade are motion values: they update the DOM directly,
// so typing never re-renders the section
function PromptBar({ step, typed }: { step: number; typed: MotionValue<string> }) {
  const task = TASKS[Math.max(0, step)];
  return (
    <div className={`${glass} rounded-[16px] px-4 pb-3 pt-3.5`}>
      <p className="min-h-[21px] text-[14.5px] text-white">
        <motion.span>{typed}</motion.span>
        <span className="ml-[1px] inline-block h-[15px] w-[1.5px] translate-y-[2px] animate-pulse bg-white" aria-hidden="true" />
      </p>
      <div className="mt-3 flex items-center justify-between text-[11.5px] text-[#a3a3aa]">
        <span className="flex gap-1.5">
          {task.tags.map((t) => (
            <span key={t} className="rounded-[7px] bg-white/[0.07] px-2 py-1">
              {t}
            </span>
          ))}
        </span>
        <span className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-white text-black" aria-hidden="true">
          <ArrowUp size={14} strokeWidth={2} />
        </span>
      </div>
    </div>
  );
}

function DonePill({ step, done }: { step: number; done: MotionValue<number> }) {
  const y = useTransform(done, [0, 1], [8, 0]);
  return (
    <motion.div
      style={{ opacity: done, y }}
      className={`${glass} flex w-fit items-center gap-2 py-2 pl-2 pr-3.5 text-[12.5px] text-white`}
      aria-live="polite"
    >
      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#9d86ff] text-black" aria-hidden="true">
        <Check size={12} strokeWidth={2.6} />
      </span>
      {TASKS[Math.max(0, step)].done}
    </motion.div>
  );
}

export default function OnePlace() {
  const ref = useRef<HTMLElement>(null);
  const { card } = useStage();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start 0.65', 'end end'] });
  const reduced = useReducedMotion();

  // the card forms as one smooth 0.9 s move once you are past the hero, and
  // undoes the same way on the way out, whatever the scroll speed
  const target = useRef(0);
  const playing = useRef<ReturnType<typeof animate> | null>(null);
  const [step, setStep] = useState(-1);
  const stepNow = useRef(-1);
  const sync = (v: number) => {
    const s = stepOf(v);
    if (s !== stepNow.current) {
      stepNow.current = s;
      setStep(s);
    }
    const next = v > 0.1 && v < 0.88 ? 1 : 0;
    if (next === target.current) return;
    target.current = next;
    playing.current?.stop();
    playing.current = animate(card, next, { duration: reduced ? 0 : 0.9, ease: [0.65, 0, 0.35, 1] });
  };
  useMotionValueEvent(p, 'change', sync);
  useEffect(() => {
    sync(p.get());
    return () => {
      playing.current?.stop();
      card.set(0);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // the prompt types the running task, then the answer comes back
  const typed = useMotionValue('');
  const done = useMotionValue(0);
  useEffect(() => {
    typed.set('');
    done.set(0);
    if (step < 0) return;
    const text = TASKS[step].ask;
    if (reduced) {
      typed.set(text);
      done.set(1);
      return;
    }
    let i = 0;
    let after = 0;
    let fade: ReturnType<typeof animate> | null = null;
    const t = window.setInterval(() => {
      i += 1;
      typed.set(text.slice(0, i));
      if (i >= text.length) {
        window.clearInterval(t);
        after = window.setTimeout(() => {
          fade = animate(done, 1, { duration: 0.4, ease: [0.22, 1, 0.36, 1] });
        }, 380);
      }
    }, 32);
    return () => {
      window.clearInterval(t);
      window.clearTimeout(after);
      fade?.stop();
    };
  }, [step, reduced, typed, done]);

  // camera: head and shoulders in the card; on desktop the head turns to the running task
  const desk = typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches;
  const FRAME = { y: -0.147, z: 4.1 };
  const look = (dir: number) => ({ ...FRAME, turn: desk ? dir * 0.26 : 0 });
  useBustPose('one-place-a', ref, 0.02, FRAME);
  useBustPose('look-rise', ref, atOf(0.36), look(-1));
  useBustPose('look-seo', ref, atOf(0.475), look(1));
  useBustPose('look-reel', ref, atOf(0.585), look(-1));
  useBustPose('look-sales', ref, atOf(0.69), look(1));
  useBustPose('one-place-b', ref, 0.7, FRAME);

  const titleOpacity = useTransform(p, [0.14, 0.24, 0.72, 0.8], [0, 1, 1, 0]);
  const titleY = useTransform(p, [0.14, 0.26], [14, 0]);
  const key = step >= 0 ? TASKS[step].key : null;

  return (
    <section id="one-place" ref={ref} className="relative h-[300vh]">
      <div className="sticky top-0 z-[2] h-[100svh] overflow-hidden" style={EDGES}>
        {/* title inside the card */}
        <motion.div
          style={{ opacity: titleOpacity, y: titleY }}
          className="absolute inset-x-0 top-[calc(clamp(84px,13vh,120px)+28px)] z-[2] text-center lg:top-[calc(var(--ct)+28px)] [@media(max-height:520px)_and_(max-width:1023px)]:top-[66px]"
        >
          <span className="inline-flex items-center gap-2 rounded-[8px] bg-white/[0.08] px-2.5 py-[5px] text-[12px] text-white">
            <span className="h-[5px] w-[5px] rounded-full bg-lime" aria-hidden="true" />
            How I work
          </span>
          <h2 className="mt-3 [@media(max-height:520px)_and_(max-width:1023px)]:mt-1.5 [@media(max-height:520px)_and_(max-width:1023px)]:text-[1.15rem] text-[clamp(1.4rem,2.6vw,2rem)] leading-[1.15] tracking-[-0.02em] text-white">
            Everything I work on,
            <span className="block text-[#9a9aa2]">in one place.</span>
          </h2>
        </motion.div>

        {/* desktop: widgets sit across the card's edges */}
        <div className="absolute inset-0 z-[2] hidden lg:block">
          <Float p={p} from={0.2} className="w-[236px]" style={{ left: 'calc(var(--cl) - 172px)', top: 'calc(var(--ct) + 34px)' }}>
            <Lit on={key === 'rise'}>
              <RiseWidget />
            </Lit>
          </Float>
          <Float p={p} from={0.24} style={{ left: 'calc(var(--cl) - 64px)', top: 'calc(var(--ct) + 216px)' }}>
            <Lit on={key === 'reel'}>
              <ReelWidget />
            </Lit>
          </Float>
          <Float p={p} from={0.22} className="w-[236px]" style={{ right: 'calc(var(--cl) - 150px)', top: 'calc(var(--ct) + 34px)' }}>
            <Lit on={key === 'seo'}>
              <SeoWidget on={key === 'seo'} />
            </Lit>
          </Float>
          <Float p={p} from={0.26} className="w-[236px]" style={{ right: 'calc(var(--cl) - 112px)', top: 'calc(var(--ct) + 150px)' }}>
            <Lit on={key === 'sales'}>
              <SalesWidget on={key === 'sales'} />
            </Lit>
          </Float>
          <Float p={p} from={0.23} style={{ right: 'calc(var(--cl) - 120px)', top: 'calc(100vh - var(--cb) - 66px)' }}>
            <DonePill step={step} done={done} />
          </Float>
          <Float p={p} from={0.22} className="left-0 right-0 flex justify-center" style={{ top: 'calc(100vh - var(--cb) - 16px)' }}>
            <div className="w-[min(500px,40vw)]">
              <PromptBar step={step} typed={typed} />
            </div>
          </Float>
        </div>

        {/* phone and tablet: the four tasks as tabs, then the prompt, in the band under the card */}
        <div className="absolute inset-x-4 bottom-4 z-[2] mx-auto max-w-[520px] space-y-2 lg:hidden [@media(max-height:520px)_and_(max-width:1023px)]:bottom-3 [@media(max-height:520px)_and_(max-width:1023px)]:max-w-[440px] [@media(max-height:520px)_and_(max-width:1023px)]:space-y-1.5">
          <Float p={p} from={0.2} className="relative w-full">
            <div className="flex gap-1.5">
              {TASKS.map((t) => (
                <span
                  key={t.key}
                  className={`flex-1 rounded-[9px] py-2 text-center text-[13px] sm:py-1.5 sm:text-[12px] transition-colors duration-300 ${key === t.key ? 'bg-lime text-black' : 'bg-[#232327]/90 text-white'}`}
                >
                  {t.label}
                </span>
              ))}
            </div>
          </Float>
          <Float p={p} from={0.22} className="relative w-full">
            <PromptBar step={step} typed={typed} />
          </Float>
          <Float p={p} from={0.23} className="relative w-full">
            <DonePill step={step} done={done} />
          </Float>
        </div>
      </div>
    </section>
  );
}
