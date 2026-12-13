import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react';
import { motion, useMotionValue, useTransform, type MotionValue } from 'framer-motion';
import { startBust, type BustHandle, type BustView } from './hero/bust';

/*
 * One particle bust sits behind the whole page. Sections:
 *  - register a camera pose at an anchor (`useBustPose`); scroll interpolates
 *    between neighbouring anchors and eases the bust there
 *  - can shrink the stage into a rounded card on a pale page (`card`, 0..1),
 *    the "everything in one place" beat
 */

interface Stage {
  card: MotionValue<number>;
  register: (id: string, get: () => { y: number; view: BustView }) => () => void;
}

const StageCtx = createContext<Stage | null>(null);
export const useStage = () => {
  const s = useContext(StageCtx);
  if (!s) throw new Error('StageProvider missing');
  return s;
};

const KEYS = ['x', 'y', 'z', 'turn', 'scatter'] as const;
const smooth = (t: number) => t * t * (3 - 2 * t);

export function StageProvider({ children }: { children: ReactNode }) {
  const card = useMotionValue(0);
  const anchors = useRef(new Map<string, () => { y: number; view: BustView }>());
  const bust = useRef<BustHandle | null>(null);
  const holder = useRef<HTMLDivElement>(null);

  // stage: start the bust once
  useEffect(() => {
    const el = holder.current;
    if (!el) return;
    let cancelled = false;
    const mobile = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 760;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    startBust(el, { mobile, reduced })
      .then((h) => {
        if (cancelled) h.stop();
        else {
          bust.current = h;
          remeasure();
        }
      })
      .catch(() => {
        /* no WebGL2: the page still reads on black */
      });
    return () => {
      cancelled = true;
      bust.current?.stop();
      bust.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // anchor positions are measured once and again only when the layout changes,
  // so scrolling never reads layout
  const sorted = useRef<{ y: number; view: BustView }[]>([]);
  const queued = useRef(false);
  const measure = () => {
    sorted.current = [...anchors.current.values()].map((g) => g()).sort((a, b) => a.y - b.y);
  };

  // scroll position -> camera pose between the two nearest anchors
  const update = () => {
    const h = bust.current;
    const list = sorted.current;
    if (!h || list.length === 0) return;
    const y = window.scrollY;
    let view = list[0].view;
    if (y >= list[list.length - 1].y) view = list[list.length - 1].view;
    else
      for (let i = 0; i < list.length - 1; i++) {
        const a = list[i], b = list[i + 1];
        if (y >= a.y && y < b.y) {
          const t = smooth((y - a.y) / Math.max(1, b.y - a.y));
          view = { ...a.view };
          KEYS.forEach((k) => (view[k] = a.view[k] + (b.view[k] - a.view[k]) * t));
          break;
        }
      }
    h.setView(view);
  };
  const schedule = () => {
    if (queued.current) return;
    queued.current = true;
    requestAnimationFrame(() => {
      queued.current = false;
      update();
    });
  };
  const remeasure = () => {
    measure();
    schedule();
  };
  useEffect(() => {
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', remeasure);
    // content height changes (fonts, the Work filter) move the anchors
    const ro = new ResizeObserver(remeasure);
    ro.observe(document.body);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', remeasure);
      ro.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const register: Stage['register'] = (id, get) => {
    anchors.current.set(id, get);
    requestAnimationFrame(remeasure);
    return () => {
      anchors.current.delete(id);
      measure();
    };
  };

  // card shape by clip-path, so the canvas keeps one size and never reallocates (no blink)
  const clip = useTransform(card, (c) => {
    const w = window.innerWidth, h = window.innerHeight;
    const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(lo, v), hi);
    // desktop: a narrower card, so the widgets can sit across its edges (OnePlace mirrors these)
    const desk = w >= 1024;
    // short landscape phones: no room for a band under the card, so the card takes the height
    // and the tabs and prompt sit over its lower edge
    const short = h <= 520 && w > h && !desk;
    const t = c * (short ? 52 : desk ? clamp(0.15 * h, 84, 150) : clamp(0.13 * h, 84, 120));
    const sd = c * (short ? clamp(0.2 * w, 14, 260) : desk ? clamp(0.22 * w, 14, 460) : clamp(0.15 * w, 14, 260));
    const bt = c * (short ? 12 : clamp(0.3 * h, 220, 260));
    return `inset(${t.toFixed(1)}px ${sd.toFixed(1)}px ${bt.toFixed(1)}px ${sd.toFixed(1)}px round ${(c * 26).toFixed(1)}px)`;
  });
  const pale = useTransform(card, [0, 1], ['#000000', '#e6e6ea']);
  // clear in the hero, so the big line shows around the bust; black once it is a card
  const fill = useTransform(card, (c) => `rgba(0,0,0,${Math.min(1, c * 25)})`);

  return (
    <StageCtx.Provider value={{ card, register }}>
      <motion.div className="fixed inset-0 z-0" style={{ backgroundColor: pale }} aria-hidden="true" />
      <motion.div
        className="pointer-events-none fixed inset-x-0 top-0 z-[1] h-[100lvh] overflow-hidden"
        style={{ clipPath: clip, WebkitClipPath: clip, backgroundColor: fill }}
        aria-hidden="true"
      >
        {/* soft glow under the shoulders, as in Kin */}
        <div className="absolute inset-x-0 bottom-0 h-[55%] bg-[radial-gradient(60%_70%_at_50%_100%,rgba(212,220,99,0.22),rgba(170,140,255,0.10)_45%,transparent_75%)]" />
        <div ref={holder} className="absolute inset-0" />
      </motion.div>
      {children}
    </StageCtx.Provider>
  );
}

/** Registers a camera pose at a point of a section (0 = its top, 1 = its bottom). */
export function useBustPose(id: string, ref: React.RefObject<HTMLElement>, at: number, view: Partial<BustView>) {
  const { register } = useStage();
  const v = useRef(view);
  v.current = view;
  useEffect(
    () =>
      register(id, () => {
        const el = ref.current;
        const y = el ? el.getBoundingClientRect().top + window.scrollY + el.offsetHeight * at - window.innerHeight * 0.0 : 0;
        return { y, view: { x: 0, y: 0, z: 0, turn: 0, scatter: 0, ...v.current } };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [id, at],
  );
}
