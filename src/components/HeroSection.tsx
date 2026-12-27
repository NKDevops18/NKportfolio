import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { PORTFOLIO_CONFIG } from '../data/portfolioData';
import { ColorParticlePortrait } from './ColorParticlePortrait';
import { NeuralParticleCanvas } from './NeuralParticleCanvas';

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
  const dotRef = useRef<HTMLDivElement>(null);
  const stageWordRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const glyphRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const bgTitleRef = useRef<HTMLDivElement>(null);
  const metaBlockRef = useRef<HTMLDivElement>(null);
  const portraitProgressRef = useRef<number>(skipOnMount ? 1 : 0);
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
    portraitProgressRef.current = 1;
    markIntroPlayed();
    onRevealNavbar();
    setIntroActive(false);
    setFinalReady(true);

    if (bgTitleRef.current) {
      gsap.set(bgTitleRef.current, { opacity: 1, scale: 1, clearProps: 'transform' });
    }
    if (metaBlockRef.current) {
      gsap.set(metaBlockRef.current, { opacity: 1, y: 0, clearProps: 'transform' });
    }
  }, [markIntroPlayed, onRevealNavbar]);

  useEffect(() => {
    if (skipOnMount) {
      portraitProgressRef.current = 1;
      onRevealNavbar();
      return;
    }

    const section = sectionRef.current;
    const dot = dotRef.current;
    const stageWord = stageWordRef.current;
    const bgTitle = bgTitleRef.current;
    const metaBlock = metaBlockRef.current;

    if (!section || !dot || !stageWord || !bgTitle || !metaBlock) return;

    const chars = SOURCE_WORD.split('');
    const targetChars = TARGET_WORD.split('');
    const progressProxy = { value: 0 };

    const ctx = gsap.context(() => {
      gsap.set(bgTitle, { opacity: 0, scale: 0.78 });
      gsap.set(metaBlock, { opacity: 0, y: 22 });
      gsap.set(dot, { opacity: 1, scale: 1, y: '-48vh', x: 0 });
      gsap.set(stageWord, { opacity: 1, x: 0, y: 0, scale: 1 });

      chars.forEach((ch, i) => {
        const slot = slotRefs.current[i];
        const glyph = glyphRefs.current[i];
        if (glyph) glyph.textContent = ch === ' ' ? '\u00A0' : ch;
        if (slot) {
          gsap.set(slot, {
            opacity: 0,
            x: (Math.random() - 0.5) * 44,
            y: (Math.random() - 0.5) * 44,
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
          portraitProgressRef.current = 1;
          markIntroPlayed();
          onRevealNavbar();
          setIntroActive(false);
          setFinalReady(true);
          gsap.set(bgTitle, { opacity: 1, scale: 1 });
          gsap.set(metaBlock, { opacity: 1, y: 0 });
        },
      });
      timelineRef.current = tl;

      // STAGE 1 (0.0s - 1.0s): Glowing emerald-mint dot drops from top & bounces to centre
      tl.to(dot, {
        y: 0,
        duration: 1.0,
        ease: 'bounce.out',
      });

      // STAGE 2 (1.0s - 2.95s): Cinzel letters fly out, tumble in 3D, settle as "NITHISH KUMAR"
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
        const startAt = 1.05 + i * 0.08;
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
            duration: 0.9,
            ease: 'back.out(1.25)',
          },
          startAt
        );
      });

      // STAGE 3 (3.25s - 5.0s): Cinzel letters flip & morph left-to-right into "PORTFOLIO"
      const flipStart = 3.25;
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
            duration: 0.18,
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
            t + 0.18
          );
        } else {
          tl.to(
            slot,
            {
              opacity: 0,
              overflow: 'hidden',
              width: 0,
              padding: 0,
              margin: 0,
              duration: 0.28,
              ease: 'power2.inOut',
            },
            t + 0.17
          );
        }
      });

      // STAGE 4 (5.05s - 6.15s): Reveal giant PORTFOLIO title BEHIND portrait & fade in navbar + bottom-left copy
      tl.to(
        stageWord,
        {
          duration: 0.85,
          ease: 'power3.inOut',
          scale: 2.0,
          y: () => {
            const wordRect = stageWord.getBoundingClientRect();
            const bgRect = bgTitle.getBoundingClientRect();
            return bgRect.top + bgRect.height / 2 - (wordRect.top + wordRect.height / 2);
          },
          opacity: 0,
        },
        5.05
      );

      tl.to(
        bgTitle,
        {
          opacity: 1,
          scale: 1,
          duration: 1.0,
          ease: 'power3.out',
        },
        5.2
      );

      tl.call(() => onRevealNavbar(), [], 5.3);

      tl.to(
        metaBlock,
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power3.out',
        },
        5.7
      );

      // STAGE 5 (5.3s - 11.3s): Slow 6-second smooth ease-in-out particle formation -> sharp natural-color photo
      tl.to(
        progressProxy,
        {
          value: 1,
          duration: 6.0,
          ease: 'power2.inOut',
          onUpdate: () => {
            portraitProgressRef.current = progressProxy.value;
          },
        },
        5.3
      );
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
      className="relative min-h-[100svh] w-full overflow-hidden bg-[#071D16] flex flex-col justify-end"
    >
      {/* LAYER 0: Soft Midnight Emerald edge glows on LEFT and RIGHT */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 38% 58% at 0% 42%, rgba(94, 190, 151, 0.24) 0%, rgba(46, 125, 91, 0.08) 48%, rgba(7, 29, 22, 0) 76%), radial-gradient(ellipse 38% 58% at 100% 42%, rgba(94, 190, 151, 0.24) 0%, rgba(46, 125, 91, 0.08) 48%, rgba(7, 29, 22, 0) 76%), radial-gradient(circle at 50% 40%, rgba(14, 59, 46, 0.55) 0%, rgba(7, 29, 22, 0) 68%)',
        }}
      />

      {/* LAYER 1: Emerald 3D background dots ONLY (no connecting lines) */}
      <div className="pointer-events-none absolute inset-0 z-[1]" aria-hidden="true">
        <NeuralParticleCanvas />
      </div>

      {/* Skip intro pill (visible only while intro plays) */}
      {introActive && (
        <button
          type="button"
          onClick={handleSkipIntro}
          className="fixed bottom-6 right-6 z-[60] px-4 py-2 rounded-full border border-[#174D38] bg-[#071D16]/85 backdrop-blur-md text-xs font-body tracking-[0.12em] uppercase text-[#D6F7E8] hover:bg-[#2E7D5B] hover:border-[#5EBE97] transition-colors cursor-pointer"
          aria-label="Skip intro animation"
        >
          Skip intro
        </button>
      )}

      {/* Intro Stage Overlay (dot + Cinzel 3D tumbling wordmark) */}
      {introActive && (
        <div
          className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center overflow-hidden"
          aria-hidden="true"
        >
          <div
            ref={dotRef}
            className="hero-dot-glow opacity-0 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#D6F7E8]"
          />

          <div
            ref={stageWordRef}
            className="absolute flex items-center justify-center whitespace-nowrap select-none px-4"
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(1.75rem, 6.2vw, 5.4rem)',
              lineHeight: 1,
              letterSpacing: '0.06em',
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

      {/* LAYER 2 (z-10): Giant PORTFOLIO title BEHIND centred photo */}
      <div
        ref={bgTitleRef}
        className="pointer-events-none absolute inset-x-0 top-[18%] sm:top-[16%] md:top-[14%] lg:top-[13%] z-10 flex justify-center overflow-hidden select-none px-[2.5vw]"
        style={{ opacity: finalReady ? 1 : 0 }}
      >
        <h1
          className="portfolio-bg-text uppercase whitespace-nowrap text-center w-full"
          style={{
            fontSize: 'clamp(4.2rem, 23vw, 29rem)',
          }}
        >
          {TARGET_WORD}
        </h1>
      </div>

      {/* LAYER 3 (z-20): Natural-colour emerald blazer transparent cutout IN FRONT of PORTFOLIO, bottom-right corner, slightly larger */}
      <div className="pointer-events-none absolute right-0 bottom-0 z-20 flex justify-end items-end w-[94vw] sm:w-[78vw] md:w-[50vw] max-w-[920px] h-[60svh] sm:h-[68svh] md:h-[86vh] lg:h-[88vh] md:max-h-[calc(100svh-76px)]">
        <ColorParticlePortrait
          imageSrc={PORTFOLIO_CONFIG.profileColorCutout}
          progressRef={portraitProgressRef}
        />
      </div>

      {/* Subtle bottom gradient scrim so bottom-left copy reads sharply (taller on mobile over shirt) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-56 md:h-32 z-[25]"
        style={{
          background:
            'linear-gradient(to bottom, rgba(7, 29, 22, 0) 0%, rgba(7, 29, 22, 0.82) 52%, rgba(14, 59, 46, 0.98) 100%)',
        }}
      />

      {/* LAYER 4 (z-30): Bottom-left Name, Role & Contact button (always clear of face) */}
      <div className="relative z-30 w-full max-w-[1600px] mx-auto px-6 lg:px-12 pb-8 sm:pb-10 lg:pb-12">
        <div
          ref={metaBlockRef}
          className="max-w-sm sm:max-w-md"
          style={{ opacity: finalReady ? 1 : 0 }}
        >
          <p className="font-heading text-xl sm:text-2xl lg:text-3xl font-bold tracking-[0.06em] text-[#D6F7E8] uppercase leading-tight drop-shadow-sm">
            Nithish Kumar J
          </p>
          <p className="font-body text-xs sm:text-sm lg:text-base text-[#5EBE97] font-medium tracking-[0.02em] mt-1.5">
            Aspiring Cloud &amp; DevOps Engineer
          </p>
          <div className="mt-5 pt-4 border-t border-[#174D38]/80 max-w-xs">
            <p className="font-heading text-base sm:text-lg lg:text-xl font-bold tracking-[0.06em] text-[#D6F7E8] uppercase leading-tight drop-shadow-sm">
              RUDIX DIGITAL LAB
            </p>
            <p className="font-body text-xs sm:text-sm text-[#5EBE97] font-medium tracking-[0.02em] mt-1">
              HEB-Head of Ebook
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
