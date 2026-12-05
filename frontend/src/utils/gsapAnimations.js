import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const GSAP_EASE = {
  reveal: 'power3.out',
  smooth: 'power2.inOut',
  float: 'sine.inOut',
  linear: 'none',
};

/**
 * Checks whether the user prefers reduced motion.
 */
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Splits a heading's word elements for masked bottom-to-top reveal inside a GSAP timeline.
 */
export const animateMaskedHeading = (
  tl,
  { words, masks, duration = 0.68, stagger = 0.08, position = 0.08 }
) => {
  if (!words || words.length === 0) return;

  tl.fromTo(
    words,
    { yPercent: 115, opacity: 0 },
    {
      yPercent: 0,
      opacity: 1,
      duration,
      stagger,
      ease: GSAP_EASE.reveal,
      clearProps: 'transform,opacity',
      onComplete: () => {
        if (masks && masks.length > 0) {
          masks.forEach((mask) => {
            mask.style.overflow = 'visible';
          });
        }
      },
    },
    position
  );
};

/**
 * Standard section header entrance (badge -> masked heading -> fade-up description).
 */
export const animateSectionHeader = (
  tl,
  { badge, words, masks, description, startTime = 0 }
) => {
  if (badge) {
    tl.fromTo(
      badge,
      { y: 14, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.55,
        ease: GSAP_EASE.reveal,
        clearProps: 'transform,opacity',
      },
      startTime
    );
  }

  animateMaskedHeading(tl, {
    words,
    masks,
    position: startTime + 0.08,
  });

  if (description) {
    tl.fromTo(
      description,
      { y: 18, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.62,
        ease: GSAP_EASE.reveal,
        clearProps: 'transform,opacity',
      },
      startTime + 0.22
    );
  }
};

/**
 * Staggered card / item reveal with transform & opacity only.
 */
export const animateStaggeredItems = (
  tl,
  targets,
  {
    y = 26,
    x = 0,
    scale = 1,
    duration = 0.65,
    stagger = 0.1,
    position = 0.34,
  } = {}
) => {
  if (!targets || targets.length === 0) return;

  tl.fromTo(
    targets,
    { y, x, scale, opacity: 0 },
    {
      y: 0,
      x: 0,
      scale: 1,
      opacity: 1,
      duration,
      stagger,
      ease: GSAP_EASE.reveal,
      clearProps: 'transform,opacity',
    },
    position
  );
};

/**
 * Creates a ScrollTrigger that plays continuous decorative animations only while
 * the section is visible in the viewport, pausing them when offscreen.
 */
export const createViewportLoopTrigger = (triggerEl, { onPlay, onPause }) => {
  if (!triggerEl) return null;

  const trigger = ScrollTrigger.create({
    trigger: triggerEl,
    start: 'top bottom',
    end: 'bottom top',
    onEnter: () => onPlay?.(),
    onEnterBack: () => onPlay?.(),
    onLeave: () => onPause?.(),
    onLeaveBack: () => onPause?.(),
  });

  const rect = triggerEl.getBoundingClientRect();
  const inViewport = rect.bottom > 0 && rect.top < window.innerHeight;

  if (trigger.isActive || inViewport) {
    onPlay?.();
  }

  return trigger;
};

/**
 * Progressive vertical timeline line drawing tied to scroll position.
 */
export const createScrollLineDraw = (
  triggerEl,
  lineEl,
  { start = 'top 72%', end = 'bottom 68%', scrub = 0.45 } = {}
) => {
  if (!triggerEl || !lineEl) return null;

  gsap.set(lineEl, { scaleY: 0, transformOrigin: 'top center' });

  return gsap.to(lineEl, {
    scaleY: 1,
    ease: GSAP_EASE.linear,
    scrollTrigger: {
      trigger: triggerEl,
      start,
      end,
      scrub,
    },
  });
};

/**
 * Progressive SVG path stroke-dashoffset drawing synchronized with scroll position.
 */
export const createScrollSvgPathDraw = (
  triggerEl,
  pathEl,
  { start = 'top 74%', end = 'bottom 80%', scrub = 0.45, onProgress } = {}
) => {
  if (!triggerEl || !pathEl || typeof pathEl.getTotalLength !== 'function') {
    return null;
  }

  const totalLength = pathEl.getTotalLength();
  gsap.set(pathEl, {
    strokeDasharray: totalLength,
    strokeDashoffset: totalLength,
  });

  const tween = gsap.to(pathEl, {
    strokeDashoffset: 0,
    ease: GSAP_EASE.linear,
    onUpdate: () => onProgress?.(tween.progress(), totalLength),
    scrollTrigger: {
      trigger: triggerEl,
      start,
      end,
      scrub,
    },
  });

  if (tween.scrollTrigger) {
    onProgress?.(tween.scrollTrigger.progress, totalLength);
  }

  return tween;
};

export { gsap, ScrollTrigger };
