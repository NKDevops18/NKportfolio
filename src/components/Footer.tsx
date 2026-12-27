import { ArrowUp, Github, Linkedin, Mail } from 'lucide-react';
import { PORTFOLIO_CONFIG } from '../data/portfolioData';

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#071D16] border-t border-[#174D38] text-[#D6F7E8] py-12">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="text-center md:text-left">
          <p className="font-heading text-base font-semibold tracking-[0.16em] uppercase text-[#D6F7E8]">
            NITHISH KUMAR J.
          </p>
          <p className="font-mono text-xs text-[#5EBE97] mt-1">
            &ldquo;{PORTFOLIO_CONFIG.tagline}&rdquo;
          </p>
        </div>

        <div className="flex items-center gap-5">
          <a
            href={PORTFOLIO_CONFIG.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="p-2 rounded-md border border-[#174D38] text-[#5EBE97] hover:text-[#D6F7E8] hover:border-[#5EBE97] hover:bg-[#0E3B2E] transition-colors"
          >
            <Linkedin className="w-4 h-4" />
          </a>
          <a
            href={PORTFOLIO_CONFIG.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="p-2 rounded-md border border-[#174D38] text-[#5EBE97] hover:text-[#D6F7E8] hover:border-[#5EBE97] hover:bg-[#0E3B2E] transition-colors"
          >
            <Github className="w-4 h-4" />
          </a>
          <a
            href={`mailto:${PORTFOLIO_CONFIG.email}`}
            aria-label="Email"
            className="p-2 rounded-md border border-[#174D38] text-[#5EBE97] hover:text-[#D6F7E8] hover:border-[#5EBE97] hover:bg-[#0E3B2E] transition-colors"
          >
            <Mail className="w-4 h-4" />
          </a>
        </div>

        <div className="flex items-center gap-4">
          <p className="text-xs text-[#D6F7E8]/65">
            &copy; 2026 Nithish Kumar J. All Rights Reserved.
          </p>
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="p-2.5 rounded-md border border-[#2E7D5B] bg-[#0E3B2E] text-[#5EBE97] hover:bg-[#2E7D5B] hover:text-[#D6F7E8] hover:border-[#5EBE97] transition-colors cursor-pointer"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </div>
      </div>
    </footer>
  );
}
