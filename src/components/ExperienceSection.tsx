import { Briefcase, Calendar, CheckCircle2, MapPin } from 'lucide-react';
import { EXPERIENCES } from '../data/portfolioData';
import { RevealOnScroll } from './RevealOnScroll';

export function ExperienceSection() {
  return (
    <section id="experience" className="py-24 lg:py-32 bg-[#0E3B2E] text-[#D6F7E8]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <RevealOnScroll>
          <div className="flex items-center gap-3 mb-4">
            <span className="h-[1px] w-8 bg-[#5EBE97]" />
            <span className="font-mono text-xs tracking-[0.2em] uppercase text-[#5EBE97]">
              Experience
            </span>
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#D6F7E8] mb-14">
            Where Learning Meets Industry
          </h2>
        </RevealOnScroll>

        <div className="relative border-l border-[#174D38] pl-6 sm:pl-10 space-y-10">
          {EXPERIENCES.map((exp, idx) => (
            <RevealOnScroll key={exp.id} delayMs={idx * 100}>
              <div className="relative p-7 sm:p-9 rounded-2xl bg-[#071D16] border border-[#174D38] hover:border-[#5EBE97]/60 transition-colors shadow-lg">
                <span
                  className="absolute -left-[33px] sm:-left-[49px] top-9 w-4 h-4 rounded-full bg-[#0E3B2E] border-2 border-[#5EBE97]"
                  aria-hidden="true"
                />

                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#174D38]">
                  <div>
                    <div className="inline-flex items-center gap-2 text-[#5EBE97] font-mono text-xs uppercase tracking-widest mb-2">
                      <Briefcase className="w-3.5 h-3.5 text-[#5EBE97]" />
                      <span>{exp.position}</span>
                    </div>
                    <h3 className="font-heading text-2xl sm:text-3xl font-bold text-[#D6F7E8]">
                      {exp.company}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#0E3B2E] border border-[#174D38] text-[#D6F7E8]">
                      <MapPin className="w-3.5 h-3.5 text-[#5EBE97]" />
                      {exp.location}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#0E3B2E] border border-[#2E7D5B] text-[#D6F7E8] font-mono text-xs">
                      <Calendar className="w-3.5 h-3.5 text-[#5EBE97]" />
                      {exp.duration}
                    </span>
                  </div>
                </div>

                <p className="mt-6 text-[#D6F7E8]/85 leading-relaxed text-base">
                  {exp.description}
                </p>

                <div className="mt-6">
                  <h4 className="font-mono text-xs uppercase tracking-[0.18em] text-[#5EBE97] mb-4">
                    Key Responsibilities &amp; Exposure
                  </h4>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {exp.responsibilities.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-[#D6F7E8]/90"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#5EBE97] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
