import React, { useLayoutEffect, useRef } from 'react';
import { birdImg } from '../../assets';
import { getSkyClipPath } from '../../utils/skyClip';
import { gsap, createViewportLoopTrigger } from '../../utils/gsapAnimations';
import './BirdAnimation.css';

// Natural flock configuration with varied sizes, depths, altitudes, speeds, and wing rhythms
const FLOCK_CONFIG = [
  {
    id: 'bird-flock-1',
    size: 72, // Leading large bird (closer to camera)
    top: '14%',
    duration: 18,
    initialProgress: 0.65,
    opacity: 0.95,
    blur: 0,
    flapSpeed: 0.18,
    glideDuration: 1.8,
    flapCount: 4,
    yBob: 14,
    pitchAngle: -7,
  },
  {
    id: 'bird-flock-2',
    size: 42, // Distant small bird (high altitude)
    top: '7%',
    duration: 27,
    initialProgress: 0.42,
    opacity: 0.6,
    blur: 0.4,
    flapSpeed: 0.22,
    glideDuration: 2.6,
    flapCount: 3,
    yBob: 8,
    pitchAngle: -5,
  },
  {
    id: 'bird-flock-3',
    size: 58, // Mid-sized bird
    top: '21%',
    duration: 21,
    initialProgress: 0.18,
    opacity: 0.85,
    blur: 0,
    flapSpeed: 0.2,
    glideDuration: 2.0,
    flapCount: 4,
    yBob: 12,
    pitchAngle: -6,
  },
  {
    id: 'bird-flock-4',
    size: 32, // Very distant small bird (background atmospheric depth)
    top: '5%',
    duration: 33,
    initialProgress: 0.82,
    opacity: 0.45,
    blur: 0.6,
    flapSpeed: 0.25,
    glideDuration: 3.0,
    flapCount: 3,
    yBob: 6,
    pitchAngle: -4,
  },
  {
    id: 'bird-flock-5',
    size: 64, // Mid-large trailing bird
    top: '27%',
    duration: 19.5,
    initialProgress: 0.05,
    opacity: 0.9,
    blur: 0,
    flapSpeed: 0.19,
    glideDuration: 2.2,
    flapCount: 4,
    yBob: 13,
    pitchAngle: -7,
  },
  {
    id: 'bird-flock-6',
    size: 48, // Small-mid bird
    top: '11%',
    duration: 24,
    initialProgress: 0.9,
    opacity: 0.72,
    blur: 0.3,
    flapSpeed: 0.21,
    glideDuration: 2.4,
    flapCount: 3,
    yBob: 9,
    pitchAngle: -5,
  },
];

export const BirdAnimation = () => {
  const containerRef = useRef(null);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateSkyClip = () => {
      const { width, height } = container.getBoundingClientRect();
      if (width > 0 && height > 0) {
        container.style.clipPath = getSkyClipPath(width, height);
      }
    };

    // Match the cover crop of the light hero image so buildings stay in front.
    updateSkyClip();
    const resizeObserver = new ResizeObserver(updateSkyClip);
    resizeObserver.observe(container);

    const mm = gsap.matchMedia(containerRef);

    mm.add(
      {
        reduceMotion: '(prefers-reduced-motion: reduce)',
        isMobile: '(max-width: 767.98px)',
        isDesktop: '(min-width: 768px)',
      },
      (context) => {
        const { reduceMotion, isMobile } = context.conditions;
        if (reduceMotion) return;

        const timelines = [];

        FLOCK_CONFIG.forEach((bird, index) => {
          const flightEl = container.querySelector(`.${bird.id}-flight`);
          const pitchEl = container.querySelector(`.${bird.id}-pitch`);
          const wingEl = container.querySelector(`.${bird.id}-wing`);

          if (!flightEl || !pitchEl || !wingEl) return;

          // Simplify decorative flock density on mobile devices
          if (isMobile && index >= 3) {
            gsap.set(flightEl, { display: 'none' });
            return;
          }
          gsap.set(flightEl, { clearProps: 'display' });

          // ================= 1. INDEPENDENT 3D WING FLAPPING & GLIDE =================
          const wingTl = gsap.timeline({ repeat: -1, paused: true });

          for (let f = 0; f < bird.flapCount; f++) {
            wingTl.to(wingEl, {
              scaleY: 0.52,
              scaleX: 1.06,
              rotateX: 42,
              rotateZ: -5,
              skewY: -4,
              duration: bird.flapSpeed,
              ease: 'power2.out',
            });
            wingTl.to(wingEl, {
              scaleY: 1.08,
              scaleX: 0.96,
              rotateX: -22,
              rotateZ: 4,
              skewY: 3,
              duration: bird.flapSpeed * 1.2,
              ease: 'power1.inOut',
            });
          }

          wingTl.to(wingEl, {
            scaleY: 0.94,
            scaleX: 1.0,
            rotateX: 8,
            rotateZ: -1,
            skewY: 0,
            duration: 0.35,
            ease: 'sine.out',
          });

          wingTl.to(wingEl, {
            scaleY: 0.88,
            rotateX: 12,
            duration: bird.glideDuration,
            ease: 'sine.inOut',
          });

          wingTl.progress((index * 0.27) % 1);
          timelines.push(wingTl);

          // ================= 2. BODY LIFT & PITCH ROTATION =================
          const pitchTl = gsap.timeline({ repeat: -1, paused: true });

          const totalFlapTime = bird.flapCount * (bird.flapSpeed * 2.2);
          const totalGlideTime = bird.glideDuration + 0.35;

          pitchTl.to(pitchEl, {
            y: -bird.yBob,
            rotation: bird.pitchAngle,
            duration: totalFlapTime,
            ease: 'sine.inOut',
          });

          pitchTl.to(pitchEl, {
            y: bird.yBob * 0.45,
            rotation: 2,
            duration: totalGlideTime,
            ease: 'sine.inOut',
          });

          pitchTl.progress((index * 0.27) % 1);
          timelines.push(pitchTl);

          // ================= 3. MASTER HORIZONTAL FLIGHT =================
          const startX = -(bird.size + 80);
          const getEndX = () => (container.offsetWidth || window.innerWidth) + (bird.size + 80);

          const flightTl = gsap.timeline({ repeat: -1, paused: true });

          flightTl.fromTo(
            flightEl,
            { x: startX },
            {
              x: getEndX,
              duration: bird.duration,
              ease: 'none',
            }
          );

          if (bird.initialProgress > 0) {
            flightTl.progress(bird.initialProgress);
          }
          timelines.push(flightTl);
        });

        createViewportLoopTrigger(container, {
          onPlay: () => timelines.forEach((tl) => tl.play()),
          onPause: () => timelines.forEach((tl) => tl.pause()),
        });
      }
    );

    return () => {
      resizeObserver.disconnect();
      mm.revert();
    };
  }, []);

  return (
    <div className="hero-birds-overlay" ref={containerRef} aria-hidden="true">
      {FLOCK_CONFIG.map((bird) => (
        <div
          key={bird.id}
          className={`bird-flight-wrapper ${bird.id}-flight`}
          style={{
            top: bird.top,
            opacity: bird.opacity,
            filter: bird.blur > 0 ? `blur(${bird.blur}px)` : 'none',
          }}
        >
          <div className={`bird-pitch-wrapper ${bird.id}-pitch`}>
            <div
              className={`bird-wing-element ${bird.id}-wing`}
              style={{ width: `${bird.size}px` }}
            >
              <img
                src={birdImg}
                alt=""
                className="bird-single-img"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default BirdAnimation;
