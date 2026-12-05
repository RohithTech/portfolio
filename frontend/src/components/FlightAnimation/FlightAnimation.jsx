import React, { useLayoutEffect, useRef } from 'react';
import { airplaneImg } from '../../assets';
import { getSkyClipPath } from '../../utils/skyClip';
import { gsap, createViewportLoopTrigger } from '../../utils/gsapAnimations';
import './FlightAnimation.css';

export const FlightAnimation = () => {
  const containerRef = useRef(null);
  const planeRef = useRef(null);
  const pitchRef = useRef(null);

  useLayoutEffect(() => {
    const container = containerRef.current;
    const plane = planeRef.current;
    const pitch = pitchRef.current;
    if (!container || !plane || !pitch) return;

    const updateSkyClip = () => {
      const { width, height } = container.getBoundingClientRect();
      if (width > 0 && height > 0) {
        container.style.clipPath = getSkyClipPath(width, height);
      }
    };

    // Match the cover crop of the hero background image so buildings stay in front
    updateSkyClip();
    const resizeObserver = new ResizeObserver(updateSkyClip);
    resizeObserver.observe(container);

    const mm = gsap.matchMedia(containerRef);

    mm.add(
      {
        hasMotion: '(prefers-reduced-motion: no-preference)',
      },
      (context) => {
        if (!context.conditions.hasMotion) return;

        const getFlightBounds = () => {
          const cWidth = container.offsetWidth || window.innerWidth;
          const cHeight = container.offsetHeight || window.innerHeight;
          const margin = Math.max(cWidth * 0.35, 680);
          return {
            startX: -margin,
            endX: cWidth + margin,
            startY: Math.max(cHeight * 0.32, 140),
            endY: Math.max(cHeight * 0.06, 25),
          };
        };

        const bounds = getFlightBounds();
        const flightTl = gsap.timeline({ repeat: -1, paused: true });

        flightTl.fromTo(
          plane,
          {
            x: bounds.startX,
            y: bounds.startY,
          },
          {
            x: () => getFlightBounds().endX,
            y: () => getFlightBounds().endY,
            duration: 68,
            ease: 'none',
          }
        );

        flightTl.progress(0.42);

        const pitchTween = gsap.to(pitch, {
          y: -4,
          rotation: 0.7,
          duration: 4.8,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          paused: true,
        });

        const contrails = container.querySelectorAll('.contrail-stream-diffuse');
        const contrailTween =
          contrails.length > 0
            ? gsap.to(contrails, {
                opacity: 0.55,
                strokeWidth: '+=2.2',
                duration: 3.2,
                repeat: -1,
                yoyo: true,
                ease: 'sine.inOut',
                paused: true,
              })
            : null;

        createViewportLoopTrigger(container, {
          onPlay: () => {
            flightTl.play();
            pitchTween.play();
            contrailTween?.play();
          },
          onPause: () => {
            flightTl.pause();
            pitchTween.pause();
            contrailTween?.pause();
          },
        });
      }
    );

    return () => {
      resizeObserver.disconnect();
      mm.revert();
    };
  }, []);

  return (
    <div className="hero-flight-overlay" ref={containerRef} aria-hidden="true">
      <div className="airplane-flight-track" ref={planeRef}>
        <div className="airplane-pitch-body" ref={pitchRef}>
          {/* Realistic Dual Vapor Contrail Stream */}
          <div className="contrail-wrapper">
            <svg
              className="airplane-contrails-svg"
              viewBox="0 0 520 160"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="none"
            >
              <defs>
                {/* Upper Engine Contrail Gradient */}
                <linearGradient id="contrailGradTop" x1="100%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                  <stop offset="15%" stopColor="#ffffff" stopOpacity="0.8" />
                  <stop offset="45%" stopColor="#ffffff" stopOpacity="0.45" />
                  <stop offset="78%" stopColor="#ffffff" stopOpacity="0.15" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </linearGradient>

                {/* Lower Engine Contrail Gradient */}
                <linearGradient id="contrailGradBottom" x1="100%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
                  <stop offset="18%" stopColor="#ffffff" stopOpacity="0.75" />
                  <stop offset="50%" stopColor="#ffffff" stopOpacity="0.4" />
                  <stop offset="82%" stopColor="#ffffff" stopOpacity="0.12" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </linearGradient>

                {/* Atmospheric Glow Filter */}
                <filter id="contrailGlow" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="1.8" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Upper Engine Contrail */}
              <path
                className="contrail-stream stream-1"
                d="M 516,36 Q 320,78 4,152"
                stroke="url(#contrailGradTop)"
                strokeWidth="3.4"
                strokeLinecap="round"
                filter="url(#contrailGlow)"
              />
              <path
                className="contrail-stream-diffuse"
                d="M 516,36 Q 320,78 4,152"
                stroke="url(#contrailGradTop)"
                strokeWidth="8.5"
                opacity="0.38"
                strokeLinecap="round"
                filter="url(#contrailGlow)"
              />

              {/* Lower Engine Contrail */}
              <path
                className="contrail-stream stream-2"
                d="M 498,54 Q 305,96 4,156"
                stroke="url(#contrailGradBottom)"
                strokeWidth="3.4"
                strokeLinecap="round"
                filter="url(#contrailGlow)"
              />
              <path
                className="contrail-stream-diffuse"
                d="M 498,54 Q 305,96 4,156"
                stroke="url(#contrailGradBottom)"
                strokeWidth="8.5"
                opacity="0.38"
                strokeLinecap="round"
                filter="url(#contrailGlow)"
              />
            </svg>
          </div>

          {/* Airplane Foreground Image & Aviation Navigation Lights */}
          <div className="airplane-image-container">
            <img
              src={airplaneImg}
              alt="Airplane Flying In Sky"
              className="airplane-img"
              loading="eager"
            />
            {/* Pulsing Red Anti-Collision Belly Beacon */}
            <span className="airplane-beacon-red" />
            {/* Strobe Wingtip Light */}
            <span className="airplane-strobe-white" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlightAnimation;
