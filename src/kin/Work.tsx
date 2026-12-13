import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import CountUp from '../components/CountUp';
import { ROLES, type Area, type Role } from '../data';
import { useBustPose } from '../stage';

const EASE = [0.22, 1, 0.36, 1] as const;
const FILTERS: { key: 'all' | Area; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'growth', label: 'Growth' },
  { key: 'ops', label: 'Ops' },
  { key: 'ai', label: 'AI' },
];

// solid, not frosted: a backdrop blur over the live canvas is recomputed every frame
export const darkCard = 'rounded-[16px] border border-white/[0.08] bg-[#121214]/[0.94]';

export function Reveal({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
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

// every role on one month axis, from the first start to now
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const monthOf = (s: string) => {
  const [m, y] = s.trim().split(' ');
  return Number(y) * 12 + MON.indexOf(m);
};
const today = new Date();
const NOW = Math.max(today.getFullYear() * 12 + today.getMonth(), 2026 * 12 + 11);
const spanOf = (r: Role) => {
  const [a, b] = r.dates.split(' - ');
  return [monthOf(a), b.trim() === 'Now' ? NOW : monthOf(b)] as const;
};
const FIRST = Math.min(...ROLES.map((r) => spanOf(r)[0]));
const MONTHS = NOW - FIRST + 1;
const pct = (m: number) => `${((m - FIRST) / MONTHS) * 100}%`;
const YEARS = Array.from({ length: Math.floor(NOW / 12) - Math.floor(FIRST / 12) }, (_, k) => (Math.floor(FIRST / 12) + k + 1) * 12);

function Axis() {
  return (
    <div className="relative mt-4 h-4 font-mono text-[10px] text-[#66666d]" aria-hidden="true">
      <span className="absolute left-0">
        {MON[FIRST % 12]} &apos;{String(Math.floor(FIRST / 12)).slice(2)}
      </span>
      {YEARS.map((y) => (
        <span key={y} className="absolute -translate-x-1/2 before:absolute before:-bottom-[5px] before:left-1/2 before:h-[4px] before:w-px before:bg-white/20" style={{ left: pct(y) }}>
          {y / 12}
        </span>
      ))}
      <span className="absolute right-0 text-lime">Now</span>
    </div>
  );
}

function RoleRow({ r, open, onToggle, index }: { r: Role; open: boolean; onToggle: () => void; index: number }) {
  const [s, e] = spanOf(r);
  const now = r.dates.includes('Now');
  return (
    <motion.li
      layout
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 8 }}
      transition={{ duration: 0.35, ease: EASE }}
      className="border-t border-white/[0.07] first:border-t-0"
    >
      <button type="button" onClick={onToggle} aria-expanded={open} className="group block w-full py-3 text-left">
        <span className="flex items-start justify-between gap-3">
          <span className="min-w-0">
            <span className="flex items-center gap-2 text-[14.5px] text-white">
              {r.company}
              {now && <span className="rounded-[6px] bg-lime px-1.5 py-[1px] text-[10.5px] font-medium text-black">Now</span>}
            </span>
            <span className={`block text-[12.5px] text-[#8e8e94] ${open ? '' : 'truncate'}`}>{r.role}</span>
          </span>
          <span className="flex shrink-0 items-center gap-2.5 pt-0.5">
            <span className="font-mono text-[11px] text-[#77777e]">{r.dates.replace(' - ', ' → ')}</span>
            <span
              className={`flex h-5 w-5 items-center justify-center rounded-[6px] transition-[transform,background-color] duration-300 ${open ? 'rotate-45 bg-white text-black' : 'bg-white/[0.07] text-[#bdbdc3] group-hover:bg-white/[0.14]'}`}
              aria-hidden="true"
            >
              <Plus size={12} strokeWidth={2.2} />
            </span>
          </span>
        </span>
        {/* where this role sits on the shared timeline */}
        <span className="relative mt-2.5 block h-[3px] rounded-full bg-white/[0.06]" aria-hidden="true">
          <motion.span
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 1 }}
            transition={{ duration: 0.8, delay: 0.1 + index * 0.06, ease: EASE }}
            style={{ left: pct(s), width: `${((e - s + 1) / MONTHS) * 100}%`, originX: 0 }}
            className={`absolute inset-y-0 rounded-full transition-colors duration-300 ${open || now ? 'bg-lime' : 'bg-white/30 group-hover:bg-white/60'}`}
          />
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="more"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="pb-4 pr-8">
              <p className="text-[13.5px] leading-relaxed text-[#c4c4ca]">{r.summary}</p>
              {r.points.length > 0 && (
                <ul className="mt-2 space-y-1.5">
                  {r.points.map((pt) => (
                    <li key={pt} className="flex gap-2 text-[12.5px] leading-relaxed text-[#8e8e94]">
                      <span className="mt-[8px] h-[3px] w-[3px] shrink-0 rounded-full bg-[#66666d]" aria-hidden="true" />
                      {pt}
                    </li>
                  ))}
                </ul>
              )}
              {r.stat && (
                <p className="mt-3 inline-flex items-baseline gap-2 rounded-[8px] bg-white/[0.05] px-2.5 py-1.5">
                  <span className="font-pixel text-[22px] leading-none text-lime">{r.stat.value}</span>
                  <span className="text-[12px] text-[#a0a0a7]">{r.stat.label}</span>
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
}

export default function Work() {
  const ref = useRef<HTMLElement>(null);
  // push into the face, face on the left (camera moves right)
  useBustPose('work-in', ref, 0.12, { x: 0.34, y: -0.04, z: -2.05, turn: 0.32 });
  useBustPose('work-hold', ref, 0.7, { x: 0.32, y: -0.06, z: -1.95, turn: 0.22 });
  // the bust bursts in the gap before Projects, so no text sits on the cloud
  useBustPose('burst', ref, 0.985, { x: 0, y: 0.1, z: 0.1, turn: 0, scatter: 1 });
  const [filter, setFilter] = useState<'all' | Area>('all');
  const [open, setOpen] = useState<string | null>(ROLES[0].company);
  const rows = ROLES.filter((r) => filter === 'all' || r.tags.includes(filter));

  return (
    <section id="work" ref={ref} className="relative z-[2] min-h-[180vh] scroll-mt-0 px-4 pb-24 pt-[38vh] sm:px-8 md:pt-[30vh]">
      <div className="ml-auto w-full max-w-[520px] md:mr-[4%]">
        <Reveal className="rounded-[16px] bg-[#0b0b0d]/90 p-4 xl:bg-transparent xl:p-0">
          <div className="flex flex-wrap items-center gap-3">
            <Tag>Work</Tag>
            <span className="text-[12px] text-[#8e8e94]">Seven startups since 2025</span>
          </div>
          <h2 className="mt-4 text-[clamp(1.6rem,3vw,2.3rem)] leading-[1.12] tracking-[-0.025em] text-white">
            Seven startups, from the inside.
            <span className="block text-[#8e8e94]">So when I build my own, I&apos;m not guessing.</span>
          </h2>
          <p className="mt-4 max-w-[440px] text-[15px] leading-relaxed text-[#a0a0a7]">
            Ops, growth and AI tooling inside early-stage companies, on purpose. Open a role to see what I did there.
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
            <Axis />
            <ul className="mt-2">
              <AnimatePresence initial={false} mode="popLayout">
                {rows.map((r, k) => (
                  <RoleRow
                    key={r.company}
                    r={r}
                    index={k}
                    open={open === r.company}
                    onToggle={() => setOpen(open === r.company ? null : r.company)}
                  />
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
            {/* a scoreboard in the pixel face of the page's big lines, columns split by hairlines */}
            <ul className="mt-5 grid grid-cols-2 gap-y-5 sm:grid-cols-4">
              {STATS.map((s, k) => (
                <li
                  key={s.label}
                  className={`min-w-0 px-3 first:pl-0 ${k % 2 ? 'border-l border-white/[0.08]' : ''} ${k === 2 ? 'pl-0 sm:border-l sm:border-white/[0.08] sm:pl-3' : ''}`}
                >
                  <p className="font-pixel text-[44px] leading-[0.85] text-white">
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
