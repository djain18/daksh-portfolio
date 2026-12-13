import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { EMAIL } from '../data';

const LINKS = [
  { label: 'Work', href: '#work' },
  { label: 'Projects', href: '#projects' },
  { label: 'Contact', href: '#contact' },
];

// Floating pill: name, three links, one action. On phones the links fold into a menu.
export default function PillNav() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed inset-x-0 top-3 z-50 flex justify-center px-3 sm:top-4">
      <nav className="relative flex items-center gap-1 rounded-[14px] border border-white/10 bg-[#161618]/80 p-[5px] text-[13px] text-[#cfcfd4] shadow-[0_10px_40px_-12px_rgba(0,0,0,0.6)] backdrop-blur-xl">
        <a href="#top" className="rounded-[9px] px-3 py-[7px] font-medium tracking-[-0.01em] text-white transition-colors hover:bg-white/[0.07]">
          Daksh Jain
        </a>
        <span className="mx-1 hidden h-4 w-px bg-white/10 md:block" aria-hidden="true" />
        <span className="hidden items-center md:flex">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="rounded-[8px] px-3 py-[7px] transition-colors hover:bg-white/[0.07] hover:text-white">
              {l.label}
            </a>
          ))}
        </span>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-white/[0.07] transition-colors hover:bg-white/[0.12] md:hidden"
        >
          {open ? <X size={15} strokeWidth={1.8} /> : <Menu size={15} strokeWidth={1.8} />}
        </button>
        <a
          href={`mailto:${EMAIL}`}
          className="ml-1 rounded-[9px] bg-lime px-3.5 py-[7px] font-medium text-black transition-opacity hover:opacity-85"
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
              className="absolute inset-x-0 top-[calc(100%+8px)] rounded-[14px] border border-white/10 bg-[#161618]/95 p-2 backdrop-blur-xl md:hidden"
            >
              {LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-[9px] px-3 py-2.5 text-[14px] text-[#d6d6da] transition-colors hover:bg-white/[0.07] hover:text-white"
                >
                  {l.label}
                </a>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </div>
  );
}
