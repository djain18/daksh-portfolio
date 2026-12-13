import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import BrandMark from '../components/BrandMark';
import { EMAIL } from '../data';

const LINKS = [
  { label: 'Work', href: '#log' },
  { label: 'Projects', href: '#projects' },
  { label: 'Contact', href: '#contact' },
];

// Appears once the hero has scrolled away, so the way back is always one tap.
export default function TopBar() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const hero = document.getElementById('top');
    if (!hero) return;
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting), { threshold: 0.08 });
    io.observe(hero);
    return () => io.disconnect();
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.header
          initial={{ y: -64, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -64, opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.25, 0.1, 0.25, 1] }}
          className="fixed inset-x-0 top-0 z-50 border-b border-line bg-black/75 backdrop-blur-md"
        >
          <nav className="ui-mono mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-5 sm:px-6">
            <a href="#top" className="flex items-center gap-[10px] text-white" aria-label="Back to top">
              <BrandMark size={26} />
              <span className="hidden text-[13px] sm:inline">Daksh Jain</span>
            </a>
            <div className="flex items-center gap-4 sm:gap-6">
              {LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  className="py-2 text-[12px] text-muted transition-colors duration-300 hover:text-white"
                >
                  {l.label}
                </a>
              ))}
              <a
                href={`mailto:${EMAIL}`}
                className="rounded-md bg-white px-3 py-[7px] text-[12px] text-black transition-opacity duration-300 hover:opacity-80"
              >
                Email
              </a>
            </div>
          </nav>
        </motion.header>
      )}
    </AnimatePresence>
  );
}
