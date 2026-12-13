import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LayoutGrid, X } from 'lucide-react';
import { EMAIL, LINKEDIN } from '../data';

const LINKS = [
  { label: 'Work', href: '#work' },
  { label: 'Projects', href: '#projects' },
  { label: 'Contact', href: '#contact' },
];

const fmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

// Floating pill, after Kin's: menu, live Bengaluru time, status, links, actions.
export default function PillNav() {
  const [now, setNow] = useState(() => fmt.format(new Date()));
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const t = window.setInterval(() => setNow(fmt.format(new Date())), 1000);
    return () => window.clearInterval(t);
  }, []);

  return (
    <div className="fixed inset-x-0 top-3 z-50 flex justify-center px-3 sm:top-4">
      <nav className="relative flex items-center gap-1 rounded-[14px] border border-white/10 bg-[#161618]/80 p-[5px] text-[13px] text-[#d6d6da] shadow-[0_10px_40px_-12px_rgba(0,0,0,0.6)] backdrop-blur-xl">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-white/[0.07] transition-colors hover:bg-white/[0.12]"
        >
          {open ? <X size={15} strokeWidth={1.8} /> : <LayoutGrid size={15} strokeWidth={1.8} />}
        </button>
        <span className="px-2 font-mono text-[12.5px] tabular-nums text-white" title="Bengaluru time">
          {now}
        </span>
        <span className="hidden items-center gap-2 border-l border-white/10 px-3 sm:flex">
          <span className="relative flex h-[6px] w-[6px]">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime opacity-60" />
            <span className="relative inline-flex h-[6px] w-[6px] rounded-full bg-lime" />
          </span>
          Daksh is building
        </span>
        <span className="hidden items-center gap-1 border-l border-white/10 pl-2 md:flex">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="rounded-[8px] px-2.5 py-1.5 transition-colors hover:bg-white/[0.07] hover:text-white">
              {l.label}
            </a>
          ))}
        </span>
        <a
          href={LINKEDIN}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-1 hidden rounded-[9px] bg-white/[0.1] px-3 py-[7px] text-white transition-colors hover:bg-white/[0.16] sm:inline-block"
        >
          LinkedIn
        </a>
        <a
          href={`mailto:${EMAIL}`}
          className="ml-1 rounded-[9px] bg-lime px-3 py-[7px] font-medium text-black transition-opacity hover:opacity-85"
        >
          Let&apos;s talk
        </a>

        <AnimatePresence>
          {open && (
            <motion.div
              key="menu"
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="absolute left-0 top-[calc(100%+8px)] w-[220px] rounded-[14px] border border-white/10 bg-[#161618]/95 p-2 backdrop-blur-xl"
            >
              {[{ label: 'Top', href: '#top' }, ...LINKS].map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-[9px] px-3 py-2.5 text-[14px] text-[#d6d6da] transition-colors hover:bg-white/[0.07] hover:text-white"
                >
                  {l.label}
                </a>
              ))}
              <a
                href={LINKEDIN}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-[9px] px-3 py-2.5 text-[14px] text-[#d6d6da] transition-colors hover:bg-white/[0.07] hover:text-white sm:hidden"
              >
                LinkedIn
              </a>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </div>
  );
}
