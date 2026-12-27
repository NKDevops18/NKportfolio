import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PORTFOLIO_CONFIG } from '../data/portfolioData';

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Experience', href: '#experience' },
  { label: 'Projects', href: '#projects' },
  { label: 'Certifications', href: '#certifications' },
  { label: 'Contact', href: '#contact' },
];

interface NavbarProps {
  visible?: boolean;
}

export function Navbar({ visible = true }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const onScroll = () => {
      const currentY = window.scrollY;
      setIsScrolled(currentY > 24);
      if (currentY > 120 && currentY > lastScrollY) {
        setIsHidden(true);
      } else {
        setIsHidden(false);
      }
      lastScrollY = currentY;

      const sections = NAV_LINKS.map((l) => l.href.slice(1));
      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i]);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 140) {
            setActiveSection(sections[i]);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-700 ${
        !visible
          ? 'opacity-0 pointer-events-none -translate-y-2'
          : isHidden
            ? '-translate-y-full opacity-100'
            : 'translate-y-0 opacity-100'
      } ${
        isScrolled
          ? 'bg-[#071D16]/90 backdrop-blur-md border-b border-[#174D38] py-3.5 shadow-sm'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10 flex items-center justify-between">
        <a
          href="#home"
          className="flex items-center gap-3 group focus:outline-none"
          aria-label="Nithish Kumar J Home"
        >
          <span className="w-9 h-9 rounded-md border border-[#5EBE97]/60 bg-[#0E3B2E] flex items-center justify-center font-mono text-sm font-medium text-[#D6F7E8] group-hover:bg-[#2E7D5B] group-hover:border-[#5EBE97] transition-colors">
            {PORTFOLIO_CONFIG.monogram}
          </span>
          <span className="font-heading text-sm sm:text-base font-semibold tracking-[0.14em] text-[#D6F7E8] uppercase">
            NITHISH KUMAR J.
          </span>
        </a>

        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.href.slice(1);
            return (
              <a
                key={link.href}
                href={link.href}
                className={`relative text-sm font-medium transition-colors duration-200 ${
                  isActive
                    ? 'text-[#5EBE97] font-semibold'
                    : 'text-[#D6F7E8]/80 hover:text-[#5EBE97]'
                }`}
              >
                {link.label}
                <span
                  className={`absolute -bottom-1.5 left-0 h-[1.5px] bg-[#5EBE97] transition-all duration-300 ${
                    isActive ? 'w-full' : 'w-0'
                  }`}
                />
              </a>
            );
          })}
          <a
            href="#contact"
            className="ml-2 px-5 py-2.5 rounded-md bg-[#2E7D5B] text-[#D6F7E8] border border-[#5EBE97]/40 text-sm font-medium hover:bg-[#5EBE97] hover:text-[#071D16] hover:border-[#5EBE97] transition-all duration-200"
          >
            Let&apos;s Connect
          </a>
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden p-2 rounded-md border border-[#174D38] text-[#D6F7E8] hover:border-[#5EBE97] hover:bg-[#0E3B2E] transition-colors"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      <div
        className={`lg:hidden overflow-hidden transition-all duration-300 bg-[#071D16]/95 backdrop-blur-lg border-b border-[#174D38] ${
          mobileOpen ? 'max-h-[460px] opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <nav className="px-6 py-6 flex flex-col gap-4" aria-label="Mobile">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.href.slice(1);
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`text-base font-medium py-1 transition-colors ${
                  isActive ? 'text-[#5EBE97] font-semibold' : 'text-[#D6F7E8]/80 hover:text-[#5EBE97]'
                }`}
              >
                {link.label}
              </a>
            );
          })}
          <a
            href="#contact"
            onClick={() => setMobileOpen(false)}
            className="mt-2 inline-flex justify-center px-5 py-3 rounded-md bg-[#2E7D5B] text-[#D6F7E8] border border-[#5EBE97]/40 text-sm font-semibold hover:bg-[#5EBE97] hover:text-[#071D16] transition-colors"
          >
            Let&apos;s Connect
          </a>
        </nav>
      </div>
    </header>
  );
}
