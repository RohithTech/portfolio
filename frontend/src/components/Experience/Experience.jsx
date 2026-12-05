import React, { useLayoutEffect, useRef, useState, useEffect } from 'react';
import { experienceData } from '../../data/portfolioData';
import {
  FaBriefcase,
  FaCode,
  FaServer,
  FaCodeBranch,
  FaLayerGroup,
  FaDatabase,
  FaArrowRight,
  FaCheck,
} from 'react-icons/fa';
import { TechIcon } from '../TechStack/TechIcons';
import {
  gsap,
  GSAP_EASE,
  animateSectionHeader,
  createScrollLineDraw,
  createViewportLoopTrigger,
  prefersReducedMotion,
} from '../../utils/gsapAnimations';
import './Experience.css';

const PILLAR_DETAILS = [
  {
    id: 'frontend',
    index: '01',
    tag: 'Frontend Craft',
    title: 'Interactive React Interfaces',
    icon: FaCode,
    stack: ['React.js', 'JavaScript', 'CSS3'],
    flowTitle: 'Component & UI Pipeline',
    flowSteps: [
      { label: 'Modular JSX', meta: 'Reusable UI' },
      { label: 'State & Hooks', meta: 'Dynamic Flow' },
      { label: 'Responsive CSS', meta: 'All Viewports' },
    ],
    snippetTitle: 'ui-architecture.jsx',
    snippetLines: [
      'const View = () => {',
      '  const [ready, setReady] = useState(true);',
      '  return <ResponsiveGrid active={ready} />;',
      '};',
    ],
  },
  {
    id: 'backend',
    index: '02',
    tag: 'API & Data Layer',
    title: 'RESTful Backend & MongoDB',
    icon: FaServer,
    stack: ['Node.js', 'Express.js', 'MongoDB'],
    flowTitle: 'MERN Request Lifecycle',
    flowSteps: [
      { label: 'REST Endpoint', meta: 'JSON Route' },
      { label: 'Express / Node', meta: 'Validation' },
      { label: 'MongoDB Store', meta: 'CRUD Schema' },
    ],
    snippetTitle: 'api-controller.js',
    snippetLines: [
      'router.get("/api/projects", async (req, res) => {',
      '  const items = await Model.find().lean();',
      '  return res.status(200).json({ ok: true, items });',
      '});',
    ],
  },
  {
    id: 'workflow',
    index: '03',
    tag: 'Engineering Workflow',
    title: 'Git & Collaborative Standards',
    icon: FaCodeBranch,
    stack: ['Git', 'GitHub'],
    flowTitle: 'Version Control Discipline',
    flowSteps: [
      { label: 'Feature Branch', meta: 'Clean Scope' },
      { label: 'Atomic Commits', meta: 'Traceable' },
      { label: 'PR Integration', meta: 'Code Standards' },
    ],
    snippetTitle: 'git-workflow.sh',
    snippetLines: [
      '$ git checkout -b feat/api-integration',
      '$ git commit -m "feat: connect REST endpoints"',
      '$ git push origin feat/api-integration',
      '// Ready for review & merge',
    ],
  },
];

const CORE_STACK = ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'JavaScript', 'Git', 'GitHub'];

export const Experience = () => {
  const sectionRef = useRef(null);
  const railTrackRef = useRef(null);
  const railProgressRef = useRef(null);
  const dossierRef = useRef(null);
  const workbenchRef = useRef(null);
  const workbenchBodyRef = useRef(null);

  const [activePillarIdx, setActivePillarIdx] = useState(0);
  const [isAutoPaused, setIsAutoPaused] = useState(false);
  const isInViewRef = useRef(false);

  const primaryExp = experienceData[0];
  const activePillar = PILLAR_DETAILS[activePillarIdx] || PILLAR_DETAILS[0];

  // Auto-cycle active engineering pillar gently while visible and not hovered/selected manually
  useEffect(() => {
    if (isAutoPaused || prefersReducedMotion()) return;

    const intervalId = window.setInterval(() => {
      if (isInViewRef.current) {
        setActivePillarIdx((prev) => (prev + 1) % PILLAR_DETAILS.length);
      }
    }, 4400);

    return () => window.clearInterval(intervalId);
  }, [isAutoPaused]);

  // Smooth GSAP micro-transition whenever the active pillar changes in the Workbench panel
  useLayoutEffect(() => {
    const bodyEl = workbenchBodyRef.current;
    if (!bodyEl || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const flowNodes = bodyEl.querySelectorAll('.exp-flow-node');
      const codeLines = bodyEl.querySelectorAll('.exp-code-line');

      gsap.fromTo(
        bodyEl,
        { y: 10, opacity: 0.45 },
        { y: 0, opacity: 1, duration: 0.38, ease: 'power3.out', clearProps: 'transform,opacity' }
      );

      if (flowNodes.length > 0) {
        gsap.fromTo(
          flowNodes,
          { y: 8, scale: 0.96, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.42,
            stagger: 0.07,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      }

      if (codeLines.length > 0) {
        gsap.fromTo(
          codeLines,
          { x: -8, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.34,
            stagger: 0.05,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          }
        );
      }
    }, workbenchBodyRef);

    return () => ctx.revert();
  }, [activePillarIdx]);

  // Main section ScrollTrigger choreography + desktop cursor spotlight tilt
  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia(sectionRef);

    mm.add(
      {
        reduceMotion: '(prefers-reduced-motion: reduce)',
        isMobile: '(max-width: 959.98px)',
        isDesktop: '(min-width: 960px)',
      },
      (context) => {
        const { reduceMotion, isDesktop } = context.conditions;
        const milestones = section.querySelectorAll('.timeline-milestone-item');

        if (reduceMotion) {
          milestones.forEach((item) => item.classList.add('is-illuminated'));
          return;
        }

        section.classList.add('experience-animating');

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

        // Progressive ScrollTrigger timeline rail drawing (bridges seamlessly into Education)
        createScrollLineDraw(railTrackRef.current, railProgressRef.current, {
          start: 'top 72%',
          end: 'bottom 68%',
          scrub: 0.45,
        });

        const milestone = milestones[0];
        const node = milestone?.querySelector('.milestone-node');
        const dossier = dossierRef.current;
        const workbench = workbenchRef.current;
        const pillarRows = section.querySelectorAll('.exp-pillar-btn');
        const stackChips = section.querySelectorAll('.exp-stack-chip');

        let entranceDone = false;

        if (dossier) {
          gsap.set(dossier, {
            x: isDesktop ? -34 : 0,
            y: 26,
            rotationY: isDesktop ? 6 : 0,
            opacity: 0,
            transformOrigin: 'center center',
          });
        }
        if (workbench) {
          gsap.set(workbench, {
            x: isDesktop ? 34 : 0,
            y: 30,
            rotationY: isDesktop ? -6 : 0,
            opacity: 0,
            transformOrigin: 'center center',
          });
        }
        if (pillarRows.length > 0) {
          gsap.set(pillarRows, { y: 14, opacity: 0 });
        }
        if (stackChips.length > 0) {
          gsap.set(stackChips, { scale: 0.86, y: 10, opacity: 0 });
        }

        const contentTl = gsap.timeline({
          scrollTrigger: {
            trigger: milestone || section,
            start: 'top 78%',
            once: true,
            onEnter: () => milestone?.classList.add('is-illuminated'),
          },
          onComplete: () => {
            entranceDone = true;
            section.classList.remove('experience-animating');
          },
        });

        if (node) {
          contentTl.fromTo(
            node,
            { scale: 0.6, opacity: 0.35 },
            {
              scale: 1,
              opacity: 1,
              duration: 0.55,
              ease: 'back.out(1.7)',
              clearProps: 'transform,opacity',
            },
            0
          );
        }

        if (dossier) {
          contentTl.to(
            dossier,
            {
              x: 0,
              y: 0,
              rotationY: 0,
              opacity: 1,
              duration: 0.85,
              ease: GSAP_EASE.reveal,
              clearProps: 'transform,opacity',
            },
            0.08
          );
        }

        if (workbench) {
          contentTl.to(
            workbench,
            {
              x: 0,
              y: 0,
              rotationY: 0,
              opacity: 1,
              duration: 0.9,
              ease: GSAP_EASE.reveal,
              clearProps: 'transform,opacity',
            },
            0.16
          );
        }

        if (pillarRows.length > 0) {
          contentTl.to(
            pillarRows,
            {
              y: 0,
              opacity: 1,
              duration: 0.5,
              stagger: 0.09,
              ease: GSAP_EASE.reveal,
              clearProps: 'transform,opacity',
            },
            0.3
          );
        }

        if (stackChips.length > 0) {
          contentTl.to(
            stackChips,
            {
              scale: 1,
              y: 0,
              opacity: 1,
              duration: 0.42,
              stagger: 0.04,
              ease: 'back.out(1.5)',
              clearProps: 'transform,opacity',
            },
            0.48
          );
        }

        // Subtle interactive 3D pointer tilt + spotlight on the two panels (desktop)
        const tiltCleanups = [];
        if (isDesktop) {
          [dossier, workbench].forEach((panel) => {
            if (!panel) return;
            const rotXTo = gsap.quickTo(panel, 'rotationX', { duration: 0.4, ease: 'power3.out' });
            const rotYTo = gsap.quickTo(panel, 'rotationY', { duration: 0.4, ease: 'power3.out' });

            const onMove = (e) => {
              if (!entranceDone) return;
              const rect = panel.getBoundingClientRect();
              const rx = (e.clientX - rect.left) / rect.width;
              const ry = (e.clientY - rect.top) / rect.height;
              rotXTo((0.5 - ry) * 3.5);
              rotYTo((rx - 0.5) * 4);
              panel.style.setProperty('--exp-mx', `${Math.round(rx * 100)}%`);
              panel.style.setProperty('--exp-my', `${Math.round(ry * 100)}%`);
            };

            const onLeave = () => {
              rotXTo(0);
              rotYTo(0);
            };

            panel.addEventListener('pointermove', onMove, { passive: true });
            panel.addEventListener('pointerleave', onLeave);
            tiltCleanups.push(() => {
              panel.removeEventListener('pointermove', onMove);
              panel.removeEventListener('pointerleave', onLeave);
              gsap.set(panel, { clearProps: 'transform' });
            });
          });
        }

        createViewportLoopTrigger(section, {
          onPlay: () => {
            isInViewRef.current = true;
          },
          onPause: () => {
            isInViewRef.current = false;
          },
        });

        return () => {
          tiltCleanups.forEach((fn) => fn());
          section.classList.remove('experience-animating');
        };
      }
    );

    return () => {
      section.classList.remove('experience-animating');
      mm.revert();
    };
  }, []);

  const handleSelectPillar = (idx) => {
    setActivePillarIdx(idx);
    setIsAutoPaused(true);
  };

  return (
    <section className="section-container experience-section" id="experience" ref={sectionRef}>
      <div className="experience-ambient-glow" aria-hidden="true" />
      <div className="experience-grid-mesh" aria-hidden="true" />

      <div className="section-inner">
        <div className="section-header-center">
          <span className="section-badge">CAREER PATH</span>
          <h2 className="section-main-heading" aria-label="Practical Experience">
            <span className="reveal-word-mask" aria-hidden="true">
              <span className="reveal-word">Practical</span>
            </span>{' '}
            <span className="highlight-text">
              <span className="reveal-word-mask" aria-hidden="true">
                <span className="reveal-word">Experience</span>
              </span>
            </span>
          </h2>
          <p className="section-sub-desc">
            Hands-on development experience building, connecting, and shipping full-stack web applications.
          </p>
        </div>

        <div className="experience-timeline">
          {/* Continuous Vertical Timeline Rail (bridges into Education below) */}
          <div
            className="timeline-rail-track experience-rail-track"
            ref={railTrackRef}
            aria-hidden="true"
          >
            <div className="timeline-rail-progress" ref={railProgressRef} />
          </div>

          <div className="timeline-milestone-item">
            <div className="milestone-node" aria-hidden="true">
              <span className="milestone-node-core" />
            </div>

            {primaryExp && (
              <div
                className="exp-showcase-grid"
                onMouseEnter={() => setIsAutoPaused(true)}
                onMouseLeave={() => setIsAutoPaused(false)}
              >
                {/* Left Column: Role Dossier & Interactive Responsibility Pillars */}
                <article className="exp-dossier-card" ref={dossierRef}>
                  <div className="exp-dossier-header">
                    <div className="exp-role-identity">
                      <div className="exp-emblem-box">
                        <FaBriefcase size={19} />
                      </div>
                      <div>
                        <div className="exp-meta-line">
                          <span className="exp-live-pill">
                            <span className="exp-live-dot" aria-hidden="true" />
                            <span>{primaryExp.type}</span>
                          </span>
                          <span className="exp-duration-tag">3 Months</span>
                        </div>
                        <h3 className="timeline-role exp-role-heading">{primaryExp.role}</h3>
                        <h4 className="timeline-company exp-company-heading">{primaryExp.company}</h4>
                      </div>
                    </div>
                  </div>

                  <div className="exp-pillars-label">
                    <span>Key Engineering Contributions</span>
                    <span className="exp-pillars-hint">Select to inspect</span>
                  </div>

                  <div className="exp-pillars-list" role="tablist" aria-label="Experience highlights">
                    {primaryExp.points.map((point, idx) => {
                      const detail = PILLAR_DETAILS[idx] || PILLAR_DETAILS[0];
                      const IconComp = detail.icon;
                      const isActive = idx === activePillarIdx;

                      return (
                        <button
                          key={detail.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          className={`exp-pillar-btn ${isActive ? 'is-active' : ''}`}
                          onClick={() => handleSelectPillar(idx)}
                        >
                          <span className="exp-pillar-index">{detail.index}</span>
                          <span className="exp-pillar-icon">
                            <IconComp size={14} />
                          </span>
                          <span className="exp-pillar-copy">
                            <span className="exp-pillar-tag">{detail.tag}</span>
                            <span className="exp-pillar-text">{point}</span>
                          </span>
                          <FaArrowRight size={11} className="exp-pillar-arrow" aria-hidden="true" />
                        </button>
                      );
                    })}
                  </div>

                  <div className="exp-stack-footer">
                    <span className="exp-stack-caption">Core Stack Used</span>
                    <div className="exp-stack-chips">
                      {CORE_STACK.map((tech) => (
                        <span key={tech} className="exp-stack-chip">
                          <TechIcon name={tech} size={13} />
                          <span>{tech}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </article>

                {/* Right Column: Interactive Engineering Workbench Preview */}
                <aside className="exp-workbench-panel" ref={workbenchRef} aria-live="polite">
                  <div className="exp-workbench-topbar">
                    <div className="exp-window-dots" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                    </div>
                    <span className="exp-workbench-filename">{activePillar.snippetTitle}</span>
                    <span className="exp-workbench-badge">
                      <FaLayerGroup size={11} />
                      <span>{activePillar.index} / 03</span>
                    </span>
                  </div>

                  <div className="exp-workbench-body" ref={workbenchBodyRef}>
                    <div className="exp-workbench-head">
                      <span className="exp-workbench-kicker">{activePillar.tag}</span>
                      <h4 className="exp-workbench-title">{activePillar.title}</h4>
                    </div>

                    {/* Visual Architecture Pipeline */}
                    <div className="exp-flow-card">
                      <div className="exp-flow-caption">
                        <FaDatabase size={11} />
                        <span>{activePillar.flowTitle}</span>
                      </div>

                      <div className="exp-flow-track">
                        {activePillar.flowSteps.map((step, sIdx) => (
                          <React.Fragment key={step.label}>
                            <div className="exp-flow-node">
                              <span className="exp-flow-check">
                                <FaCheck size={9} />
                              </span>
                              <span className="exp-flow-label">{step.label}</span>
                              <span className="exp-flow-meta">{step.meta}</span>
                            </div>
                            {sIdx < activePillar.flowSteps.length - 1 && (
                              <span className="exp-flow-connector" aria-hidden="true">
                                <span className="exp-flow-pulse" />
                              </span>
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>

                    {/* Clean Code / Workflow Snapshot */}
                    <div className="exp-code-block" aria-label="Architecture snippet">
                      {activePillar.snippetLines.map((line, lIdx) => (
                        <div key={lIdx} className="exp-code-line">
                          <span className="exp-code-ln">{lIdx + 1}</span>
                          <code>{line}</code>
                        </div>
                      ))}
                    </div>

                    {/* Focused Pillar Tech Pills */}
                    <div className="exp-focus-stack">
                      {activePillar.stack.map((tech) => (
                        <span key={tech} className="exp-focus-pill">
                          <TechIcon name={tech} size={13} />
                          <span>{tech}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </aside>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Experience;
