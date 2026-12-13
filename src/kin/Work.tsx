import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import CountUp from '../components/CountUp';
import { ROLES, type Area } from '../data';
import { useBustPose } from '../stage';

const EASE = [0.22, 1, 0.36, 1] as const;
const FILTERS: { key: 'all' | Area; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'growth', label: 'Growth' },
  { key: 'ops', label: 'Ops' },
  { key: 'ai', label: 'AI' },
];

export const darkCard = 'rounded-[16px] border border-white/[0.08] bg-[#121214]/85 backdrop-blur-xl';

export function Reveal({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28, filter: 'blur(8px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

export function Tag({ children, dot = 'bg-lime' }: { children: React.ReactNode; dot?: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-[8px] bg-[#1c1c1f] px-2.5 py-[5px] text-[12px] text-white">
      <span className={`h-[5px] w-[5px] rounded-full ${dot}`} aria-hidden="true" />
      {children}
    </span>
  );
}

const STATS = ROLES.filter((r) => r.stat && /^\d/.test(r.stat.value)).map((r) => ({ company: r.company, ...r.stat! }));

export default function Work() {
  const ref = useRef<HTMLElement>(null);
  // push into the face, face on the left (camera moves right)
  useBustPose('work-in', ref, 0.12, { x: 0.34, y: -0.04, z: -2.05, turn: 0.32 });
  useBustPose('work-hold', ref, 0.7, { x: 0.32, y: -0.06, z: -1.95, turn: 0.22 });
  // the bust bursts in the gap before Projects, so no text sits on the cloud
  useBustPose('burst', ref, 0.985, { x: 0, y: 0.1, z: 0.1, turn: 0, scatter: 1 });
  const [filter, setFilter] = useState<'all' | Area>('all');
  const rows = ROLES.filter((r) => filter === 'all' || r.tags.includes(filter));

  return (
    <section id="work" ref={ref} className="relative z-[2] min-h-[180vh] scroll-mt-0 px-4 pb-24 pt-[38vh] sm:px-8 md:pt-[30vh]">
      <div className="ml-auto w-full max-w-[520px] md:mr-[4%]">
        <Reveal className="rounded-[16px] bg-black/75 p-4 backdrop-blur-md md:bg-transparent md:p-0 md:backdrop-blur-none">
          <div className="flex flex-wrap items-center gap-3">
            <Tag>Work</Tag>
            <span className="text-[12px] text-[#8e8e94]">Seven startups since 2025</span>
          </div>
          <h2 className="mt-4 text-[clamp(1.6rem,3vw,2.3rem)] leading-[1.12] tracking-[-0.025em] text-white">
            Seven startups, from the inside.
            <span className="block text-[#8e8e94]">So when I build my own, I&apos;m not guessing.</span>
          </h2>
          <p className="mt-4 max-w-[440px] text-[15px] leading-relaxed text-[#a0a0a7]">
            Ops, growth and AI tooling inside early-stage companies, on purpose. Pick an area to see where I did it.
          </p>
        </Reveal>

        <Reveal delay={0.1} className="mt-6">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter roles">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                role="tab"
                aria-selected={filter === f.key}
                onClick={() => setFilter(f.key)}
                className={`rounded-[9px] px-3 py-[7px] text-[13px] transition-colors ${
                  filter === f.key ? 'bg-white text-black' : 'bg-[#1c1c1f] text-[#d6d6da] hover:bg-[#2a2a2e]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </Reveal>

        <Reveal delay={0.15} className="mt-4">
          <div className={`${darkCard} p-5`}>
            <div className="flex items-center justify-between">
              <p className="text-[14px] text-white">Worked inside</p>
              <span className="rounded-[7px] bg-white/[0.07] px-2 py-1 font-mono text-[11px] text-[#bdbdc3]">
                {rows.length} / {ROLES.length}
              </span>
            </div>
            <ul className="mt-4">
              <AnimatePresence initial={false} mode="popLayout">
                {rows.map((r) => (
                  <motion.li
                    key={r.company}
                    layout
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 8 }}
                    transition={{ duration: 0.35, ease: EASE }}
                    className="grid grid-cols-[1fr_auto] gap-x-3 border-t border-white/[0.07] py-3 first:border-t-0"
                  >
                    <span className="min-w-0">
                      <span className="flex items-center gap-2 text-[14.5px] text-white">
                        {r.company}
                        {r.dates.includes('Now') && (
                          <span className="rounded-[6px] bg-lime px-1.5 py-[1px] text-[10.5px] font-medium text-black">Now</span>
                        )}
                      </span>
                      <span className="block truncate text-[12.5px] text-[#8e8e94]">{r.role}</span>
                    </span>
                    <span className="self-center font-mono text-[11px] text-[#77777e]">{r.dates.replace(' - ', ' → ')}</span>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="mt-4">
          <div className={`${darkCard} p-5`}>
            <div className="flex items-center justify-between">
              <p className="text-[14px] text-white">Numbers I stand behind</p>
              <span className="rounded-[7px] bg-white/[0.07] px-2 py-1 text-[11px] text-[#bdbdc3]">From the work</span>
            </div>
            <ul className="mt-4 grid grid-cols-2 gap-3">
              {STATS.map((s) => (
                <li key={s.label} className="rounded-[12px] bg-white/[0.04] p-3.5">
                  <p className="text-[30px] font-light leading-none tracking-[-0.04em] text-white">
                    <CountUp value={s.value} />
                  </p>
                  <p className="mt-2 text-[12px] leading-snug text-[#a0a0a7]">{s.label}</p>
                  <p className="mt-1 font-mono text-[10.5px] text-[#66666d]">{s.company}</p>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
