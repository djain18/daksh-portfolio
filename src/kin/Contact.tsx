import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy } from 'lucide-react';
import { EMAIL, GITHUB, LINKEDIN, PHONE } from '../data';
import { useBustPose } from '../stage';
import { Reveal, Tag, darkCard } from './Work';

const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false });

export default function Contact() {
  const ref = useRef<HTMLElement>(null);
  // settle back to a calm bust, as in the hero
  useBustPose('contact', ref, 0.35, { x: 0, y: -0.02, z: 0.75, turn: 0 });

  const [time, setTime] = useState(() => clock.format(new Date()));
  useEffect(() => {
    const t = window.setInterval(() => setTime(clock.format(new Date())), 15000);
    return () => window.clearInterval(t);
  }, []);

  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <section id="contact" ref={ref} className="relative flex min-h-[100svh] flex-col justify-end px-4 pb-6 pt-[46vh] sm:px-8">
      {/* bookend to the hero line, drawn under the bust */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-[60vh] z-0 flex justify-center overflow-hidden sm:bottom-[58vh]"
      >
        <motion.p
          initial={{ opacity: 0, letterSpacing: '0.3em' }}
          whileInView={{ opacity: 1, letterSpacing: '0.02em' }}
          viewport={{ once: false, amount: 0.6 }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          className="whitespace-nowrap font-pixel text-[21vw] leading-none text-[#b6b6bb] sm:origin-center sm:scale-x-[1.16] sm:text-[14vw]"
        >
          LET&apos;S TALK
        </motion.p>
      </div>

      <div className="relative z-[2] grid items-end gap-4 md:grid-cols-[1fr_340px] md:gap-10">
        <Reveal className="max-w-[560px] rounded-[16px] bg-black/75 p-4 backdrop-blur-md md:bg-transparent md:p-0 md:backdrop-blur-none">
          <Tag>Contact</Tag>
          <h2 className="mt-4 text-[clamp(1.8rem,3.6vw,2.8rem)] leading-[1.08] tracking-[-0.03em] text-white">
            Building something?
            <span className="block text-[#8e8e94]">If I&apos;d be useful, write to me.</span>
          </h2>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <a href={`mailto:${EMAIL}`} className="rounded-[10px] bg-lime px-4 py-2.5 text-[14px] font-medium text-black transition-opacity hover:opacity-85">
              Email me
            </a>
            <button
              type="button"
              onClick={copy}
              className="flex items-center gap-2 rounded-[10px] bg-[#1c1c1f] px-3.5 py-2.5 text-[14px] text-white transition-colors hover:bg-[#2a2a2e]"
              aria-live="polite"
            >
              {copied ? <Check size={15} strokeWidth={2} className="text-lime" /> : <Copy size={15} strokeWidth={1.8} />}
              {copied ? 'Copied' : 'Copy email'}
            </button>
            <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className="rounded-[10px] bg-[#1c1c1f] px-3.5 py-2.5 text-[14px] text-white transition-colors hover:bg-[#2a2a2e]">
              LinkedIn ↗
            </a>
            <a href={GITHUB} target="_blank" rel="noopener noreferrer" className="rounded-[10px] bg-[#1c1c1f] px-3.5 py-2.5 text-[14px] text-white transition-colors hover:bg-[#2a2a2e]">
              GitHub ↗
            </a>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className={`${darkCard} p-5`}>
            <div className="flex items-baseline justify-between">
              <p className="text-[14px] text-white">Bengaluru</p>
              <p className="font-mono text-[12px] text-[#bdbdc3]">
                {time} <span className="text-[#66666d]">IST</span>
              </p>
            </div>
            <ul className="mt-4 space-y-3 text-[13px]">
              <li className="flex justify-between gap-4 border-t border-white/[0.07] pt-3">
                <span className="text-[#8e8e94]">Email</span>
                <a href={`mailto:${EMAIL}`} className="truncate text-white hover:opacity-75">
                  {EMAIL}
                </a>
              </li>
              <li className="flex justify-between gap-4 border-t border-white/[0.07] pt-3">
                <span className="text-[#8e8e94]">Phone</span>
                <a href={`tel:${PHONE.replace(/\s/g, '')}`} className="text-white hover:opacity-75">
                  {PHONE}
                </a>
              </li>
              <li className="flex justify-between gap-4 border-t border-white/[0.07] pt-3">
                <span className="shrink-0 text-[#8e8e94]">Studying</span>
                <span className="text-right text-white">BCA, Christ University (2024 to 2027)</span>
              </li>
            </ul>
          </div>
        </Reveal>
      </div>

      <p className="relative z-[2] mt-10 text-[10.5px] text-[#5c5c62]">
        3D head scan by Lee Perry-Smith,{' '}
        <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener noreferrer" className="hover:text-[#8e8e94]">
          CC BY 3.0
        </a>
      </p>
    </section>
  );
}
