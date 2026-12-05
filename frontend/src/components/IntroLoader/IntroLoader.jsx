import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { natureIntroBg } from '../../assets';
import { useEntrance } from '../../context/EntranceContext';
import { preloadIntroNatureAsset } from '../../utils/preloadAssets';
import './IntroLoader.css';

const INTRO_NAME_CHARS = 'ROHITHKUMAR'.split('');
const PORTFOLIO_CHARS = 'PORTFOLIO'.split('');

const getLetterNatureStyle = (index, total) => ({
  '--nature-y': '54%',
  backgroundImage: `url(${natureIntroBg})`,
  backgroundSize: `${total * 100}% 125%`,
  backgroundPosition: `${total > 1 ? (index / (total - 1)) * 100 : 50}% var(--nature-y)`,
});

export const IntroLoader = () => {
  const {
    isIntroActive,
    waitForHomeAssets,
    notifyHomeReveal,
    completeIntro,
    markHomeEntrancePlayed,
  } = useEntrance();

  const overlayRef = useRef(null);
  const stageRef = useRef(null);
  const percentRef = useRef(null);
  const nameWordRef = useRef(null);
  const portfolioWordRef = useRef(null);

  useLayoutEffect(() => {
    if (!isIntroActive) return;

    const overlay = overlayRef.current;
    const stage = stageRef.current;
    const percentEl = percentRef.current;
    const nameWord = nameWordRef.current;
    const portfolioWord = portfolioWordRef.current;

    if (!overlay || !stage || !percentEl || !nameWord || !portfolioWord) {
      return;
    }

    let isMounted = true;
    let revealStarted = false;
    let exitTl = null;

    const htmlEl = document.documentElement;
    const bodyEl = document.body;
    const prevHtmlOverflow = htmlEl.style.overflow;
    const prevBodyOverflow = bodyEl.style.overflow;
    const prevBodyPaddingRight = bodyEl.style.paddingRight;
    const scrollbarWidth = Math.max(0, window.innerWidth - htmlEl.clientWidth);

    htmlEl.style.overflow = 'hidden';
    bodyEl.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      bodyEl.style.paddingRight = `${scrollbarWidth}px`;
    }

    if (window.scrollY !== 0) {
      window.scrollTo(0, 0);
    }

    const restoreScroll = () => {
      htmlEl.style.overflow = prevHtmlOverflow;
      bodyEl.style.overflow = prevBodyOverflow;
      bodyEl.style.paddingRight = prevBodyPaddingRight;
    };

    const nameLetters = nameWord.querySelectorAll('.intro-letter');
    const portfolioLetters = portfolioWord.querySelectorAll('.intro-portfolio-letter');
    const progressState = { value: 0 };

    const updatePercentText = () => {
      if (percentRef.current) {
        percentRef.current.textContent = `${Math.round(progressState.value)}%`;
      }
    };

    const ctx = gsap.context(() => {
      // Ensure letters start tucked cleanly below the bottom viewport mask
      gsap.set(percentEl, { opacity: 0, y: 14 });
      gsap.set(nameLetters, {
        yPercent: 122,
        opacity: 1,
        rotation: (idx) => (idx % 2 === 0 ? -4.5 : 4.5),
        transformOrigin: '50% 100%',
      });
      gsap.set(portfolioLetters, {
        yPercent: 124,
        opacity: 1,
        rotation: (idx) => (idx % 2 === 0 ? -3.5 : 3.5),
        transformOrigin: '50% 100%',
      });

      const introTl = gsap.timeline();

      // Kick off nature image decode immediately so letters appear textured from frame 1
      preloadIntroNatureAsset();

      // 1. Fade in the percentage counter and rise ROHITHKUMAR from the bottom
      introTl.to(
        percentEl,
        {
          opacity: 1,
          y: 0,
          duration: 0.32,
          ease: 'power3.out',
        },
        0.04
      );

      introTl.to(
        progressState,
        {
          value: 76,
          duration: 1.05,
          ease: 'power2.out',
          onUpdate: updatePercentText,
        },
        0.06
      );

      introTl.to(
        nameLetters,
        {
          yPercent: 0,
          rotation: 0,
          duration: 0.88,
          stagger: 0.04,
          ease: 'power4.out',
        },
        0.08
      );

      // Subtle continuous parallax drift on the nature image inside the letters
      introTl.to(
        nameLetters,
        {
          '--nature-y': '44%',
          duration: 1.25,
          ease: 'sine.inOut',
        },
        0.15
      );

      // 2. Lift ROHITHKUMAR out upward and bring PORTFOLIO up from the bottom
      introTl.to(
        nameLetters,
        {
          yPercent: -118,
          opacity: 0,
          rotation: (idx) => (idx % 2 === 0 ? 3 : -3),
          duration: 0.56,
          stagger: 0.022,
          ease: 'power3.in',
        },
        1.22
      );

      introTl.to(
        progressState,
        {
          value: 99,
          duration: 0.82,
          ease: 'power2.out',
          onUpdate: updatePercentText,
        },
        1.16
      );

      introTl.to(
        portfolioLetters,
        {
          yPercent: 0,
          rotation: 0,
          duration: 0.86,
          stagger: 0.042,
          ease: 'power4.out',
        },
        1.42
      );

      introTl.to(
        portfolioLetters,
        {
          '--nature-y': '45%',
          duration: 0.9,
          ease: 'sine.inOut',
        },
        1.48
      );

      // 3. Wait for preloaded home assets, snap to 100%, and wipe upward to reveal Home
      introTl.call(() => {
        if (!isMounted) return;

        waitForHomeAssets().then(() => {
          if (!isMounted) return;

          markHomeEntrancePlayed();

          exitTl = gsap.timeline({
            onComplete: () => {
              if (!isMounted) return;
              restoreScroll();
              completeIntro();
            },
          });

          exitTl.to(
            progressState,
            {
              value: 100,
              duration: 0.16,
              ease: 'power1.out',
              onUpdate: updatePercentText,
            },
            0
          );

          exitTl.to(
            portfolioLetters,
            {
              yPercent: -112,
              opacity: 0,
              duration: 0.5,
              stagger: 0.018,
              ease: 'power3.in',
            },
            0.16
          );

          exitTl.to(
            percentEl,
            {
              opacity: 0,
              y: -14,
              duration: 0.28,
              ease: 'power2.in',
            },
            0.18
          );

          exitTl.to(
            overlay,
            {
              yPercent: -100,
              duration: 0.64,
              ease: 'power3.inOut',
              onStart: () => {
                overlay.style.pointerEvents = 'none';
              },
            },
            0.34
          );

          exitTl.call(
            () => {
              if (isMounted && !revealStarted) {
                revealStarted = true;
                notifyHomeReveal();
              }
            },
            null,
            0.52
          );
        });
      });
    }, overlayRef);

    return () => {
      isMounted = false;
      exitTl?.kill();
      ctx.revert();
      restoreScroll();
    };
  }, [
    isIntroActive,
    waitForHomeAssets,
    notifyHomeReveal,
    completeIntro,
    markHomeEntrancePlayed,
  ]);

  if (!isIntroActive) {
    return null;
  }

  return (
    <div
      className="intro-loader-overlay"
      ref={overlayRef}
      role="status"
      aria-label="Loading portfolio"
    >
      <div className="intro-loader-stage" ref={stageRef}>
        <div className="intro-word-stack">
          <div className="intro-percent-counter" ref={percentRef} aria-live="polite">
            0%
          </div>

          <div className="intro-word-mask">
            <div className="intro-word intro-word-name" ref={nameWordRef} aria-hidden="true">
              {INTRO_NAME_CHARS.map((char, idx) => (
                <span
                  className="intro-letter"
                  key={`intro-name-${idx}`}
                  style={getLetterNatureStyle(idx, INTRO_NAME_CHARS.length)}
                >
                  {char}
                </span>
              ))}
            </div>

            <div
              className="intro-word intro-word-portfolio"
              ref={portfolioWordRef}
              aria-hidden="true"
            >
              {PORTFOLIO_CHARS.map((char, idx) => (
                <span
                  className="intro-portfolio-letter"
                  key={`intro-pf-${idx}`}
                  style={getLetterNatureStyle(idx, PORTFOLIO_CHARS.length)}
                >
                  {char}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IntroLoader;
