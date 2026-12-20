import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowUpRight, Github, Linkedin, Mail } from 'lucide-react';
import { PORTFOLIO_CONFIG } from '../data/portfolioData';

gsap.registerPlugin(ScrollTrigger);

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const portraitWrapRef = useRef<HTMLDivElement>(null);
  const portraitImgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.from('.hero-badge', { y: 16, opacity: 0, duration: 0.6 })
        .from('.hero-word', { y: 28, opacity: 0, duration: 0.65, stagger: 0.05 }, '-=0.35')
        .from('.hero-desc', { y: 20, opacity: 0, duration: 0.65 }, '-=0.35')
        .from('.hero-cta', { y: 16, opacity: 0, duration: 0.55, stagger: 0.1 }, '-=0.35')
        .fromTo(
          portraitWrapRef.current,
          { clipPath: 'inset(12% 0% 12% 0% round 16px)', opacity: 0 },
          { clipPath: 'inset(0% 0% 0% 0% round 16px)', opacity: 1, duration: 0.9 },
          '-=0.7'
        )
        .fromTo(
          portraitImgRef.current,
          { scale: 1.08 },
          { scale: 1, duration: 1.0 },
          '<'
        );

      // Scroll-linked hero exit
      gsap.to(headingRef.current, {
        y: -48,
        opacity: 0.25,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.to(portraitWrapRef.current, {
        scale: 0.94,
        y: 28,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const headingWords = ['Building', 'the', 'Future', 'Through'];
  const goldWords = ['Cloud,', 'Code', '&', 'Innovation.'];

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative min-h-screen flex items-center pt-28 pb-20 overflow-hidden bg-transparent"
    >
      <div className="relative max-w-7xl mx-auto px-6 lg:px-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          <div className="lg:col-span-7 space-y-7">
            <div className="hero-badge inline-flex items-center gap-3 px-3.5 py-1.5 rounded-full border border-[#343D32]/15 bg-[#EAE8DD]/80">
              <span className="w-2 h-2 rounded-full bg-[#C5A46D]" />
              <span className="font-mono text-xs tracking-[0.18em] text-[#343D32] uppercase">
                HELLO, I&apos;M NITHISH KUMAR J
              </span>
            </div>

            <h1
              ref={headingRef}
              className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] text-[#343D32]"
            >
              {headingWords.map((word, i) => (
                <span key={i} className="hero-word inline-block mr-[0.26em]">
                  {word}
                </span>
              ))}
              {goldWords.map((word, i) => (
                <span key={i} className="hero-word inline-block mr-[0.26em] text-[#C5A46D]">
                  {word}
                </span>
              ))}
            </h1>

            <p className="hero-desc text-base sm:text-lg text-[#777B70] leading-relaxed max-w-2xl">
              I&apos;m an Electronics and Communication Engineering student passionate
              about Cloud Computing, DevOps, automation, and emerging technologies. I
              enjoy transforming ideas into practical solutions through continuous
              learning and hands-on experimentation.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <a
                href="#projects"
                className="hero-cta inline-flex items-center gap-2 px-6 py-3.5 rounded-md bg-[#343D32] text-[#F4F1E8] font-semibold text-sm border border-[#343D32] hover:border-[#C5A46D] hover:text-[#C5A46D] transition-all duration-200 shadow-sm"
              >
                Explore My Work
                <ArrowUpRight className="w-4 h-4" />
              </a>
              <a
                href="#contact"
                className="hero-cta inline-flex items-center gap-2 px-6 py-3.5 rounded-md border border-[#343D32]/25 text-[#343D32] font-medium text-sm hover:border-[#C5A46D] hover:bg-[#EAE8DD] transition-all duration-200"
              >
                Let&apos;s Connect
              </a>
            </div>

            <div className="hero-cta flex items-center gap-6 pt-3 border-t border-[#343D32]/10 max-w-md">
              <a
                href={PORTFOLIO_CONFIG.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-[#777B70] hover:text-[#343D32] transition-colors"
              >
                <Linkedin className="w-4 h-4" />
                <span>LinkedIn</span>
              </a>
              <a
                href={PORTFOLIO_CONFIG.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-[#777B70] hover:text-[#343D32] transition-colors"
              >
                <Github className="w-4 h-4" />
                <span>GitHub</span>
              </a>
              <a
                href={`mailto:${PORTFOLIO_CONFIG.email}`}
                className="inline-flex items-center gap-2 text-sm text-[#777B70] hover:text-[#343D32] transition-colors"
              >
                <Mail className="w-4 h-4" />
                <span>Email</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative w-72 h-72 sm:w-88 sm:h-88 lg:w-[400px] lg:h-[400px] flex items-center justify-center">
              <div
                className="absolute inset-3 rounded-2xl border border-[#A3A98B]/40 bg-[#EAE8DD]/60"
                aria-hidden="true"
              />
              <div
                ref={portraitWrapRef}
                className="relative w-60 h-60 sm:w-72 sm:h-72 lg:w-80 lg:h-80 rounded-2xl overflow-hidden border-2 border-[#C5A46D] bg-[#EAE8DD] shadow-xl"
              >
                <img
                  ref={portraitImgRef}
                  src={PORTFOLIO_CONFIG.profileImage}
                  alt="Nithish Kumar J — Cloud & DevOps Enthusiast"
                  className="w-full h-full object-cover object-top select-none"
                  draggable={false}
                  onContextMenu={(e) => e.preventDefault()}
                  loading="eager"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16 flex justify-center">
          <a
            href="#about"
            className="inline-flex flex-col items-center gap-2 text-[#777B70] hover:text-[#343D32] transition-colors group"
            aria-label="Scroll to About section"
          >
            <span className="font-mono text-[11px] tracking-[0.2em] uppercase">
              Scroll
            </span>
            <ArrowDown className="w-4 h-4 group-hover:translate-y-1 transition-transform" />
          </a>
        </div>
      </div>
    </section>
  );
}
