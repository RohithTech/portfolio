import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { educationData } from '../../data/portfolioData';
import {
  FaGraduationCap,
  FaAward,
  FaBookOpen,
  FaUniversity,
  FaCompass,
} from 'react-icons/fa';
import {
  gsap,
  GSAP_EASE,
  animateSectionHeader,
  createScrollSvgPathDraw,
} from '../../utils/gsapAnimations';
import './Education.css';

const getLayoutRectWithin = (el, ancestor) => {
  let x = 0;
  let y = 0;
  let cur = el;
  while (cur && cur !== ancestor) {
    x += cur.offsetLeft;
    y += cur.offsetTop;
    cur = cur.offsetParent;
  }
  return {
    left: x,
    top: y,
    right: x + el.offsetWidth,
    width: el.offsetWidth,
    height: el.offsetHeight,
  };
};

const buildCubicWaveSegment = (x1, y1, x2, y2, h1 = 0.38, h2 = 0.38) => {
  const dy = y2 - y1;
  const c1y = (y1 + dy * h1).toFixed(2);
  const c2y = (y2 - dy * h2).toFixed(2);
  return `C ${x1.toFixed(2)} ${c1y}, ${x2.toFixed(2)} ${c2y}, ${x2.toFixed(2)} ${y2.toFixed(2)}`;
};

const buildCurveGeometry = (stageEl, cardEls, isDesktop) => {
  if (!stageEl || cardEls.length === 0) return null;

  const width = Math.round(stageEl.clientWidth);
  const height = Math.round(stageEl.clientHeight);
  if (width <= 0 || height <= 0) return null;

  const cardRects = cardEls.map((card) => getLayoutRectWithin(card, stageEl));

  if (isDesktop && cardRects.length >= 2) {
    const centerX = width * 0.5;
    const leftCard = cardRects.find((_, idx) => idx % 2 === 0) || cardRects[0];
    const rightCard = cardRects.find((_, idx) => idx % 2 === 1) || cardRects[1];

    // Channel half-width between alternating left and right cards
    const channelHalf = Math.max(40, (rightCard.left - leftCard.right) * 0.5);
    // Symmetrical horizontal amplitude leaving consistent spacing (~30px) to each card
    const amplitude = Math.min(46, Math.max(24, channelHalf - 30));

    // Align every milestone node at the visual center of its card along the alternating S-curve
    const anchors = cardRects.map((rect, idx) => ({
      x: idx % 2 === 0 ? centerX - amplitude : centerX + amplitude,
      y: rect.top + rect.height * 0.46,
    }));

    const firstY = anchors[0].y;
    const lastY = anchors[anchors.length - 1].y;
    const avgSpan = Math.max(80, (lastY - firstY) / Math.max(1, anchors.length - 1));

    // Equal top and bottom lead-in/lead-out span for full vertical symmetry
    const maxTopLead = Math.max(48, firstY - 6);
    const maxBottomLead = Math.max(48, height - lastY - 6);
    const leadSpan = Math.min(avgSpan * 0.46, maxTopLead, maxBottomLead);

    const startY = firstY - leadSpan;
    const endY = lastY + leadSpan;

    // Build continuous G2-matched S-shaped cubic Bezier segments through all cards
    const segments = [
      `M ${centerX.toFixed(2)} ${startY.toFixed(2)}`,
      buildCubicWaveSegment(centerX, startY, anchors[0].x, anchors[0].y, 0.42, 0.55),
    ];

    for (let i = 0; i < anchors.length - 1; i += 1) {
      const curr = anchors[i];
      const next = anchors[i + 1];
      segments.push(buildCubicWaveSegment(curr.x, curr.y, next.x, next.y, 0.38, 0.38));
    }

    segments.push(
      buildCubicWaveSegment(
        anchors[anchors.length - 1].x,
        lastY,
        centerX,
        endY,
        0.55,
        0.42
      )
    );

    const totalSpan = Math.max(1, endY - startY);
    const fadeInEndPct = Math.max(4, Math.round(((firstY - startY) / totalSpan) * 70));
    const fadeOutStartPct = Math.min(
      96,
      Math.round((((lastY - startY) + leadSpan * 0.38) / totalSpan) * 100)
    );

    return {
      width,
      height,
      startY,
      endY,
      fadeInEndPct,
      fadeOutStartPct,
      pathD: segments.join(' '),
      anchors,
    };
  }

  // Responsive mobile/tablet symmetrical serpentine S-wave along the left gutter
  const isCompact = window.innerWidth < 576;
  const centerX = isCompact ? 20 : 24;
  const amplitude = isCompact ? 8 : 9;
  const troughX = centerX - amplitude;
  const crestX = centerX + amplitude;

  const anchors = cardRects.map((r) => ({
    x: crestX,
    y: r.top + r.height * 0.46,
  }));

  const firstY = anchors[0].y;
  const lastY = anchors[anchors.length - 1].y;
  const avgSpan =
    anchors.length > 1 ? Math.max(80, (lastY - firstY) / (anchors.length - 1)) : 140;
  const leadSpan = Math.min(
    avgSpan * 0.42,
    Math.max(44, firstY - 6),
    Math.max(44, height - lastY - 6)
  );

  const startY = firstY - leadSpan;
  const endY = lastY + leadSpan;

  const segments = [
    `M ${centerX.toFixed(2)} ${startY.toFixed(2)}`,
    buildCubicWaveSegment(centerX, startY, anchors[0].x, anchors[0].y, 0.42, 0.52),
  ];

  for (let i = 0; i < anchors.length - 1; i += 1) {
    const curr = anchors[i];
    const next = anchors[i + 1];
    const midY = (curr.y + next.y) * 0.5;
    segments.push(buildCubicWaveSegment(curr.x, curr.y, troughX, midY, 0.38, 0.38));
    segments.push(buildCubicWaveSegment(troughX, midY, next.x, next.y, 0.38, 0.38));
  }

  segments.push(buildCubicWaveSegment(anchors[anchors.length - 1].x, lastY, centerX, endY, 0.52, 0.42));

  const totalSpan = Math.max(1, endY - startY);
  const fadeInEndPct = Math.max(4, Math.round(((firstY - startY) / totalSpan) * 70));
  const fadeOutStartPct = Math.min(
    96,
    Math.round((((lastY - startY) + leadSpan * 0.38) / totalSpan) * 100)
  );

  return {
    width,
    height,
    startY,
    endY,
    fadeInEndPct,
    fadeOutStartPct,
    pathD: segments.join(' '),
    anchors,
  };
};

const computeMilestoneFractions = (pathEl, totalLength, anchors) => {
  const sampleCount = 180;
  const samples = [];
  for (let i = 0; i <= sampleCount; i += 1) {
    const frac = i / sampleCount;
    const pt = pathEl.getPointAtLength(frac * totalLength);
    samples.push({ frac, x: pt.x, y: pt.y });
  }

  return anchors.map((anchor) => {
    let bestFrac = 0.5;
    let bestDist = Infinity;
    for (let i = 0; i < samples.length; i += 1) {
      const dx = samples[i].x - anchor.x;
      const dy = samples[i].y - anchor.y;
      const dist = dx * dx + dy * dy;
      if (dist < bestDist) {
        bestDist = dist;
        bestFrac = samples[i].frac;
      }
    }
    return bestFrac;
  });
};

export const Education = () => {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const progressPathRef = useRef(null);
  const sparkGroupRef = useRef(null);
  const nodeRefs = useRef([]);
  const cardRefs = useRef([]);
  const [curveGeom, setCurveGeom] = useState(null);

  const measureCurve = useCallback(() => {
    const stage = stageRef.current;
    const cards = cardRefs.current.filter(Boolean);
    if (!stage || cards.length === 0) return;

    const isDesktop = window.innerWidth >= 900;
    const nextGeom = buildCurveGeometry(stage, cards, isDesktop);
    if (nextGeom) {
      setCurveGeom((prev) => {
        if (
          prev &&
          prev.width === nextGeom.width &&
          prev.height === nextGeom.height &&
          prev.pathD === nextGeom.pathD
        ) {
          return prev;
        }
        return nextGeom;
      });
    }
  }, []);

  // Recompute SVG curve geometry cleanly on mount and resize
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    measureCurve();
    const resizeObserver = new ResizeObserver(measureCurve);
    resizeObserver.observe(stage);
    cardRefs.current.forEach((el) => {
      if (el) resizeObserver.observe(el);
    });
    window.addEventListener('resize', measureCurve);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', measureCurve);
    };
  }, [measureCurve]);

  // 1. Header & card entrances + desktop 3D hover tilt (runs once per breakpoint)
  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia(sectionRef);

    mm.add(
      {
        reduceMotion: '(prefers-reduced-motion: reduce)',
        isMobile: '(max-width: 899.98px)',
        isDesktop: '(min-width: 900px)',
      },
      (context) => {
        const { reduceMotion, isDesktop } = context.conditions;
        const milestones = Array.from(section.querySelectorAll('.edu-milestone-item'));

        if (reduceMotion) {
          milestones.forEach((item) => item.classList.add('is-illuminated'));
          return;
        }

        section.classList.add('education-animating');

        const badge = section.querySelector('.section-badge');
        const titleMasks = section.querySelectorAll('.section-main-heading .reveal-word-mask');
        const titleWords = section.querySelectorAll('.section-main-heading .reveal-word');
        const desc = section.querySelector('.section-sub-desc');

        const headerTl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top 78%',
            once: true,
          },
        });

        animateSectionHeader(headerTl, {
          badge,
          words: titleWords,
          masks: titleMasks,
          description: desc,
        });

        const tiltCleanups = [];

        milestones.forEach((item, idx) => {
          const card = item.querySelector('.education-card');
          const pills = item.querySelectorAll('.edu-pill');
          const isLeftCard = idx % 2 === 0;
          const xOffset = isDesktop ? (isLeftCard ? -38 : 38) : 20;
          const rotY = isDesktop ? (isLeftCard ? 6 : -6) : 0;

          let cardDone = false;

          const itemTl = gsap.timeline({
            scrollTrigger: {
              trigger: item,
              start: 'top 80%',
              once: true,
            },
            onComplete: () => {
              cardDone = true;
              if (idx === milestones.length - 1) {
                section.classList.remove('education-animating');
              }
            },
          });

          if (card) {
            itemTl.fromTo(
              card,
              { y: 26, x: xOffset, rotationY: rotY, scale: 0.96, opacity: 0 },
              {
                y: 0,
                x: 0,
                rotationY: 0,
                scale: 1,
                opacity: 1,
                duration: 0.78,
                ease: GSAP_EASE.reveal,
                clearProps: 'transform,opacity',
              },
              0.04
            );
          }

          if (pills.length > 0) {
            itemTl.fromTo(
              pills,
              { y: 10, scale: 0.92, opacity: 0 },
              {
                y: 0,
                scale: 1,
                opacity: 1,
                duration: 0.44,
                stagger: 0.06,
                ease: 'back.out(1.4)',
                clearProps: 'transform,opacity',
              },
              0.28
            );
          }

          if (isDesktop && card) {
            const rotXTo = gsap.quickTo(card, 'rotationX', { duration: 0.4, ease: 'power3.out' });
            const rotYTo = gsap.quickTo(card, 'rotationY', { duration: 0.4, ease: 'power3.out' });
            const yTo = gsap.quickTo(card, 'y', { duration: 0.4, ease: 'power3.out' });

            const onMove = (e) => {
              if (!cardDone) return;
              const rect = card.getBoundingClientRect();
              const rx = (e.clientX - rect.left) / rect.width;
              const ry = (e.clientY - rect.top) / rect.height;
              rotXTo((0.5 - ry) * 4);
              rotYTo((rx - 0.5) * 4.5);
              yTo(-4);
              card.style.setProperty('--edu-mx', `${Math.round(rx * 100)}%`);
              card.style.setProperty('--edu-my', `${Math.round(ry * 100)}%`);
            };

            const onLeave = () => {
              rotXTo(0);
              rotYTo(0);
              yTo(0);
            };

            card.addEventListener('pointermove', onMove, { passive: true });
            card.addEventListener('pointerleave', onLeave);
            tiltCleanups.push(() => {
              card.removeEventListener('pointermove', onMove);
              card.removeEventListener('pointerleave', onLeave);
              gsap.set(card, { clearProps: 'transform' });
            });
          }
        });

        return () => {
          tiltCleanups.forEach((fn) => fn());
          section.classList.remove('education-animating');
        };
      }
    );

    return () => {
      section.classList.remove('education-animating');
      mm.revert();
    };
  }, []);

  // 2. Curved SVG scroll draw + traveling spark (independently adapts on resize without resetting cards)
  useLayoutEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const progressPath = progressPathRef.current;
    const sparkGroup = sparkGroupRef.current;
    if (!section || !stage || !progressPath || !curveGeom) return;

    const mm = gsap.matchMedia(stageRef);

    mm.add(
      {
        reduceMotion: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        const milestones = Array.from(section.querySelectorAll('.edu-milestone-item'));
        const totalLength = progressPath.getTotalLength();

        if (context.conditions.reduceMotion) {
          nodeRefs.current.forEach((n) => n?.classList.add('is-illuminated'));
          gsap.set(progressPath, { strokeDasharray: totalLength, strokeDashoffset: 0 });
          if (sparkGroup) gsap.set(sparkGroup, { opacity: 0 });
          return;
        }

        const milestoneFractions = computeMilestoneFractions(
          progressPath,
          totalLength,
          curveGeom.anchors
        );

        const applyCurveProgress = (p, pathTotal) => {
          const clamped = Math.max(0, Math.min(1, p));

          if (sparkGroup) {
            const pt = progressPath.getPointAtLength(clamped * pathTotal);
            sparkGroup.setAttribute('transform', `translate(${pt.x}, ${pt.y})`);
            sparkGroup.style.opacity = clamped > 0.035 && clamped < 0.965 ? '1' : '0';
          }

          milestoneFractions.forEach((threshold, idx) => {
            const reached = clamped >= threshold - 0.012;
            nodeRefs.current[idx]?.classList.toggle('is-illuminated', reached);
            milestones[idx]?.classList.toggle('is-illuminated', reached);
          });
        };

        createScrollSvgPathDraw(stage, progressPath, {
          start: 'top 74%',
          end: 'bottom 80%',
          scrub: 0.45,
          onProgress: applyCurveProgress,
        });
      }
    );

    return () => {
      mm.revert();
    };
  }, [curveGeom]);

  return (
    <section className="section-container education-section" id="education" ref={sectionRef}>
      <div className="education-geometric-bg" aria-hidden="true" />
      <div className="education-ambient-glow" aria-hidden="true" />

      <div className="section-inner">
        <div className="education-journey-shell">
          <div className="section-header-center education-header-center">
            <span className="section-badge">ACADEMICS</span>
            <h2 className="section-main-heading" aria-label="Education and Background">
              <span className="reveal-word-mask" aria-hidden="true">
                <span className="reveal-word">Education</span>
              </span>{' '}
              <span className="reveal-word-mask" aria-hidden="true">
                <span className="reveal-word">&amp;</span>
              </span>{' '}
              <span className="highlight-text">
                <span className="reveal-word-mask" aria-hidden="true">
                  <span className="reveal-word">Background</span>
                </span>
              </span>
            </h2>
            <p className="section-sub-desc">
              Academic foundation that cultivated structured thinking, analytical skills, and discipline.
            </p>
          </div>

          <div className="education-curve-stage" ref={stageRef}>
            {/* Responsive Flowing Curved SVG Scroll Path */}
            {curveGeom && (
              <svg
                className="education-curve-svg"
                width={curveGeom.width}
                height={curveGeom.height}
                viewBox={`0 0 ${curveGeom.width} ${curveGeom.height}`}
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient
                    id="eduTrackFadeGrad"
                    gradientUnits="userSpaceOnUse"
                    x1="0"
                    y1={curveGeom.startY}
                    x2="0"
                    y2={curveGeom.endY}
                  >
                    <stop offset="0%" stopColor="var(--edu-track-color)" stopOpacity="0" />
                    <stop
                      offset={`${curveGeom.fadeInEndPct}%`}
                      stopColor="var(--edu-track-color)"
                      stopOpacity="1"
                    />
                    <stop
                      offset={`${curveGeom.fadeOutStartPct}%`}
                      stopColor="var(--edu-track-color)"
                      stopOpacity="1"
                    />
                    <stop offset="100%" stopColor="var(--edu-track-color)" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient
                    id="eduCurveGrad"
                    gradientUnits="userSpaceOnUse"
                    x1="0"
                    y1={curveGeom.startY}
                    x2="0"
                    y2={curveGeom.endY}
                  >
                    <stop offset="0%" stopColor="var(--edu-curve-start)" stopOpacity="0" />
                    <stop
                      offset={`${curveGeom.fadeInEndPct}%`}
                      stopColor="var(--edu-curve-start)"
                      stopOpacity="1"
                    />
                    <stop offset="50%" stopColor="var(--edu-curve-mid)" stopOpacity="1" />
                    <stop
                      offset={`${curveGeom.fadeOutStartPct}%`}
                      stopColor="var(--edu-curve-start)"
                      stopOpacity="1"
                    />
                    <stop offset="100%" stopColor="var(--edu-curve-start)" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Base subtle dashed guide curve */}
                <path
                  className="education-curve-track"
                  d={curveGeom.pathD}
                  stroke="url(#eduTrackFadeGrad)"
                  strokeWidth="2"
                  strokeDasharray="5 7"
                  strokeLinecap="round"
                />

                {/* Animated GSAP ScrollTrigger curve */}
                <path
                  ref={progressPathRef}
                  className="education-curve-progress"
                  d={curveGeom.pathD}
                  stroke="url(#eduCurveGrad)"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />

                {/* Traveling glowing spark riding along the curve */}
                <g ref={sparkGroupRef} className="education-curve-spark" opacity="0">
                  <circle r="11" className="edu-spark-halo" />
                  <circle r="5" className="edu-spark-core" />
                </g>
              </svg>
            )}

            {/* Anchored Milestone Junction Nodes directly on the curve bends */}
            {curveGeom?.anchors.map((pt, idx) => (
              <div
                key={`edu-node-${idx}`}
                ref={(el) => {
                  nodeRefs.current[idx] = el;
                }}
                className="edu-curve-node"
                style={{ left: `${pt.x}px`, top: `${pt.y}px` }}
                aria-hidden="true"
              >
                <span className="edu-curve-node-ring" />
                <span className="edu-curve-node-core" />
              </div>
            ))}

            <div className="education-curve-grid">
              {educationData.map((edu, idx) => {
                const isLeftCard = idx % 2 === 0;
                const stepNum = String(educationData.length - idx).padStart(2, '0');
                const EmblemIcon = idx === 0 ? FaGraduationCap : FaUniversity;

                return (
                  <div
                    key={idx}
                    className={`edu-milestone-item ${isLeftCard ? 'edu-side-left' : 'edu-side-right'}`}
                  >
                    <article
                      className="education-card"
                      ref={(el) => {
                        cardRefs.current[idx] = el;
                      }}
                    >
                      <div className="edu-card-accent-bar" aria-hidden="true" />

                      <div className="edu-card-top">
                        <div className="edu-icon-banner">
                          <EmblemIcon size={24} />
                        </div>

                        <div className="edu-top-meta">
                          <div className="edu-tag-row">
                            <span className="edu-type-tag">{edu.type}</span>
                            <span className="edu-step-badge">Stage {stepNum}</span>
                          </div>
                          <h3 className="edu-degree">{edu.degree}</h3>
                          <h4 className="edu-institution">
                            <FaCompass size={12} className="edu-inst-icon" aria-hidden="true" />
                            <span>{edu.institution}</span>
                          </h4>
                        </div>
                      </div>

                      <p className="edu-desc">{edu.description}</p>

                      <div className="edu-highlights-row">
                        {edu.highlights?.map((hl, hIdx) => (
                          <div key={hIdx} className="edu-pill">
                            {hIdx % 2 === 0 ? (
                              <FaAward size={12} className="edu-pill-icon" />
                            ) : (
                              <FaBookOpen size={12} className="edu-pill-icon" />
                            )}
                            <span>{hl}</span>
                          </div>
                        ))}
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Education;
