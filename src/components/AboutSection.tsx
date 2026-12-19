import { ABOUT_BLOCKS } from '../data/portfolioData';
import { RevealOnScroll } from './RevealOnScroll';

export function AboutSection() {
  return (
    <section id="about" className="py-24 lg:py-32 bg-[#EAE8DD] text-[#30352F]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <RevealOnScroll>
          <div className="flex items-center gap-3 mb-4">
            <span className="h-[1px] w-8 bg-[#C5A46D]" />
            <span className="font-mono text-xs tracking-[0.2em] uppercase text-[#C5A46D] font-medium">
              About
            </span>
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#343D32] mb-12">
            A Little About Me
          </h2>
        </RevealOnScroll>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <RevealOnScroll className="lg:col-span-7 space-y-5 text-base sm:text-lg leading-relaxed text-[#30352F]/85">
            <p>
              I&apos;m <strong className="font-semibold text-[#343D32]">Nithish Kumar J</strong>,
              a third-year Electronics and Communication Engineering student with a
              growing interest in Cloud Computing and DevOps Engineering.
            </p>
            <p>
              My journey revolves around understanding how technology works, exploring
              new tools, and developing practical technical skills.
            </p>
            <p>
              Alongside my academic background, I&apos;ve gained initial industry exposure
              through an internship in sensor manufacturing and testing.
            </p>
            <p>
              Currently, I&apos;m strengthening my knowledge in Linux, Python, Networking,
              AWS, Cloud Infrastructure, and DevOps practices.
            </p>
            <p className="font-medium text-[#343D32]">
              I believe in learning by building, experimenting, and consistently
              improving.
            </p>
          </RevealOnScroll>

          <div className="lg:col-span-5 space-y-4">
            {ABOUT_BLOCKS.map((block, idx) => (
              <RevealOnScroll key={block.index} delayMs={idx * 90}>
                <div className="glass-card p-6 rounded-xl hover:border-[#C5A46D]/60 transition-colors shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-xs tracking-[0.18em] text-[#C5A46D] font-semibold">
                      {block.index} — {block.label.toUpperCase()}
                    </span>
                  </div>
                  <h3 className="font-heading text-lg font-semibold text-[#343D32]">
                    {block.title}
                  </h3>
                  <p className="text-sm text-[#777B70] mt-1">{block.subtitle}</p>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
