import { useEffect, useRef, useState } from 'react';
import { animate, useInView, useReducedMotion } from 'framer-motion';

// Counts a figure like "-60%", "+35%" or "200+" up from zero once it is on
// screen. Anything that is not a number is shown as written.
export default function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduced = useReducedMotion();
  const m = value.match(/^([+-]?)(\d+)(.*)$/);
  const [n, setN] = useState(m && !reduced ? 0 : null);

  useEffect(() => {
    if (!m || reduced || !inView) return;
    const controls = animate(0, Number(m[2]), {
      duration: 1.4,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setN(Math.round(v)),
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduced]);

  return <span ref={ref}>{m && n !== null ? `${m[1]}${n}${m[3]}` : value}</span>;
}
