import FadeIn from '../components/FadeIn';
import { ROLES } from '../data';

export default function Log() {
  return (
    <section id="log" className="scroll-mt-14 border-t border-line bg-black px-5 sm:px-6 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl">
        {/* Worked inside: Wealthcore-style name row */}
        <FadeIn y={20}>
          <p className="ui-mono text-center text-[11px] text-muted">[worked inside]</p>
          <ul className="mx-auto mt-6 flex max-w-4xl flex-wrap items-center justify-center gap-x-8 gap-y-3 sm:gap-x-10">
            {ROLES.map((r) => (
              <li key={r.company} className="text-[17px] sm:text-[19px] font-normal tracking-[-0.02em] text-[#6f6f6f]">
                {r.company}
              </li>
            ))}
          </ul>
        </FadeIn>

        <FadeIn y={30} className="mt-20 sm:mt-28 mb-10 sm:mb-14">
          <p className="ui-mono text-accent">[log]</p>
          <h2 className="mt-4 text-[clamp(2rem,5.5vw,3.75rem)] font-light leading-[1.04] tracking-[-0.045em] text-white">
            Seven startups,
            <br />
            <span className="text-[#8c8c8c]">from the </span><span className="font-serif italic tracking-[-0.01em]">inside.</span>
          </h2>
        </FadeIn>

        <ol>
          {ROLES.map((r, i) => (
            <FadeIn key={r.company} as="li" y={24} delay={Math.min(i * 0.04, 0.2)}>
              <article className="grid gap-4 border-t border-line py-8 sm:py-10 md:grid-cols-[180px_1fr_220px] md:gap-10">
                <div className="ui-mono flex items-baseline justify-between gap-4 text-[12px] text-muted md:flex-col md:justify-start md:gap-2">
                  <span>{r.dates}</span>
                  <span className="text-[#555]">{String(i + 1).padStart(2, '0')}</span>
                </div>

                <div>
                  <h3 className="text-[20px] sm:text-[22px] font-normal leading-snug tracking-[-0.02em] text-white">
                    {r.company}
                    <span className="text-muted"> / {r.role}</span>
                  </h3>
                  <p className="mt-3 max-w-2xl text-[15px] sm:text-[16px] leading-relaxed text-[#a8a8a8]">{r.summary}</p>
                </div>

                {r.stat ? (
                  <div className="self-start rounded-xl border border-line bg-card p-5">
                    <p className="ui-mono text-[11px] text-muted">{r.stat.label}</p>
                    <p className="mt-2 text-[36px] font-light leading-none tracking-[-0.04em] text-white">{r.stat.value}</p>
                  </div>
                ) : (
                  <div className="hidden md:block" />
                )}
              </article>
            </FadeIn>
          ))}
        </ol>
      </div>
    </section>
  );
}
