import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { waveBg } from '../../assets';
import { useTheme } from '../../context/ThemeContext';
import {
  gsap,
  GSAP_EASE,
  createViewportLoopTrigger,
  prefersReducedMotion,
} from '../../utils/gsapAnimations';

const LIGHT_BOKEH_COLORS = [
  '0, 114, 255',
  '56, 189, 248',
  '96, 165, 250',
  '251, 191, 36',
];

const DARK_BOKEH_COLORS = [
  '56, 189, 248',
  '125, 211, 252',
  '14, 165, 233',
  '251, 191, 36',
];

const createBokehSprites = (palette) =>
  palette.map((rgb) => {
    const size = 64;
    const half = size / 2;
    const sprite = document.createElement('canvas');
    sprite.width = size;
    sprite.height = size;

    const sCtx = sprite.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(half, half, 0, half, half, half);
      grad.addColorStop(0, `rgba(${rgb}, 0.9)`);
      grad.addColorStop(0.32, `rgba(${rgb}, 0.4)`);
      grad.addColorStop(0.68, `rgba(${rgb}, 0.1)`);
      grad.addColorStop(1, `rgba(${rgb}, 0)`);
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, size, size);
    }

    return sprite;
  });

const createBokehMotes = (width, height, isMobile) => {
  const count = isMobile ? 14 : 24;
  const motes = [];

  for (let i = 0; i < count; i += 1) {
    const depthRoll = Math.random();
    const isFar = depthRoll < 0.28;
    const isNear = depthRoll > 0.75;

    const radius = isFar
      ? 18 + Math.random() * 16
      : isNear
        ? 2 + Math.random() * 1.8
        : 5.5 + Math.random() * 6;

    const baseAlpha = isFar
      ? 0.08 + Math.random() * 0.06
      : isNear
        ? 0.22 + Math.random() * 0.2
        : 0.12 + Math.random() * 0.12;

    const colorIndex = Math.random() < 0.2 ? 3 : Math.floor(Math.random() * 3);

    motes.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * (isFar ? 4 : isNear ? 8.5 : 6),
      vy: -(isFar ? 3 + Math.random() * 3 : isNear ? 7.5 + Math.random() * 7 : 5 + Math.random() * 5),
      radius,
      baseAlpha,
      phase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.6 + Math.random() * 0.8,
      swayAmp: isFar ? 6 : isNear ? 12 : 9,
      colorIndex,
    });
  }

  return motes;
};

/**
 * Studio-atmosphere GSAP backdrop for Projects:
 * - Continues the flowing silk wave & warm/cool studio lamp light from Skills
 * - Sweeps diagonal architectural window-light shafts & aurora mesh with GSAP ScrollTrigger depth
 * - Renders depth-of-field bokeh dust motes & cursor spotlight (distinct from Contact's SVG paths)
 */
export const ProjectsBackdrop = ({ sectionRef }) => {
  const { isDark } = useTheme();
  const backdropRef = useRef(null);
  const canvasRef = useRef(null);
  const spotlightRef = useRef(null);
  const spritesRef = useRef([]);
  const isDarkRef = useRef(isDark);

  useEffect(() => {
    isDarkRef.current = isDark;
    if (typeof document !== 'undefined') {
      spritesRef.current = createBokehSprites(isDark ? DARK_BOKEH_COLORS : LIGHT_BOKEH_COLORS);
    }
  }, [isDark]);

  useLayoutEffect(() => {
    const section = sectionRef?.current;
    const backdrop = backdropRef.current;
    const canvas = canvasRef.current;
    const spotlight = spotlightRef.current;
    if (!section || !backdrop || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    spritesRef.current = createBokehSprites(
      isDarkRef.current ? DARK_BOKEH_COLORS : LIGHT_BOKEH_COLORS
    );

    const mm = gsap.matchMedia(backdropRef);

    mm.add(
      {
        reduceMotion: '(prefers-reduced-motion: reduce)',
        isMobile: '(max-width: 767.98px)',
        isDesktop: '(min-width: 1024px)',
      },
      (context) => {
        const { reduceMotion, isMobile, isDesktop } = context.conditions;

        let cssW = backdrop.clientWidth || window.innerWidth;
        let cssH = backdrop.clientHeight || 720;
        let motes = createBokehMotes(cssW, cssH, isMobile);
        let elapsed = 0;
        let isActiveInView = false;
        let tickerActive = false;

        const resizeCanvas = () => {
          const nextW = backdrop.clientWidth || window.innerWidth;
          const nextH = backdrop.clientHeight || 720;
          if (nextW <= 0 || nextH <= 0) return;

          const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
          cssW = nextW;
          cssH = nextH;
          canvas.width = Math.round(cssW * dpr);
          canvas.height = Math.round(cssH * dpr);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        const renderBokeh = (dtSeconds) => {
          const sprites = spritesRef.current;
          if (!sprites.length) return;

          elapsed += dtSeconds;
          ctx.clearRect(0, 0, cssW, cssH);

          const alphaBoost = isDarkRef.current ? 1.12 : 0.82;

          for (let i = 0; i < motes.length; i += 1) {
            const m = motes[i];
            if (dtSeconds > 0) {
              m.x += m.vx * dtSeconds;
              m.y += m.vy * dtSeconds;

              const margin = m.radius * 2 + 12;
              if (m.y < -margin) m.y = cssH + margin;
              if (m.x < -margin) m.x = cssW + margin;
              if (m.x > cssW + margin) m.x = -margin;
            }

            const swayX = Math.sin(elapsed * 0.55 + m.phase) * m.swayAmp;
            const twinkle = 0.72 + 0.28 * Math.sin(elapsed * m.twinkleSpeed + m.phase);
            const alpha = Math.min(0.58, m.baseAlpha * twinkle * alphaBoost);

            const sprite = sprites[m.colorIndex] || sprites[0];
            const size = m.radius * 2;
            ctx.globalAlpha = alpha;
            ctx.drawImage(sprite, m.x + swayX - m.radius, m.y - m.radius, size, size);
          }

          ctx.globalAlpha = 1;
        };

        resizeCanvas();
        renderBokeh(0);

        const resizeObserver = new ResizeObserver(() => {
          const prevW = cssW;
          const prevH = cssH;
          resizeCanvas();
          if (Math.abs(cssW - prevW) > 80 || Math.abs(cssH - prevH) > 80) {
            motes = createBokehMotes(cssW, cssH, isMobile);
          }
          renderBokeh(0);
        });
        resizeObserver.observe(backdrop);

        if (reduceMotion) {
          return () => {
            resizeObserver.disconnect();
          };
        }

        const upperWave = backdrop.querySelector('.projects-wave-upper');
        const lowerWave = backdrop.querySelector('.projects-wave-lower');
        const lightShafts = backdrop.querySelectorAll('.projects-light-shaft');
        const auroraMesh = backdrop.querySelector('.projects-aurora-mesh');
        const warmOrb = backdrop.querySelector('.projects-orb-warm');
        const coolOrb = backdrop.querySelector('.projects-orb-cool');
        const bridgeOrb = backdrop.querySelector('.projects-orb-bridge');

        const loopTweens = [];

        if (upperWave) {
          loopTweens.push(
            gsap.to(upperWave, {
              x: -24,
              y: 16,
              rotation: -1.8,
              scale: 1.03,
              duration: 9.2,
              repeat: -1,
              yoyo: true,
              ease: GSAP_EASE.float,
              paused: true,
            })
          );
        }

        if (lowerWave) {
          loopTweens.push(
            gsap.to(lowerWave, {
              x: 24,
              y: -14,
              rotation: 1.8,
              scale: 1.04,
              duration: 10.6,
              repeat: -1,
              yoyo: true,
              ease: GSAP_EASE.float,
              paused: true,
            })
          );
        }

        if (auroraMesh) {
          loopTweens.push(
            gsap.to(auroraMesh, {
              xPercent: 4,
              yPercent: -3,
              scale: 1.06,
              duration: 12,
              repeat: -1,
              yoyo: true,
              ease: GSAP_EASE.float,
              paused: true,
            })
          );
        }

        lightShafts.forEach((shaft, idx) => {
          loopTweens.push(
            gsap.to(shaft, {
              x: idx % 2 === 0 ? 28 : -24,
              opacity: idx === 1 ? 0.65 : 0.85,
              duration: 7.5 + idx * 1.8,
              repeat: -1,
              yoyo: true,
              ease: GSAP_EASE.float,
              paused: true,
            })
          );
        });

        [warmOrb, coolOrb, bridgeOrb].forEach((orb, idx) => {
          if (!orb) return;
          loopTweens.push(
            gsap.to(orb, {
              x: idx % 2 === 0 ? 24 : -26,
              y: idx === 1 ? 20 : -18,
              scale: 1.08,
              duration: 8.8 + idx * 1.4,
              repeat: -1,
              yoyo: true,
              ease: GSAP_EASE.float,
              paused: true,
            })
          );
        });

        // Scroll-driven depth parallax connecting Skills -> Projects -> Experience
        if (isDesktop && upperWave && lowerWave) {
          gsap.fromTo(
            upperWave,
            { yPercent: -6 },
            {
              yPercent: 9,
              ease: GSAP_EASE.linear,
              scrollTrigger: {
                trigger: section,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.9,
              },
            }
          );
          gsap.fromTo(
            lowerWave,
            { yPercent: 6 },
            {
              yPercent: -8,
              ease: GSAP_EASE.linear,
              scrollTrigger: {
                trigger: section,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.9,
              },
            }
          );
        }

        if (isDesktop && lightShafts.length > 0) {
          gsap.fromTo(
            lightShafts,
            { yPercent: -8 },
            {
              yPercent: 8,
              ease: GSAP_EASE.linear,
              scrollTrigger: {
                trigger: section,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.1,
              },
            }
          );
        }

        // Interactive cursor spotlight on desktop (GPU-composited via GSAP quickTo)
        let handlePointerMove = null;
        let handlePointerLeave = null;
        if (isDesktop && spotlight) {
          const xTo = gsap.quickTo(spotlight, 'x', { duration: 0.55, ease: 'power3.out' });
          const yTo = gsap.quickTo(spotlight, 'y', { duration: 0.55, ease: 'power3.out' });
          const opacityTo = gsap.quickTo(spotlight, 'opacity', {
            duration: 0.45,
            ease: 'power2.out',
          });

          gsap.set(spotlight, { opacity: 0, xPercent: -50, yPercent: -50 });

          handlePointerMove = (e) => {
            const rect = section.getBoundingClientRect();
            xTo(e.clientX - rect.left);
            yTo(e.clientY - rect.top);
            opacityTo(1);
          };

          handlePointerLeave = () => {
            opacityTo(0);
          };

          section.addEventListener('pointermove', handlePointerMove, { passive: true });
          section.addEventListener('pointerleave', handlePointerLeave);
        }

        const onTick = (_time, deltaRatio) => {
          if (!isActiveInView) return;
          const dt = Math.min(0.05, deltaRatio / 60);
          renderBokeh(dt);
        };

        const startLoops = () => {
          isActiveInView = true;
          loopTweens.forEach((tween) => tween.play());
          if (!tickerActive) {
            tickerActive = true;
            gsap.ticker.add(onTick);
          }
        };

        const pauseLoops = () => {
          isActiveInView = false;
          loopTweens.forEach((tween) => tween.pause());
          if (tickerActive) {
            tickerActive = false;
            gsap.ticker.remove(onTick);
          }
        };

        createViewportLoopTrigger(section, {
          onPlay: startLoops,
          onPause: pauseLoops,
        });

        return () => {
          pauseLoops();
          resizeObserver.disconnect();
          if (handlePointerMove) {
            section.removeEventListener('pointermove', handlePointerMove);
          }
          if (handlePointerLeave) {
            section.removeEventListener('pointerleave', handlePointerLeave);
          }
        };
      }
    );

    return () => {
      mm.revert();
    };
  }, [sectionRef]);

  useEffect(() => {
    if (!prefersReducedMotion()) return;
    const canvas = canvasRef.current;
    const backdrop = backdropRef.current;
    if (!canvas || !backdrop) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const sprites = spritesRef.current;
    if (!sprites.length) return;

    const cssW = backdrop.clientWidth || window.innerWidth;
    const cssH = backdrop.clientHeight || 720;
    const motes = createBokehMotes(cssW, cssH, window.innerWidth < 768);
    ctx.clearRect(0, 0, cssW, cssH);
    motes.forEach((m) => {
      const sprite = sprites[m.colorIndex] || sprites[0];
      ctx.globalAlpha = m.baseAlpha;
      ctx.drawImage(sprite, m.x - m.radius, m.y - m.radius, m.radius * 2, m.radius * 2);
    });
    ctx.globalAlpha = 1;
  }, [isDark]);

  return (
    <div className="projects-backdrop-layer" ref={backdropRef} aria-hidden="true">
      {/* Interactive Cursor Ambient Spotlight */}
      <div className="projects-cursor-spotlight" ref={spotlightRef} />

      {/* Organic Studio Aurora Mesh & Diagonal Window Light Shafts (echoing About/Skills lighting) */}
      <div className="projects-aurora-mesh" />
      <div className="projects-light-shaft projects-shaft-1" />
      <div className="projects-light-shaft projects-shaft-2" />

      {/* Volumetric Studio Glows echoing Skills & bridging smoothly into Experience */}
      <div className="projects-ambient-orb projects-orb-warm" />
      <div className="projects-ambient-orb projects-orb-cool" />
      <div className="projects-ambient-orb projects-orb-bridge" />

      {/* Flowing Silk Wave Ribbons continuing from Skills */}
      <div className="projects-wave-slot projects-wave-upper">
        <img
          src={waveBg}
          alt=""
          className="projects-wave-img"
          loading="lazy"
          decoding="async"
          draggable="false"
        />
      </div>
      <div className="projects-wave-slot projects-wave-lower">
        <img
          src={waveBg}
          alt=""
          className="projects-wave-img"
          loading="lazy"
          decoding="async"
          draggable="false"
        />
      </div>

      {/* Depth-of-Field Atmospheric Bokeh & Micro-Dust Canvas */}
      <canvas ref={canvasRef} className="projects-bokeh-canvas" />
    </div>
  );
};

export default ProjectsBackdrop;
