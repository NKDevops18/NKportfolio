import { Award, ExternalLink } from 'lucide-react';
import { CERTIFICATIONS } from '../data/portfolioData';
import { RevealOnScroll } from './RevealOnScroll';

export function CertificationsSection() {
  return (
    <section
      id="certifications"
      className="py-24 lg:py-32 bg-[#F4F1E8] text-[#30352F]"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <RevealOnScroll>
          <div className="flex items-center gap-3 mb-4">
            <span className="h-[1px] w-8 bg-[#C5A46D]" />
            <span className="font-mono text-xs tracking-[0.2em] uppercase text-[#C5A46D] font-medium">
              Certifications &amp; Achievements
            </span>
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#343D32] mb-14">
            Learning Never Stops
          </h2>
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CERTIFICATIONS.map((cert, idx) => (
            <RevealOnScroll key={cert.id} delayMs={idx * 70}>
              <div className="glass-card h-full p-6 rounded-xl hover:border-[#C5A46D]/60 transition-colors flex flex-col justify-between shadow-sm">
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="w-9 h-9 rounded-lg bg-[#EAE8DD] border border-[#343D32]/15 flex items-center justify-center">
                      <Award className="w-4 h-4 text-[#C5A46D]" />
                    </div>
                    <span
                      className={`font-mono text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                        cert.status === 'Completed'
                          ? 'border-[#343D32] text-[#F4F1E8] bg-[#343D32]'
                          : 'border-[#343D32]/15 text-[#777B70] bg-[#EAE8DD]/70'
                      }`}
                    >
                      {cert.status}
                    </span>
                  </div>

                  <h3 className="font-heading text-lg font-semibold text-[#343D32]">
                    {cert.title}
                  </h3>
                  <p className="text-sm text-[#777B70] mt-1">{cert.organization}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#343D32]/10 flex items-center justify-between text-xs">
                  <span className="font-mono text-[#777B70]">{cert.date}</span>
                  {cert.credentialUrl ? (
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#343D32] hover:text-[#C5A46D]"
                    >
                      <span>Credential</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <span className="font-mono text-[#777B70]/70">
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
