import { useEffect, useRef } from 'react';
import { animate, useInView, useReducedMotion } from 'framer-motion';

// Counts a figure like "-60%", "+35%" or "200+" up from zero once it is on
// screen. Anything that is not a number is shown as written. The count writes
// the text directly, so it never re-renders anything.
export default function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduced = useReducedMotion();
  const m = value.match(/^([+-]?)(\d+)(.*)$/);

  useEffect(() => {
    const el = ref.current;
    if (!m || reduced || !inView || !el) return;
    const controls = animate(0, Number(m[2]), {
      duration: 1.4,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => (el.textContent = `${m[1]}${Math.round(v)}${m[3]}`),
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduced]);

  return <span ref={ref}>{m && !reduced ? `${m[1]}0${m[3]}` : value}</span>;
}
