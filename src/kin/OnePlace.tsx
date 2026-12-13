import { useEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { Bot, Clapperboard, Instagram, Search, Sparkles } from 'lucide-react';
import { useBustPose, useStage } from '../stage';

const BASE = import.meta.env.BASE_URL;

function Float({
  p,
  from,
  className,
  children,
  dx = 0,
}: {
  p: MotionValue<number>;
  from: number;
  className: string;
  children: React.ReactNode;
  dx?: number;
}) {
  const opacity = useTransform(p, [from, from + 0.07, 0.74, 0.8], [0, 1, 1, 0]);
  const y = useTransform(p, [from, from + 0.09], [26, 0]);
  const x = useTransform(p, [from, from + 0.09], [dx, 0]);
  const filter = useTransform(p, [from, from + 0.07], ['blur(8px)', 'blur(0px)']);
  return (
    <motion.div style={{ opacity, y, x, filter }} className={`absolute ${className}`}>
      {children}
    </motion.div>
  );
}

const glass = 'rounded-[14px] border border-black/[0.06] bg-white/95 shadow-[0_18px_50px_-20px_rgba(20,20,40,0.35)] backdrop-blur-xl';

function Chip({ icon: Icon, title, sub }: { icon: typeof Bot; title: string; sub: string }) {
  return (
    <div className={`${glass} flex items-center gap-3 px-3.5 py-3`}>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#111] text-lime">
        <Icon size={17} strokeWidth={1.7} />
      </span>
      <span className="min-w-0">
        <span className="block text-[13.5px] font-medium leading-tight text-[#111]">{title}</span>
        <span className="block text-[12px] leading-tight text-[#6b6b72]">{sub}</span>
      </span>
    </div>
  );
}

const PROMPT = "Find this week's real internships";

// A prompt that types itself once it is on screen, then gets an answer.
function Prompt({ p }: { p: MotionValue<number> }) {
  const [n, setN] = useState(0);
  const [done, setDone] = useState(false);
  const started = useRef(false);
  useMotionValueEvent(p, 'change', (v) => {
    if (v > 0.3 && !started.current) {
      started.current = true;
      let i = 0;
      const t = window.setInterval(() => {
        i += 1;
        setN(i);
        if (i >= PROMPT.length) {
          window.clearInterval(t);
          window.setTimeout(() => setDone(true), 450);
        }
      }, 45);
    }
  });
  return (
    <div className="w-full">
      <div className={`${glass} px-4 pb-3 pt-3.5`}>
        <p className="min-h-[20px] text-[14px] text-[#111]">
          {PROMPT.slice(0, n)}
          <span className="ml-[1px] inline-block h-[15px] w-[1.5px] translate-y-[2px] animate-pulse bg-[#111]" />
        </p>
        <div className="mt-3 flex items-center justify-between text-[11.5px] text-[#77777e]">
          <span className="flex gap-2">
            <span className="rounded-[7px] bg-black/[0.05] px-2 py-1">Rise</span>
            <span className="rounded-[7px] bg-black/[0.05] px-2 py-1">Nightly</span>
          </span>
          <span className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-[#111] text-white">↑</span>
        </div>
      </div>
      <motion.div
        initial={false}
        animate={{ opacity: done ? 1 : 0, y: done ? 0 : 8 }}
        transition={{ duration: 0.4 }}
        className={`${glass} mt-2 ml-auto flex w-fit items-center gap-2 px-3 py-2 text-[12.5px] text-[#111]`}
      >
        <span className="h-[6px] w-[6px] rounded-full bg-[#7c5cff]" aria-hidden="true" />
        Done. Scams filtered, verified roles published.
      </motion.div>
    </div>
  );
}

export default function OnePlace() {
  const ref = useRef<HTMLElement>(null);
  const { card } = useStage();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start 0.65', 'end end'] });
  // the card forms as one smooth 0.9 s move once you are past the hero, and
  // undoes the same way on the way out, whatever the scroll speed
  const target = useRef(0);
  const playing = useRef<ReturnType<typeof animate> | null>(null);
  const reduced = useReducedMotion();
  const sync = (v: number) => {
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
  useBustPose('one-place-a', ref, 0.25, { y: 0.1, z: 2.3 });
  useBustPose('one-place-b', ref, 0.7, { y: 0.1, z: 2.3, turn: -0.25 });

  const titleOpacity = useTransform(p, [0.18, 0.28, 0.72, 0.8], [0, 1, 1, 0]);
  const titleY = useTransform(p, [0.18, 0.3], [14, 0]);

  return (
    <section id="one-place" ref={ref} className="relative h-[300vh]">
      <div className="sticky top-0 z-[2] h-[100svh] overflow-hidden">
        {/* title inside the card */}
        <motion.div
          style={{ opacity: titleOpacity, y: titleY }}
          className="absolute inset-x-0 top-[calc(clamp(84px,13vh,120px)+28px)] z-[2] text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-[8px] bg-white/[0.08] px-2.5 py-[5px] text-[12px] text-white">
            <span className="h-[5px] w-[5px] rounded-full bg-lime" aria-hidden="true" />
            Daksh, in one place
          </span>
          <h2 className="mt-3 text-[clamp(1.4rem,2.6vw,2rem)] leading-[1.15] tracking-[-0.02em] text-white">
            Everything I work on,
            <span className="block text-[#9a9aa2]">in one place.</span>
          </h2>
        </motion.div>

        {/* desktop: cards float around the card's edges */}
        <div className="absolute inset-0 z-[2] hidden md:block">
          <Float p={p} from={0.26} dx={-30} className="left-[6%] top-[24%] w-[250px]">
            <div className={`${glass} overflow-hidden p-2`}>
              <img src={`${BASE}rise.jpg`} alt="Rise, the internship platform Daksh built" className="h-[120px] w-full rounded-[9px] object-cover object-top" />
              <p className="px-1.5 pb-1 pt-2 text-[13px] font-medium text-[#111]">Rise · live</p>
              <p className="px-1.5 pb-1 text-[12px] text-[#6b6b72]">AI internship discovery</p>
            </div>
          </Float>
          <Float p={p} from={0.3} dx={-30} className="left-[9%] top-[58%] w-[240px]">
            <Chip icon={Instagram} title="Reels & carousels" sub="Multibagg AI, built for reach" />
          </Float>
          <Float p={p} from={0.34} dx={-20} className="left-[4%] top-[52%]">
            <span className={`${glass} block px-3 py-2 text-[12.5px] text-[#111]`}>Claude Code ⌘K</span>
          </Float>
          <Float p={p} from={0.28} dx={30} className="right-[6%] top-[22%] w-[250px]">
            <Chip icon={Search} title="SEO, AEO & GEO" sub="Getting answer engines to cite us" />
          </Float>
          <Float p={p} from={0.32} dx={30} className="right-[8%] top-[40%] w-[250px]">
            <Chip icon={Bot} title="AI agents" sub="Pipelines that run on their own" />
          </Float>
          <Float p={p} from={0.36} dx={30} className="right-[4%] top-[58%] w-[250px]">
            <Chip icon={Clapperboard} title="AI video" sub="Claude to Higgsfield, over MCP" />
          </Float>
          <Float p={p} from={0.3} className="bottom-[6%] left-0 right-0 flex justify-center">
            <div className="w-[min(520px,46vw)]">
              <Prompt p={p} />
            </div>
          </Float>
        </div>

        {/* phone: fewer cards, in the band under the card */}
        <div className="absolute inset-x-4 bottom-4 z-[2] space-y-2 md:hidden">
          <Float p={p} from={0.26} className="relative w-full">
            <div className="grid grid-cols-2 gap-2">
              <Chip icon={Instagram} title="Reels" sub="Multibagg AI" />
              <Chip icon={Sparkles} title="SEO & AEO" sub="Answer engines" />
            </div>
          </Float>
          <Float p={p} from={0.3} className="relative w-full">
            <Prompt p={p} />
          </Float>
        </div>
      </div>
    </section>
  );
}
