import FadeIn from '../components/FadeIn';
import { PROJECTS, type Project } from '../data';

function Visual({ project }: { project: Project }) {
  return (
    <div className="dot-panel flex min-h-[300px] flex-col justify-center gap-4 rounded-2xl border border-line p-4 sm:p-8">
      {project.image && (
        <figure className="overflow-hidden rounded-xl border border-line bg-[#0f0f0f]">
          <div className="flex items-center gap-2 border-b border-line px-3 py-2">
            <span className="h-[7px] w-[7px] rounded-full bg-[#333]" aria-hidden="true" />
            <span className="truncate font-mono text-[11px] text-muted">
              {project.live?.replace('https://', '')}
            </span>
          </div>
          <img
            src={`${import.meta.env.BASE_URL}${project.image.src}`}
            alt={project.image.alt}
            loading="lazy"
            width={1280}
            height={800}
            className="block h-auto w-full"
          />
        </figure>
      )}
      <div className={`grid gap-3 ${project.cards.length > 2 ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2'}`}>
        {project.cards.map((c) => (
          <div key={c.label} className="rounded-xl border border-line bg-card/95 p-4">
            <p className="ui-mono text-[10px] sm:text-[11px] text-muted">{c.label}</p>
            <p className="mt-2 text-[22px] sm:text-[26px] font-light leading-none tracking-[-0.03em] text-white">
              {c.value}
            </p>
            {c.note && <p className="mt-2 text-[12px] text-[#7a7a7a]">{c.note}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Projects() {
  return (
    <section id="projects" className="scroll-mt-14 border-t border-line bg-black px-5 sm:px-6 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <FadeIn y={30} className="mb-10 sm:mb-14">
          <p className="ui-mono text-accent">[projects]</p>
          <h2 className="mt-4 text-[clamp(2rem,5.5vw,3.75rem)] font-light leading-[1.04] tracking-[-0.045em] text-white">
            Things I <span className="font-serif italic tracking-[-0.01em]">shipped.</span>
          </h2>
        </FadeIn>

        <div className="space-y-6 sm:space-y-8">
          {PROJECTS.map((p, i) => (
            <FadeIn key={p.number} y={30}>
              <article className="grid items-center gap-8 border-t border-line pt-8 sm:pt-10 md:grid-cols-2 md:gap-12">
                <div className={i % 2 === 1 ? 'md:order-2' : ''}>
                  <p className="ui-mono text-[12px] text-muted">
                    <span className="text-accent">{p.number}</span> / {p.category}
                  </p>
                  <h3 className="mt-3 text-[26px] sm:text-[32px] font-light leading-[1.1] tracking-[-0.035em] text-white">
                    {p.name}
                  </h3>
                  <p className="mt-4 text-[15px] sm:text-[16px] leading-relaxed text-[#a8a8a8]">{p.description}</p>
                  <p className="mt-4 text-[15px] sm:text-[16px] leading-relaxed text-white">{p.impact}</p>
                  <ul className="mt-5 flex flex-wrap gap-[6px]">
                    {p.tech.map((t) => (
                      <li key={t} className="ui-mono bg-chip px-[9px] py-[5px] text-[11px] text-[#cfcfcf]">
                        {t}
                      </li>
                    ))}
                  </ul>
                  {(p.live || p.github) && (
                    <div className="mt-6 flex flex-wrap gap-3">
                      {p.live && (
                        <a className="btn-solid" href={p.live} target="_blank" rel="noopener noreferrer">
                          Live demo <span aria-hidden="true">↗</span>
                        </a>
                      )}
                      {p.github && (
                        <a className="btn-line" href={p.github} target="_blank" rel="noopener noreferrer">
                          GitHub <span aria-hidden="true">↗</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
                <div className={i % 2 === 1 ? 'md:order-1' : ''}>
                  <Visual project={p} />
                </div>
              </article>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
