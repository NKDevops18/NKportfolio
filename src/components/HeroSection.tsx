import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowUpRight, Github, Linkedin, Mail } from 'lucide-react';
import { PORTFOLIO_CONFIG } from '../data/portfolioData';
import { ParticlePortraitCanvas } from './ParticlePortraitCanvas';

const SESSION_KEY = 'nk_intro_played';
const SOURCE_WORD = 'NITHISH KUMAR'; // 13 chars (including space)
const TARGET_WORD = 'PORTFOLIO'; // 9 chars

interface HeroSectionProps {
  onRevealNavbar: () => void;
}

export function shouldSkipHeroIntro(): boolean {
  if (typeof window === 'undefined') return true;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return true;
  try {
    return window.sessionStorage.getItem(SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function HeroSection({ onRevealNavbar }: HeroSectionProps) {
  const skipOnMount = useRef(shouldSkipHeroIntro()).current;
  const [introActive, setIntroActive] = useState(!skipOnMount);
  const [finalReady, setFinalReady] = useState(skipOnMount);

  const sectionRef = useRef<HTMLElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const stageWordRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const glyphRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const targetTitleRef = useRef<HTMLHeadingElement>(null);
  const metaBlockRef = useRef<HTMLDivElement>(null);
  const particleProgressRef = useRef<number>(skipOnMount ? 1 : 0);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const markIntroPlayed = useCallback(() => {
    try {
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, []);

  const handleSkipIntro = useCallback(() => {
    if (timelineRef.current) {
      timelineRef.current.kill();
      timelineRef.current = null;
    }
    particleProgressRef.current = 1;
    markIntroPlayed();
    onRevealNavbar();
    setIntroActive(false);
    setFinalReady(true);

    if (metaBlockRef.current) {
      gsap.set(metaBlockRef.current, { opacity: 1, y: 0, clearProps: 'transform' });
    }
    if (targetTitleRef.current) {
      gsap.set(targetTitleRef.current, { opacity: 1, clearProps: 'transform' });
    }
  }, [markIntroPlayed, onRevealNavbar]);

  useEffect(() => {
    if (skipOnMount) {
      particleProgressRef.current = 1;
      onRevealNavbar();
      return;
    }

    const section = sectionRef.current;
    const dot = dotRef.current;
    const stageWord = stageWordRef.current;
    const targetTitle = targetTitleRef.current;
    const metaBlock = metaBlockRef.current;
    const glow = glowRef.current;

    if (!section || !dot || !stageWord || !targetTitle || !metaBlock) return;

    const chars = SOURCE_WORD.split('');
    const targetChars = TARGET_WORD.split('');
    const progressProxy = { value: 0 };

    const ctx = gsap.context(() => {
      // Initial resting elements hidden cleanly until Stage 4
      gsap.set(targetTitle, { opacity: 0 });
      gsap.set(metaBlock, { opacity: 0, y: 20 });
      gsap.set(dot, { opacity: 1, scale: 1, y: '-48vh', x: 0 });
      gsap.set(stageWord, { opacity: 1, x: 0, y: 0, scale: 1 });
      if (glow) gsap.set(glow, { opacity: 0.45, scale: 0.8 });

      // Set initial glyph text & hidden tumbled states
      chars.forEach((ch, i) => {
        const slot = slotRefs.current[i];
        const glyph = glyphRefs.current[i];
        if (glyph) glyph.textContent = ch === ' ' ? '\u00A0' : ch;
        if (slot) {
          gsap.set(slot, {
            opacity: 0,
            x: (Math.random() - 0.5) * 40,
            y: (Math.random() - 0.5) * 40,
            scale: 0.12,
            rotationX: (Math.random() > 0.5 ? 1 : -1) * (200 + Math.random() * 200),
            rotationY: (Math.random() - 0.5) * 320,
            rotationZ: (Math.random() - 0.5) * 180,
            transformPerspective: 1000,
          });
        }
      });

      const tl = gsap.timeline({
        onComplete: () => {
          particleProgressRef.current = 1;
          markIntroPlayed();
          onRevealNavbar();
          setIntroActive(false);
          setFinalReady(true);
          gsap.set(targetTitle, { opacity: 1 });
          gsap.set(metaBlock, { opacity: 1, y: 0 });
        },
      });
      timelineRef.current = tl;

      // STAGE 1 (0.0s - 1.0s): Glowing white dot drops from top and bounces to centre
      tl.to(dot, {
        y: 0,
        duration: 1.0,
        ease: 'bounce.out',
      });
      if (glow) {
        tl.to(
          glow,
          { opacity: 0.95, scale: 1.05, duration: 0.9, ease: 'power2.out' },
          0.15
        );
      }

      // STAGE 2 (1.0s - 3.05s): Letters burst out from the dot, tumble in 3D, settle as "NITHISH KUMAR"
      tl.to(
        dot,
        {
          scale: 2.8,
          opacity: 0,
          duration: 0.45,
          ease: 'power2.out',
        },
        1.0
      );

      chars.forEach((_, i) => {
        const slot = slotRefs.current[i];
        if (!slot) return;
        const startAt = 1.06 + i * 0.085;
        tl.to(
          slot,
          {
            opacity: 1,
            x: 0,
            y: 0,
            scale: 1,
            rotationX: 0,
            rotationY: 0,
            rotationZ: 0,
            duration: 0.95,
            ease: 'back.out(1.25)',
          },
          startAt
        );
      });

      // STAGE 3 (3.35s - 5.1s): Flip & morph left-to-right into "PORTFOLIO"
      const flipStart = 3.35;
      chars.forEach((_, i) => {
        const slot = slotRefs.current[i];
        const glyph = glyphRefs.current[i];
        if (!slot || !glyph) return;

        const isKept = i < targetChars.length;
        const t = flipStart + i * 0.095;

        tl.to(
          slot,
          {
            rotationX: 90,
            duration: 0.19,
            ease: 'power2.in',
            onComplete: () => {
              if (isKept) {
                glyph.textContent = targetChars[i];
              }
            },
          },
          t
        );

        if (isKept) {
          tl.fromTo(
            slot,
            { rotationX: -90 },
            {
              rotationX: 0,
              duration: 0.34,
              ease: 'power2.out',
            },
            t + 0.19
          );
        } else {
          // Collapse trailing letters (U M A R) cleanly so "PORTFOLIO" centers itself
          tl.to(
            slot,
            {
              opacity: 0,
              overflow: 'hidden',
              width: 0,
              padding: 0,
              margin: 0,
              duration: 0.3,
              ease: 'power2.inOut',
            },
            t + 0.18
          );
        }
      });

      // STAGE 4 (5.15s - 6.1s): Slide "PORTFOLIO" smoothly into its resting lower-left hero slot
      tl.to(
        stageWord,
        {
          duration: 0.95,
          ease: 'power3.inOut',
          x: () => {
            const wordRect = stageWord.getBoundingClientRect();
            const targetRect = targetTitle.getBoundingClientRect();
            return targetRect.left + targetRect.width / 2 - (wordRect.left + wordRect.width / 2);
          },
          y: () => {
            const wordRect = stageWord.getBoundingClientRect();
            const targetRect = targetTitle.getBoundingClientRect();
            return targetRect.top + targetRect.height / 2 - (wordRect.top + wordRect.height / 2);
          },
          scale: () => {
            const targetStyle = window.getComputedStyle(targetTitle);
            const wordStyle = window.getComputedStyle(stageWord);
            const targetFs = parseFloat(targetStyle.fontSize) || 72;
            const wordFs = parseFloat(wordStyle.fontSize) || 72;
            return targetFs / wordFs;
          },
        },
        5.15
      );

      // Reveal navbar at Stage 4
      tl.call(() => onRevealNavbar(), [], 5.35);

      // Reveal subtitle, Contact pill, and existing links below PORTFOLIO
      tl.to(
        metaBlock,
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          ease: 'power3.out',
        },
        5.65
      );

      // STAGE 5 (5.4s - 7.9s): Swirl particles into B&W dotted portrait
      tl.to(
        progressProxy,
        {
          value: 1,
          duration: 2.5,
          ease: 'power2.inOut',
          onUpdate: () => {
            particleProgressRef.current = progressProxy.value;
          },
        },
        5.4
      );
      if (glow) {
        tl.to(
          glow,
          {
            opacity: 0.5,
            scale: 1,
            duration: 1.8,
            ease: 'power2.out',
          },
          5.6
        );
      }

      // Cross-hand-off cleanly from flying stage word to real semantic <h1>
      tl.to(targetTitle, { opacity: 1, duration: 0.01 }, 6.1);
      tl.to(stageWord, { opacity: 0, duration: 0.01 }, 6.11);
    }, section);

    return () => {
      timelineRef.current = null;
      ctx.revert();
    };
  }, [skipOnMount, markIntroPlayed, onRevealNavbar]);

  const introChars = SOURCE_WORD.split('');

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative min-h-[100svh] w-full overflow-hidden bg-[#050507] flex flex-col justify-between pt-20 md:pt-0"
    >
      {/* Soft centred radial spotlight glow */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(255,255,255,0.11) 0%, rgba(217,217,217,0.04) 32%, rgba(5,5,7,0) 68%)',
        }}
      />

      {/* Skip intro pill (visible only while intro plays) */}
      {introActive && (
        <button
          type="button"
          onClick={handleSkipIntro}
          className="fixed bottom-6 right-6 z-[60] px-4 py-2 rounded-full border border-[#333333] bg-[#0B0B0B]/80 backdrop-blur-md text-xs font-mono tracking-[0.14em] uppercase text-[#D9D9D9] hover:text-[#FFFFFF] hover:border-[#6B6B6B] transition-colors cursor-pointer"
          aria-label="Skip intro animation"
        >
          Skip intro
        </button>
      )}

      {/* Intro Stage Overlay (dot + 3D tumbling wordmark) */}
      {introActive && (
        <div
          className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-hidden"
          aria-hidden="true"
        >
          {/* Dropping & bouncing glowing white dot */}
          <div
            ref={dotRef}
            className="hero-dot-glow opacity-0 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#FFFFFF]"
          />

          {/* Centered wordmark that bursts out, morphs, and glides to bottom-left */}
          <div
            ref={stageWordRef}
            className="absolute flex items-center justify-center whitespace-nowrap select-none"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(2.35rem, 8.2vw, 7.2rem)',
              lineHeight: 0.95,
              letterSpacing: '-0.02em',
              perspective: '1200px',
              transformStyle: 'preserve-3d',
            }}
          >
            {introChars.map((ch, idx) => (
              <span
                key={idx}
                ref={(el) => {
                  slotRefs.current[idx] = el;
                }}
                className="inline-block opacity-0 shrink-0 overflow-visible origin-center"
                style={{
                  transformStyle: 'preserve-3d',
                  display: 'inline-flex',
                  justifyContent: 'center',
                }}
              >
                <span
                  ref={(el) => {
                    glyphRefs.current[idx] = el;
                  }}
                  className="hero-gradient-text uppercase inline-block"
                >
                  {ch === ' ' ? '\u00A0' : ch}
                </span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Particle Portrait Layer:
          - Mobile (< 768px): top, aligned right
          - Desktop (>= 768px): bottom-right, width ~40% of screen */}
      <div className="relative md:absolute md:right-2 lg:right-8 md:bottom-0 z-10 w-[82vw] max-w-[350px] h-[46svh] ml-auto mr-0 mt-2 md:mt-0 md:w-[41vw] md:max-w-[620px] md:min-w-[340px] md:h-[88vh]">
        <ParticlePortraitCanvas
          imageSrc={PORTFOLIO_CONFIG.profileImage}
          progressRef={particleProgressRef}
        />
      </div>

      {/* Hero Foreground Text Block:
          - Desktop: left side, lower portion, max-width leaves portrait clear
          - Mobile: cleanly below the top-right portrait */}
      <div className="pointer-events-none relative z-20 w-full max-w-7xl mx-auto px-6 lg:px-12 pb-12 md:pb-16 lg:pb-20 mt-auto flex flex-col justify-end md:min-h-[100svh]">
        <div className="pointer-events-auto w-full md:max-w-[58%] lg:max-w-[57%]">
          <h1
            ref={targetTitleRef}
            className="inline-block hero-gradient-text uppercase select-none tracking-[-0.02em] leading-[0.92]"
            style={{
              fontSize: 'clamp(3rem, 8.6vw, 7.2rem)',
              opacity: finalReady ? 1 : 0,
            }}
          >
            {TARGET_WORD}
          </h1>

          <div
            ref={metaBlockRef}
            className="mt-5 md:mt-6"
            style={{ opacity: finalReady ? 1 : 0 }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
              <p className="text-sm sm:text-base md:text-lg text-[#D9D9D9] font-medium tracking-[0.01em]">
                Nithish Kumar J <span className="text-[#6B6B6B] mx-1.5">&middot;</span> Cloud &amp; DevOps Engineer
              </p>

              <a
                href="#contact"
                className="self-start sm:self-auto inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-[#FFFFFF] text-[#0B0B0B] border border-[#FFFFFF] text-sm font-semibold hover:bg-[#D9D9D9] hover:border-[#D9D9D9] transition-colors shadow-sm"
              >
                Contact
              </a>
            </div>

            {/* Preserve all existing hero navigation & social links unobtrusively */}
            <div className="mt-7 pt-5 border-t border-[#333333]/80 flex flex-wrap items-center gap-x-6 gap-y-3 max-w-xl">
              <a
                href="#projects"
                className="inline-flex items-center gap-1.5 text-sm text-[#D9D9D9] hover:text-[#FFFFFF] transition-colors font-medium"
              >
                <span>Explore My Work</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
              <a
                href={PORTFOLIO_CONFIG.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-[#D9D9D9]/80 hover:text-[#FFFFFF] transition-colors"
              >
                <Linkedin className="w-4 h-4" />
                <span>LinkedIn</span>
              </a>
              <a
                href={PORTFOLIO_CONFIG.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-[#D9D9D9]/80 hover:text-[#FFFFFF] transition-colors"
              >
                <Github className="w-4 h-4" />
                <span>GitHub</span>
              </a>
              <a
                href={`mailto:${PORTFOLIO_CONFIG.email}`}
                className="inline-flex items-center gap-1.5 text-sm text-[#D9D9D9]/80 hover:text-[#FFFFFF] transition-colors"
              >
                <Mail className="w-4 h-4" />
                <span>Email</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle seamless bottom fade into About section (#1A1A1A) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 z-10"
        style={{
          background:
            'linear-gradient(to bottom, rgba(5,5,7,0) 0%, rgba(5,5,7,0.65) 55%, rgba(26,26,26,0.95) 100%)',
        }}
      />
    </section>
  );
}
