import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useBustPose } from '../stage';

const EASE = [0.22, 1, 0.36, 1] as const;

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  useBustPose('hero', ref, 0, {});
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const fade = useTransform(scrollYProgress, [0, 0.55], [1, 0]);
  const lift = useTransform(scrollYProgress, [0, 0.55], [0, -40]);

  return (
    <section id="top" ref={ref} className="relative h-[100svh] min-h-[600px] [@media(max-height:520px)]:min-h-0">
      {/* the big line sits under the bust, which is drawn above it */}
      <motion.div
        aria-hidden="true"
        style={{ opacity: fade, y: lift }}
        className="pointer-events-none absolute inset-x-0 top-[10vh] z-0 flex justify-center overflow-hidden sm:top-[19vh]"
      >
        <motion.p
          initial={{ opacity: 0, letterSpacing: '0.3em' }}
          animate={{ opacity: 1, letterSpacing: '0.02em' }}
          transition={{ duration: 1.6, ease: EASE }}
          className="hidden origin-center scale-x-[1.16] whitespace-nowrap font-pixel leading-none text-[#b6b6bb] sm:block sm:text-[11.4vw] [word-spacing:-0.18em]"
        >
          HELLO, I&apos;M DAKSH
        </motion.p>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.4, ease: EASE }}
          className="block text-center font-pixel text-[17vw] leading-[0.86] text-[#b6b6bb] sm:hidden"
        >
          HELLO,
          <br />
          I&apos;M DAKSH
        </motion.p>
      </motion.div>

      <h1 className="sr-only">Daksh Jain: growth, ops and AI for early-stage startups</h1>

      <motion.div
        style={{ opacity: fade, y: lift }}
        className="absolute bottom-6 left-4 right-4 z-[2] sm:bottom-9 sm:left-8 sm:right-auto sm:max-w-[440px] [@media(max-height:520px)]:bottom-3"
      >
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 0.5 }} className="xl:[text-shadow:0_0_14px_#000,0_0_28px_#000,0_0_3px_#000] rounded-[16px] bg-[#0b0b0d]/90 p-4 xl:bg-transparent xl:p-0 [@media(max-height:520px)]:p-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-2 rounded-[8px] bg-white/[0.08] px-2.5 py-[5px] text-[12px] text-white">
              <span className="h-[5px] w-[5px] rounded-full bg-lime" aria-hidden="true" />
              Now at Multibagg AI
            </span>
            <span className="text-[12px] text-[#8e8e94]">Bengaluru · BCA, Christ University &apos;27</span>
          </div>
          <p className="mt-4 [@media(max-height:520px)]:mt-2 [@media(max-height:520px)]:text-[1.15rem] text-[clamp(1.45rem,2.4vw,1.85rem)] font-normal leading-[1.18] tracking-[-0.02em] text-white">
            I build the systems early-stage startups run on.
            <span className="block text-[#8e8e94]">Growth, ops and AI. Strongest at AI and automation.</span>
          </p>
        </motion.div>
      </motion.div>

      <motion.a
        href="#one-place"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4, duration: 0.8 }}
        style={{ opacity: fade }}
        className="absolute bottom-9 right-8 z-[2] hidden font-mono text-[11px] uppercase tracking-[0.14em] text-[#8e8e94] transition-colors hover:text-white sm:block"
      >
        Scroll ↓
      </motion.a>
    </section>
  );
}
