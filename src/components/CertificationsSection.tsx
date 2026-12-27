import { Award, ExternalLink } from 'lucide-react';
import { CERTIFICATIONS } from '../data/portfolioData';
import { RevealOnScroll } from './RevealOnScroll';

export function CertificationsSection() {
  return (
    <section
      id="certifications"
      className="py-24 lg:py-32 bg-[#1A1A1A] text-[#D9D9D9]"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <RevealOnScroll>
          <div className="flex items-center gap-3 mb-4">
            <span className="h-[1px] w-8 bg-[#6B6B6B]" />
            <span className="font-mono text-xs tracking-[0.2em] uppercase text-[#D9D9D9] font-medium">
              Certifications &amp; Achievements
            </span>
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#FFFFFF] mb-14">
            Learning Never Stops
          </h2>
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CERTIFICATIONS.map((cert, idx) => (
            <RevealOnScroll key={cert.id} delayMs={idx * 70}>
              <div className="glass-card bg-[#0B0B0B] h-full p-6 rounded-xl hover:border-[#6B6B6B] transition-colors flex flex-col justify-between shadow-sm">
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="w-9 h-9 rounded-lg bg-[#1A1A1A] border border-[#333333] flex items-center justify-center">
                      <Award className="w-4 h-4 text-[#FFFFFF]" />
                    </div>
                    <span
                      className={`font-mono text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                        cert.status === 'Completed'
                          ? 'border-[#FFFFFF] text-[#0B0B0B] bg-[#FFFFFF]'
                          : 'border-[#333333] text-[#D9D9D9]/75 bg-[#1A1A1A]'
                      }`}
                    >
                      {cert.status}
                    </span>
                  </div>

                  <h3 className="font-heading text-lg font-semibold text-[#FFFFFF]">
                    {cert.title}
                  </h3>
                  <p className="text-sm text-[#D9D9D9]/75 mt-1">{cert.organization}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#333333] flex items-center justify-between text-xs">
                  <span className="font-mono text-[#D9D9D9]/70">{cert.date}</span>
                  {cert.credentialUrl ? (
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#D9D9D9] hover:text-[#FFFFFF]"
                    >
                      <span>Credential</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <span className="font-mono text-[#6B6B6B]">
                      Link editable
                    </span>
                  )}
                </div>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
