import FadeIn from '../components/FadeIn';
import { CREDENTIALS, EMAIL, GITHUB, LINKEDIN, PHONE } from '../data';

export default function Contact() {
  return (
    <>
      <footer id="contact" className="scroll-mt-14 border-t border-line bg-black px-5 sm:px-6 pt-20 sm:pt-28 pb-10">
        <div className="mx-auto max-w-6xl">
          <FadeIn y={30}>
            <p className="ui-mono text-accent">[connect]</p>
            <h2 className="mt-4 max-w-4xl text-[clamp(2rem,5.5vw,3.75rem)] font-light leading-[1.04] tracking-[-0.045em] text-white">
              Building something?
              <br />
              <span className="text-[#8c8c8c]">If I&apos;d be useful, </span><span className="font-serif italic tracking-[-0.01em]">write to me.</span>
            </h2>
            <div className="mt-8 flex flex-wrap gap-3">
              <a className="btn-solid" href={`mailto:${EMAIL}`}>
                Email me
              </a>
              <a className="btn-line" href={LINKEDIN} target="_blank" rel="noopener noreferrer">
                LinkedIn <span aria-hidden="true">↗</span>
              </a>
              <a className="btn-line" href={GITHUB} target="_blank" rel="noopener noreferrer">
                GitHub <span aria-hidden="true">↗</span>
              </a>
            </div>
          </FadeIn>

          <dl className="ui-mono mt-16 grid gap-x-10 gap-y-6 border-t border-line pt-8 text-[12px] sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-muted">[mail]</dt>
              <dd className="mt-2 normal-case">
                <a href={`mailto:${EMAIL}`} className="break-all text-white hover:opacity-70 transition-opacity duration-300">
                  {EMAIL}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-muted">[phone]</dt>
              <dd className="mt-2">
                <a href={`tel:${PHONE.replace(/\s/g, '')}`} className="text-white hover:opacity-70 transition-opacity duration-300">
                  {PHONE}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-muted">[based]</dt>
              <dd className="mt-2 text-white">Bengaluru, India</dd>
            </div>
            <div>
              <dt className="text-muted">[credentials]</dt>
              {CREDENTIALS.map((c) => (
                <dd key={c} className="mt-2 normal-case leading-relaxed text-[#bdbdbd]">
                  {c}
                </dd>
              ))}
            </div>
          </dl>

          <div className="ui-mono mt-14 flex items-center justify-between gap-4 border-t border-line pt-6 text-[11px] text-muted">
            <span>Daksh Jain / Builder</span>
            <a href="#top" className="transition-colors duration-300 hover:text-white">
              Back to top ↑
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
