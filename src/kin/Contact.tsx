import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy } from 'lucide-react';
import { EMAIL, GITHUB, LINKEDIN, PHONE } from '../data';
import { useBustPose } from '../stage';
import { Reveal, Tag, darkCard } from './Work';

const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false });

export default function Contact() {
  const ref = useRef<HTMLElement>(null);
  // settle back to a calm bust, as in the hero. On phones the section is one screen tall,
  // so the pose sits at its top (reached at the end of the page) and frames the head
  // between the two-line title and the panel.
  const phone = typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches;
  useBustPose('contact', ref, phone ? 0 : 0.35, phone ? { x: 0, y: 0, z: 2.15, turn: 0 } : { x: 0, y: -0.02, z: 0.75, turn: 0 });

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
    <section id="contact" ref={ref} className="relative flex min-h-[100svh] flex-col justify-end px-4 pb-5 pt-[46svh] sm:px-8 lg:pb-14 lg:pt-[46vh]">
      {/* phone: the bookend in two lines at the top, as the hero opens, above the head */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[11svh] z-0 text-center lg:hidden">
        <motion.p
          initial={{ opacity: 0, letterSpacing: '0.3em' }}
          whileInView={{ opacity: 1, letterSpacing: '0.04em' }}
          viewport={{ once: false, amount: 0.6 }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          className="font-pixel text-[min(23vw,19svh)] leading-[0.9] text-[#b6b6bb]"
        >
          LET&apos;S
          <br />
          TALK
        </motion.p>
      </div>
      {/* desktop: bookend to the hero line, drawn under the bust */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-[58vh] z-0 hidden justify-center overflow-hidden lg:flex"
      >
        <motion.p
          initial={{ opacity: 0, letterSpacing: '0.3em' }}
          whileInView={{ opacity: 1, letterSpacing: '0.02em' }}
          viewport={{ once: false, amount: 0.6 }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          className="origin-center scale-x-[1.16] whitespace-nowrap font-pixel text-[14vw] leading-none text-[#b6b6bb]"
        >
          LET&apos;S TALK
        </motion.p>
      </div>

      {/* phone: one compact panel, four even buttons, only the details the buttons do not repeat */}
      <Reveal className="relative z-[2] mx-auto w-full max-w-[520px] lg:hidden">
        <div className="rounded-[18px] border border-white/[0.08] bg-[#0b0b0d]/[0.92] p-4">
          <div className="flex items-center justify-between gap-3">
            <Tag>Contact</Tag>
            <span className="font-mono text-[11.5px] text-[#bdbdc3]">
              Bengaluru · {time} <span className="text-[#66666d]">IST</span>
            </span>
          </div>
          <h2 className="mt-3 text-[clamp(19px,5.6vw,23px)] leading-[1.15] tracking-[-0.02em] text-white">
            Building something?
            <span className="block text-[#8e8e94]">If I&apos;d be useful, write to me.</span>
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-2 text-[14px]">
            <a href={`mailto:${EMAIL}`} className="flex h-11 items-center justify-center rounded-[10px] bg-lime font-medium text-black active:opacity-85">
              Email me
            </a>
            <button type="button" onClick={copy} aria-live="polite" className="flex h-11 items-center justify-center gap-2 rounded-[10px] bg-[#1c1c1f] text-white active:bg-[#2a2a2e]">
              {copied ? <Check size={15} strokeWidth={2} className="text-lime" /> : <Copy size={15} strokeWidth={1.8} />}
              {copied ? 'Copied' : 'Copy email'}
            </button>
            <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className="flex h-11 items-center justify-center rounded-[10px] bg-[#1c1c1f] text-white active:bg-[#2a2a2e]">
              LinkedIn ↗
            </a>
            <a href={GITHUB} target="_blank" rel="noopener noreferrer" className="flex h-11 items-center justify-center rounded-[10px] bg-[#1c1c1f] text-white active:bg-[#2a2a2e]">
              GitHub ↗
            </a>
          </div>
          <a href={`tel:${PHONE.replace(/\s/g, '')}`} className="mt-3 flex items-center justify-between border-t border-white/[0.07] pt-3 text-[13px]">
            <span className="text-[#8e8e94]">Phone</span>
            <span className="text-white">{PHONE}</span>
          </a>
        </div>
      </Reveal>

      <div className="relative z-[2] hidden items-end gap-10 lg:grid lg:grid-cols-[1fr_340px]">
        <Reveal className="xl:[text-shadow:0_0_14px_#000,0_0_28px_#000,0_0_3px_#000] max-w-[560px] rounded-[16px] bg-[#0b0b0d]/90 p-5 xl:bg-transparent xl:p-0">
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
    </section>
  );
}
