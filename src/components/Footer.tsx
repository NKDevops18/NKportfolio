import { ArrowUp, Github, Linkedin, Mail } from 'lucide-react';
import { PORTFOLIO_CONFIG } from '../data/portfolioData';

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#0B0B0B] border-t border-[#333333] text-[#FFFFFF] py-12">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="text-center md:text-left">
          <p className="font-heading text-base font-semibold tracking-[0.16em] uppercase text-[#FFFFFF]">
            NITHISH KUMAR J.
          </p>
          <p className="font-mono text-xs text-[#6B6B6B] mt-1">
            &ldquo;{PORTFOLIO_CONFIG.tagline}&rdquo;
          </p>
        </div>

        <div className="flex items-center gap-5">
          <a
            href={PORTFOLIO_CONFIG.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="p-2 rounded-md border border-[#333333] text-[#D9D9D9] hover:text-[#FFFFFF] hover:border-[#6B6B6B] hover:bg-[#1A1A1A] transition-colors"
          >
            <Linkedin className="w-4 h-4" />
          </a>
          <a
            href={PORTFOLIO_CONFIG.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="p-2 rounded-md border border-[#333333] text-[#D9D9D9] hover:text-[#FFFFFF] hover:border-[#6B6B6B] hover:bg-[#1A1A1A] transition-colors"
          >
            <Github className="w-4 h-4" />
          </a>
          <a
            href={`mailto:${PORTFOLIO_CONFIG.email}`}
            aria-label="Email"
            className="p-2 rounded-md border border-[#333333] text-[#D9D9D9] hover:text-[#FFFFFF] hover:border-[#6B6B6B] hover:bg-[#1A1A1A] transition-colors"
          >
            <Mail className="w-4 h-4" />
          </a>
        </div>

        <div className="flex items-center gap-4">
          <p className="text-xs text-[#6B6B6B]">
            &copy; 2026 Nithish Kumar J. All Rights Reserved.
          </p>
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="p-2.5 rounded-md border border-[#6B6B6B] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#0B0B0B] hover:border-[#FFFFFF] transition-colors cursor-pointer"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </div>
      </div>
    </footer>
  );
}
