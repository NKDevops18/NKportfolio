import { GraduationCap } from 'lucide-react';
import { EDUCATION } from '../data/portfolioData';
import { RevealOnScroll } from './RevealOnScroll';

export function EducationSection() {
  return (
    <section id="education" className="py-24 lg:py-32 bg-[#071D16] text-[#D6F7E8]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <RevealOnScroll>
          <div className="flex items-center gap-3 mb-4">
            <span className="h-[1px] w-8 bg-[#5EBE97]" />
            <span className="font-mono text-xs tracking-[0.2em] uppercase text-[#5EBE97] font-medium">
              Education
            </span>
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#D6F7E8] mb-14">
            My Academic Journey
          </h2>
        </RevealOnScroll>

        <div className="relative border-l border-[#174D38] pl-6 sm:pl-10 space-y-8">
          {EDUCATION.map((edu, idx) => (
            <RevealOnScroll key={edu.id} delayMs={idx * 90}>
              <div className="glass-card relative p-7 sm:p-9 rounded-2xl hover:border-[#5EBE97]/60 transition-colors shadow-sm">
                <span
                  className="absolute -left-[33px] sm:-left-[49px] top-9 w-4 h-4 rounded-full bg-[#071D16] border-2 border-[#5EBE97]"
                  aria-hidden="true"
                />

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#174D38]">
                  <div>
                    <div className="inline-flex items-center gap-2 text-[#5EBE97] font-mono text-xs uppercase tracking-widest mb-2">
                      <GraduationCap className="w-4 h-4 text-[#5EBE97]" />
                      <span>{edu.status}</span>
                    </div>
                    <h3 className="font-heading text-2xl font-bold text-[#D6F7E8]">
                      {edu.degree}
                    </h3>
                    <p className="text-base text-[#D6F7E8]/85 mt-1 font-medium">
                      {edu.institution}
                    </p>
                  </div>

                  <span className="self-start md:self-center px-3.5 py-1.5 rounded-md bg-[#071D16] border border-[#174D38] font-mono text-xs text-[#D6F7E8]">
                    {edu.period}
                  </span>
                </div>

                <ul className="mt-5 space-y-2.5">
                  {edu.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-[#D6F7E8]/75"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#5EBE97] mt-2 shrink-0" />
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
