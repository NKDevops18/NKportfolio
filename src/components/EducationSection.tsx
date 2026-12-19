import { GraduationCap } from 'lucide-react';
import { EDUCATION } from '../data/portfolioData';
import { RevealOnScroll } from './RevealOnScroll';

export function EducationSection() {
  return (
    <section id="education" className="py-24 lg:py-32 bg-[#EAE8DD] text-[#30352F]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <RevealOnScroll>
          <div className="flex items-center gap-3 mb-4">
            <span className="h-[1px] w-8 bg-[#C5A46D]" />
            <span className="font-mono text-xs tracking-[0.2em] uppercase text-[#C5A46D] font-medium">
              Education
            </span>
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#343D32] mb-14">
            My Academic Journey
          </h2>
        </RevealOnScroll>

        <div className="relative border-l border-[#C5A46D]/60 pl-6 sm:pl-10 space-y-8">
          {EDUCATION.map((edu, idx) => (
            <RevealOnScroll key={edu.id} delayMs={idx * 90}>
              <div className="glass-card relative p-7 sm:p-9 rounded-2xl shadow-sm">
                <span
                  className="absolute -left-[33px] sm:-left-[49px] top-9 w-4 h-4 rounded-full bg-[#EAE8DD] border-2 border-[#C5A46D]"
                  aria-hidden="true"
                />

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#343D32]/10">
                  <div>
                    <div className="inline-flex items-center gap-2 text-[#C5A46D] font-mono text-xs uppercase tracking-widest mb-2">
                      <GraduationCap className="w-4 h-4" />
                      <span>{edu.status}</span>
                    </div>
                    <h3 className="font-heading text-2xl font-bold text-[#343D32]">
                      {edu.degree}
                    </h3>
                    <p className="text-base text-[#30352F]/80 mt-1 font-medium">
                      {edu.institution}
                    </p>
                  </div>

                  <span className="self-start md:self-center px-3.5 py-1.5 rounded-md bg-[#F4F1E8] border border-[#343D32]/12 font-mono text-xs text-[#343D32]">
                    {edu.period}
                  </span>
                </div>

                <ul className="mt-5 space-y-2.5">
                  {edu.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-[#777B70]"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C5A46D] mt-2 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
