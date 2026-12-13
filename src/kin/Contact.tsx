import { useRef } from 'react';
import { CREDENTIALS, EMAIL, GITHUB, LINKEDIN, PHONE } from '../data';
import { useBustPose } from '../stage';
import { Reveal, Tag } from './Work';

export default function Contact() {
  const ref = useRef<HTMLElement>(null);
  // settle back to a calm, smaller bust
  useBustPose('contact', ref, 0.35, { x: 0, y: -0.02, z: 0.75, turn: 0 });

  return (
    <section id="contact" ref={ref} className="relative z-[2] flex min-h-[100svh] flex-col justify-end px-4 pb-8 pt-[50vh] sm:px-8">
      <div className="grid items-end gap-10 md:grid-cols-[1fr_auto]">
        <Reveal className="max-w-[560px] rounded-[16px] bg-black/75 p-4 backdrop-blur-md md:bg-transparent md:p-0 md:backdrop-blur-none">
          <Tag>Contact</Tag>
          <h2 className="mt-4 text-[clamp(1.8rem,3.6vw,2.8rem)] leading-[1.08] tracking-[-0.03em] text-white">
            Building something?
            <span className="block text-[#8e8e94]">If I&apos;d be useful, write to me.</span>
          </h2>
          <div className="mt-6 flex flex-wrap gap-2">
            <a href={`mailto:${EMAIL}`} className="rounded-[10px] bg-lime px-4 py-2.5 text-[14px] font-medium text-black transition-opacity hover:opacity-85">
              {EMAIL}
            </a>
            <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className="rounded-[10px] bg-white/[0.08] px-4 py-2.5 text-[14px] text-white backdrop-blur-md transition-colors hover:bg-white/[0.14]">
              LinkedIn ↗
            </a>
            <a href={GITHUB} target="_blank" rel="noopener noreferrer" className="rounded-[10px] bg-white/[0.08] px-4 py-2.5 text-[14px] text-white backdrop-blur-md transition-colors hover:bg-white/[0.14]">
              GitHub ↗
            </a>
          </div>
        </Reveal>
        <Reveal delay={0.1} className="rounded-[16px] bg-black/75 p-4 text-[13px] leading-relaxed text-[#a0a0a7] backdrop-blur-md md:bg-transparent md:p-0 md:text-right md:backdrop-blur-none">
          <p>
            <a href={`tel:${PHONE.replace(/\s/g, '')}`} className="text-white transition-opacity hover:opacity-70">
              {PHONE}
            </a>
          </p>
          <p>Bengaluru, India</p>
          {CREDENTIALS.map((c) => (
            <p key={c}>{c}</p>
          ))}
        </Reveal>
      </div>

      <footer className="mt-14 flex flex-col gap-2 rounded-[14px] border border-white/[0.08] bg-black/80 px-4 py-4 text-[11.5px] text-[#8a8a90] backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
        <span>Daksh Jain · Builder</span>
        <span>
          Head scan: &ldquo;Infinite, 3D Head Scan&rdquo; by Lee Perry-Smith,{' '}
          <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener noreferrer" className="underline decoration-[#444] underline-offset-2 hover:text-[#a0a0a7]">
            CC BY 3.0
          </a>
        </span>
        <a href="#top" className="transition-colors hover:text-white">
          Back to top ↑
        </a>
      </footer>
    </section>
  );
}
