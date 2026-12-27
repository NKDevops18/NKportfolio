import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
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
  const bgTitleRef = useRef<HTMLDivElement>(null);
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

    if (bgTitleRef.current) {
      gsap.set(bgTitleRef.current, { opacity: 1, scale: 1, clearProps: 'transform' });
    }
    if (metaBlockRef.current) {
      gsap.set(metaBlockRef.current, { opacity: 1, y: 0, clearProps: 'transform' });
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
    const bgTitle = bgTitleRef.current;
    const metaBlock = metaBlockRef.current;
    const glow = glowRef.current;

    if (!section || !dot || !stageWord || !bgTitle || !metaBlock) return;

    const chars = SOURCE_WORD.split('');
    const targetChars = TARGET_WORD.split('');
    const progressProxy = { value: 0 };

    const ctx = gsap.context(() => {
      gsap.set(bgTitle, { opacity: 0, scale: 0.72 });
      gsap.set(metaBlock, { opacity: 0, y: 24 });
      gsap.set(dot, { opacity: 1, scale: 1, y: '-48vh', x: 0 });
      gsap.set(stageWord, { opacity: 1, x: 0, y: 0, scale: 1 });
      if (glow) gsap.set(glow, { opacity: 0.45, scale: 0.8 });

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
          particleProgressRef.current = 1;
          markIntroPlayed();
          onRevealNavbar();
          setIntroActive(false);
          setFinalReady(true);
          gsap.set(bgTitle, { opacity: 1, scale: 1 });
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

      // STAGE 4 (5.05s - 6.2s): Scale up "PORTFOLIO" smoothly into the giant background title behind photo
      tl.to(
        stageWord,
        {
          duration: 0.85,
          ease: 'power3.inOut',
          scale: 2.15,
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

      // Reveal navbar at Stage 4
      tl.call(() => onRevealNavbar(), [], 5.3);

      // Reveal bottom-left Name, Role & Contact pill button
      tl.to(
        metaBlock,
        {
          opacity: 1,
          y: 0,
          duration: 0.78,
          ease: 'power3.out',
        },
        5.65
      );

      // STAGE 5 (5.3s - 7.9s): Swirl particles into the large transparent B&W portrait IN FRONT of PORTFOLIO
      tl.to(
        progressProxy,
        {
          value: 1,
          duration: 2.6,
          ease: 'power2.inOut',
          onUpdate: () => {
            particleProgressRef.current = progressProxy.value;
          },
        },
        5.3
      );

      if (glow) {
        tl.to(
          glow,
          {
            opacity: 0.52,
            scale: 1,
            duration: 1.8,
            ease: 'power2.out',
          },
          5.5
        );
      }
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
      {/* LAYER 0: Soft centred radial spotlight glow */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            'radial-gradient(circle at 50% 44%, rgba(255,255,255,0.10) 0%, rgba(217,217,217,0.035) 34%, rgba(5,5,7,0) 70%)',
        }}
      />

      {/* Skip intro pill (visible only while intro plays) */}
      {introActive && (
        <button
          type="button"
          onClick={handleSkipIntro}
          className="fixed bottom-6 right-6 z-[60] px-4 py-2 rounded-full border border-[#333333] bg-[#0B0B0B]/80 backdrop-blur-md text-xs font-body tracking-[0.12em] uppercase text-[#D9D9D9] hover:text-[#FFFFFF] hover:border-[#6B6B6B] transition-colors cursor-pointer"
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
          {/* Dropping & bouncing glowing white dot */}
          <div
            ref={dotRef}
            className="hero-dot-glow opacity-0 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#FFFFFF]"
          />

          {/* Centered Cinzel wordmark that bursts out and morphs NITHISH KUMAR -> PORTFOLIO */}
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

      {/* LAYER 1 (z-10): Giant background PORTFOLIO title (~95% width, one line, upper-middle, behind photo) */}
      <div
        ref={bgTitleRef}
        className="pointer-events-none absolute inset-x-0 top-[14%] sm:top-[15%] md:top-[13%] lg:top-[12%] z-10 flex justify-center overflow-hidden select-none px-[2.5vw]"
        style={{ opacity: finalReady ? 1 : 0 }}
      >
        <h1
          className="portfolio-bg-text uppercase whitespace-nowrap text-center w-full"
          style={{
            fontSize: 'clamp(4.4rem, 23.8vw, 31rem)',
          }}
        >
          {TARGET_WORD}
        </h1>
      </div>

      {/* LAYER 2 (z-20): Large transparent B&W portrait + particle assembly IN FRONT of PORTFOLIO
          - Desktop: right side, bottom-anchored, 88-90vh tall (max fits below navbar), up to 48vw wide
          - Mobile (<768px): aligned right, ~56vh tall so text sits cleanly below */}
      <div className="relative md:absolute md:right-0 lg:right-[1vw] md:bottom-0 z-20 w-[96vw] sm:w-[82vw] h-[56svh] max-h-[470px] ml-auto mr-0 mt-6 md:mt-0 md:w-[48vw] md:max-w-[920px] md:h-[90vh] md:max-h-[calc(100svh-82px)]">
        <ParticlePortraitCanvas
          imageSrc={PORTFOLIO_CONFIG.profileCutout}
          progressRef={particleProgressRef}
        />
      </div>

      {/* LAYER 3 (z-30): Bottom-left Name, Role & pill Contact button (never over face) */}
      <div className="pointer-events-none relative z-30 w-full max-w-[1600px] mx-auto px-6 lg:px-12 pb-10 md:pb-14 lg:pb-16 mt-auto flex flex-col justify-end md:min-h-[100svh]">
        <div
          ref={metaBlockRef}
          className="pointer-events-auto max-w-md md:max-w-[46%]"
          style={{ opacity: finalReady ? 1 : 0 }}
        >
          <p className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[0.06em] text-[#FFFFFF] uppercase leading-tight">
            Nithish Kumar J
          </p>
          <p className="font-body text-sm sm:text-base text-[#D9D9D9] font-normal tracking-[0.02em] mt-2">
            Cloud &amp; DevOps Engineer
          </p>
          <a
            href="#contact"
            className="mt-5 inline-flex items-center justify-center px-7 py-2.5 rounded-full bg-[#FFFFFF] text-[#0B0B0B] border border-[#FFFFFF] font-body text-sm font-semibold hover:bg-[#D9D9D9] hover:border-[#D9D9D9] transition-colors shadow-sm"
          >
            Contact
          </a>
        </div>
      </div>

      {/* Subtle seamless bottom fade into About section (#1A1A1A) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 z-20"
        style={{
          background:
            'linear-gradient(to bottom, rgba(5,5,7,0) 0%, rgba(5,5,7,0.5) 55%, rgba(26,26,26,0.92) 100%)',
        }}
      />
    </section>
  );
}
