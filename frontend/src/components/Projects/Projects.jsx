import React, { useLayoutEffect, useRef, useState, useCallback } from 'react';
import { projectsData } from '../../data/portfolioData';
import { FaFolder, FaGithub, FaExternalLinkAlt, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { TechIcon } from '../TechStack/TechIcons';
import ProjectsBackdrop from './ProjectsBackdrop';
import {
  gsap,
  GSAP_EASE,
  animateSectionHeader,
  createViewportLoopTrigger,
} from '../../utils/gsapAnimations';
import './Projects.css';

export const Projects = () => {
  const sectionRef = useRef(null);
  const gridRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia(sectionRef);

    mm.add(
      {
        reduceMotion: '(prefers-reduced-motion: reduce)',
        isMobile: '(max-width: 1099.98px)',
        isDesktop: '(min-width: 1100px)',
      },
      (context) => {
        const { reduceMotion, isDesktop } = context.conditions;
        if (reduceMotion) return;

        section.classList.add('projects-animating');

        const badge = section.querySelector('.section-badge');
        const titleMasks = section.querySelectorAll('.section-main-heading .reveal-word-mask');
        const titleWords = section.querySelectorAll('.section-main-heading .reveal-word');
        const desc = section.querySelector('.section-sub-desc');
        const cards = Array.from(section.querySelectorAll('.project-card'));
        const previews = section.querySelectorAll('.project-preview-media');
        const previewImgs = section.querySelectorAll('.project-preview-img');
        const previewBadges = section.querySelectorAll('.project-preview-badge');
        const cardHeaders = section.querySelectorAll('.project-card-header');
        const cardDescs = section.querySelectorAll('.project-description');
        const cardFooters = section.querySelectorAll('.project-card-footer');
        const sheenBeams = section.querySelectorAll('.project-sheen-beam');

        let entranceComplete = false;
        let isSectionInView = false;

        // Ambient sequential GSAP specular light sweep across the 3 project cards
        const sheenTl =
          sheenBeams.length > 0
            ? gsap.timeline({
              repeat: -1,
              repeatDelay: 3.4,
              paused: true,
            })
            : null;

        if (sheenTl && sheenBeams.length > 0) {
          gsap.set(sheenBeams, { xPercent: -145, opacity: 0 });
          sheenTl.fromTo(
            sheenBeams,
            { xPercent: -145, opacity: 0 },
            {
              xPercent: 285,
              opacity: 1,
              duration: 1.25,
              stagger: 0.24,
              ease: 'power2.inOut',
            }
          );
        }

        const fromConfigs = [
          // Card 01: Sweeps up from far bottom-left corner
          {
            x: -170,
            y: 120,
            rotationX: 8,
            rotationY: 22,
            rotationZ: -10,
            scale: 0.76,
            opacity: 0,
            transformOrigin: 'center center',
          },
          // Card 02: Rises cleanly from deep lower-center
          {
            x: 0,
            y: 165,
            rotationX: 18,
            rotationY: 0,
            rotationZ: 0,
            scale: 0.72,
            opacity: 0,
            transformOrigin: 'center center',
          },
          // Card 03: Glides diagonally in from upper-right corner
          {
            x: 170,
            y: -105,
            rotationX: -8,
            rotationY: -22,
            rotationZ: 10,
            scale: 0.76,
            opacity: 0,
            transformOrigin: 'center center',
          },
          // Card 04: Glides smoothly from right in scrollable track
          {
            x: 170,
            y: 90,
            rotationX: 8,
            rotationY: -18,
            rotationZ: 8,
            scale: 0.78,
            opacity: 0,
            transformOrigin: 'center center',
          },
        ];

        // Pre-hide cards & internal layers cleanly before ScrollTrigger fires
        if (isDesktop && cards.length >= 3) {
          cards.forEach((card, idx) => {
            gsap.set(
              card,
              fromConfigs[idx % fromConfigs.length] || {
                y: 40,
                scale: 0.9,
                opacity: 0,
                transformOrigin: 'center center',
              }
            );
          });
        } else {
          cards.forEach((card, idx) => {
            const fromLeft = idx % 2 === 0;
            gsap.set(card, {
              x: fromLeft ? -72 : 72,
              y: 36,
              rotationY: fromLeft ? 12 : -12,
              rotationZ: fromLeft ? -4 : 4,
              scale: 0.86,
              opacity: 0,
              transformOrigin: 'center center',
            });
          });
        }

        if (previews.length > 0) {
          gsap.set(previews, {
            clipPath: 'inset(0% 0% 100% 0%)',
            scale: 1.16,
            opacity: 0.6,
          });
        }
        if (previewBadges.length > 0) {
          gsap.set(previewBadges, { scale: 0.65, y: -10, opacity: 0 });
        }
        if (cardHeaders.length > 0) {
          gsap.set(cardHeaders, { y: 18, opacity: 0 });
        }
        if (cardDescs.length > 0) {
          gsap.set(cardDescs, { y: 14, opacity: 0 });
        }
        if (cardFooters.length > 0) {
          gsap.set(cardFooters, { y: 12, opacity: 0 });
        }

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
          onComplete: () => {
            entranceComplete = true;
            section.classList.remove('projects-animating');
            if (previews.length > 0) {
              gsap.set(previews, { clearProps: 'transform' });
            }
            if (isSectionInView) {
              sheenTl?.play(0);
            }
          },
          onReverseComplete: () => {
            entranceComplete = false;
            sheenTl?.pause(0);
            section.classList.add('projects-animating');
          },
        });

        animateSectionHeader(tl, {
          badge,
          words: titleWords,
          masks: titleMasks,
          description: desc,
        });

        // 1. Tri-Directional Spatial Fly-In (Left-Bottom, Deep Center, Upper-Right + Scrollable Track)
        if (isDesktop && cards.length >= 3) {
          const arrivalOffsets = [0.22, 0.34, 0.46, 0.56];
          cards.forEach((card, idx) => {
            const fromVars =
              fromConfigs[idx % fromConfigs.length] || { y: 40, scale: 0.9, opacity: 0 };
            tl.fromTo(
              card,
              fromVars,
              {
                x: 0,
                y: 0,
                rotationX: 0,
                rotationY: 0,
                rotationZ: 0,
                scale: 1,
                opacity: 1,
                duration: 1.05,
                ease: 'power4.out',
              },
              arrivalOffsets[idx] ?? 0.46 + (idx - 2) * 0.1
            );
          });
        } else {
          cards.forEach((card, idx) => {
            const fromLeft = idx % 2 === 0;
            tl.fromTo(
              card,
              {
                x: fromLeft ? -72 : 72,
                y: 36,
                rotationY: fromLeft ? 12 : -12,
                rotationZ: fromLeft ? -4 : 4,
                scale: 0.86,
                opacity: 0,
              },
              {
                x: 0,
                y: 0,
                rotationY: 0,
                rotationZ: 0,
                scale: 1,
                opacity: 1,
                duration: 0.85,
                ease: 'power3.out',
              },
              0.24 + idx * 0.12
            );
          });
        }

        // 2. GSAP Clip-Path Shutter Wipe on Project Preview Media
        if (previews.length > 0) {
          tl.to(
            previews,
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              scale: 1,
              opacity: 1,
              duration: 0.85,
              stagger: 0.12,
              ease: 'power3.inOut',
            },
            0.44
          );
        }

        if (previewBadges.length > 0) {
          tl.to(
            previewBadges,
            {
              scale: 1,
              y: 0,
              opacity: 1,
              duration: 0.48,
              stagger: 0.12,
              ease: 'back.out(1.9)',
            },
            0.72
          );
        }

        // 3. Cascading Card Content & Tech-Tag Wave
        if (cardHeaders.length > 0) {
          tl.to(
            cardHeaders,
            {
              y: 0,
              opacity: 1,
              duration: 0.52,
              stagger: 0.12,
              ease: GSAP_EASE.reveal,
            },
            0.58
          );
        }

        if (cardDescs.length > 0) {
          tl.to(
            cardDescs,
            {
              y: 0,
              opacity: 1,
              duration: 0.52,
              stagger: 0.12,
              ease: GSAP_EASE.reveal,
            },
            0.66
          );
        }

        cards.forEach((card, idx) => {
          const tags = card.querySelectorAll('.tech-tag');
          if (tags.length > 0) {
            tl.fromTo(
              tags,
              { y: 12, scale: 0.86, opacity: 0 },
              {
                y: 0,
                scale: 1,
                opacity: 1,
                duration: 0.44,
                stagger: 0.04,
                ease: 'back.out(1.5)',
              },
              0.74 + idx * 0.1
            );
          }
        });

        if (cardFooters.length > 0) {
          tl.to(
            cardFooters,
            {
              y: 0,
              opacity: 1,
              duration: 0.48,
              stagger: 0.12,
              ease: GSAP_EASE.reveal,
            },
            0.86
          );
        }

        // 4. Subtle scroll-driven inner screenshot depth parallax on desktop
        if (isDesktop && previewImgs.length > 0) {
          gsap.fromTo(
            previewImgs,
            { scale: 1.03, yPercent: -1.5 },
            {
              scale: 1.03,
              yPercent: 1.5,
              ease: GSAP_EASE.linear,
              scrollTrigger: {
                trigger: section,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.85,
              },
            }
          );
        }

        // 5. GSAP Focus Spotlight & 3D Perspective Tilt on Desktop Hover
        const cardCleanups = [];
        if (isDesktop && cards.length > 0) {
          cards.forEach((card) => {
            const glare = card.querySelector('.project-card-glare');
            const rotXTo = gsap.quickTo(card, 'rotationX', { duration: 0.4, ease: 'power3.out' });
            const rotYTo = gsap.quickTo(card, 'rotationY', { duration: 0.4, ease: 'power3.out' });
            const liftTo = gsap.quickTo(card, 'y', { duration: 0.4, ease: 'power3.out' });
            const scaleTo = gsap.quickTo(card, 'scale', { duration: 0.4, ease: 'power3.out' });
            const glareX = glare
              ? gsap.quickTo(glare, 'x', { duration: 0.35, ease: 'power2.out' })
              : null;
            const glareY = glare
              ? gsap.quickTo(glare, 'y', { duration: 0.35, ease: 'power2.out' })
              : null;
            const glareOpacity = glare
              ? gsap.quickTo(glare, 'opacity', { duration: 0.3, ease: 'power2.out' })
              : null;

            if (glare) {
              gsap.set(glare, { xPercent: -50, yPercent: -50, opacity: 0 });
            }

            const onPointerEnter = () => {
              if (!entranceComplete) return;
              sheenTl?.pause();
              const siblings = cards.filter((c) => c !== card);
              gsap.to(siblings, {
                opacity: 0.72,
                scale: 0.98,
                duration: 0.36,
                ease: 'power2.out',
                overwrite: 'auto',
              });
              gsap.to(card, {
                opacity: 1,
                duration: 0.3,
                ease: 'power2.out',
                overwrite: 'auto',
              });
            };

            const onPointerMove = (e) => {
              if (!entranceComplete) return;
              const rect = card.getBoundingClientRect();
              const relX = (e.clientX - rect.left) / rect.width;
              const relY = (e.clientY - rect.top) / rect.height;
              rotXTo((0.5 - relY) * 5.2);
              rotYTo((relX - 0.5) * 6);
              liftTo(-8);
              scaleTo(1.015);
              if (glareX && glareY && glareOpacity) {
                glareX(e.clientX - rect.left);
                glareY(e.clientY - rect.top);
                glareOpacity(1);
              }
            };

            const onPointerLeave = () => {
              if (!entranceComplete) return;
              rotXTo(0);
              rotYTo(0);
              liftTo(0);
              scaleTo(1);
              glareOpacity?.(0);
              gsap.to(cards, {
                opacity: 1,
                scale: 1,
                duration: 0.38,
                ease: 'power2.out',
                overwrite: 'auto',
              });
              if (isSectionInView) {
                sheenTl?.play();
              }
            };

            card.addEventListener('pointerenter', onPointerEnter);
            card.addEventListener('pointermove', onPointerMove, { passive: true });
            card.addEventListener('pointerleave', onPointerLeave);

            cardCleanups.push(() => {
              card.removeEventListener('pointerenter', onPointerEnter);
              card.removeEventListener('pointermove', onPointerMove);
              card.removeEventListener('pointerleave', onPointerLeave);
              gsap.set(card, { clearProps: 'transform,opacity' });
            });
          });
        }

        createViewportLoopTrigger(section, {
          onPlay: () => {
            isSectionInView = true;
            if (entranceComplete) {
              sheenTl?.play();
            }
          },
          onPause: () => {
            isSectionInView = false;
            sheenTl?.pause();
          },
        });

        return () => {
          sheenTl?.kill();
          cardCleanups.forEach((fn) => fn());
          section.classList.remove('projects-animating');
        };
      }
    );

    return () => {
      section.classList.remove('projects-animating');
      mm.revert();
    };
  }, []);

  const handleGridScroll = useCallback(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const cards = grid.querySelectorAll('.project-card');
    if (!cards.length) return;

    if (grid.scrollLeft <= 4) {
      setActiveIndex(0);
      return;
    }
    if (grid.scrollLeft + grid.clientWidth >= grid.scrollWidth - 8) {
      setActiveIndex(cards.length - 1);
      return;
    }

    let closestIdx = 0;
    let minDist = Infinity;
    cards.forEach((card, idx) => {
      const dist = Math.abs(card.offsetLeft - grid.scrollLeft);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = idx;
      }
    });
    setActiveIndex(closestIdx);
  }, []);

  const scrollToCard = (index) => {
    const grid = gridRef.current;
    if (!grid) return;
    const cards = grid.querySelectorAll('.project-card');
    if (!cards.length) return;
    const clamped = Math.max(0, Math.min(index, cards.length - 1));
    const maxScroll = Math.max(0, grid.scrollWidth - grid.clientWidth);
    const firstCard = cards[0];
    const secondCard = cards[1];
    const cardStep = secondCard
      ? secondCard.offsetLeft - firstCard.offsetLeft
      : firstCard.offsetWidth + 28;

    let targetLeft =
      clamped === cards.length - 1
        ? maxScroll
        : Math.min(Math.max(0, cards[clamped].offsetLeft - 6), maxScroll);

    // Ensure Previous/Next steps always advance visibly even when multiple cards fit on screen
    if (clamped < activeIndex && targetLeft >= grid.scrollLeft - 4) {
      targetLeft = Math.max(0, grid.scrollLeft - cardStep);
    } else if (clamped > activeIndex && targetLeft <= grid.scrollLeft + 4) {
      targetLeft = Math.min(maxScroll, grid.scrollLeft + cardStep);
    }

    grid.scrollTo({
      left: targetLeft,
      behavior: 'smooth',
    });
  };

  return (
    <section className="section-container projects-section" id="projects" ref={sectionRef}>
      <ProjectsBackdrop sectionRef={sectionRef} />

      <div className="section-inner">
        <div className="section-header-center">
          <span className="section-badge">PORTFOLIO</span>
          <h2 className="section-main-heading" aria-label="Featured Projects">
            <span className="reveal-word-mask" aria-hidden="true">
              <span className="reveal-word">Featured</span>
            </span>{' '}
            <span className="highlight-text">
              <span className="reveal-word-mask" aria-hidden="true">
                <span className="reveal-word">Projects</span>
              </span>
            </span>
          </h2>
          <p className="section-sub-desc">
            A selection of full-stack and web development projects built with modern technologies.
          </p>
        </div>

        <div className="projects-grid" ref={gridRef} onScroll={handleGridScroll}>
          {projectsData.map((project, idx) => {
            const previewSrc = project.image || project.screenshot || project.preview;
            const indexLabel = String(idx + 1).padStart(2, '0');
            const hasGithub = Boolean(project.github && project.github !== '#');
            const hasLiveDemo = Boolean(project.liveDemo && project.liveDemo !== '#');

            return (
              <article key={project.id} className="project-card">
                <div className="project-card-glare" aria-hidden="true" />
                <div className="project-card-sheen" aria-hidden="true">
                  <span className="project-sheen-beam" />
                </div>

                {/* Visual Preview Frame */}
                <div className="project-preview-frame">
                  <span className="project-preview-badge">{indexLabel}</span>
                  <div className="project-preview-media">
                    {previewSrc ? (
                      <img
                        src={previewSrc}
                        alt={`${project.title} preview`}
                        className="project-preview-img"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <div className="project-blueprint-preview" aria-hidden="true">
                        <div className="blueprint-stack-stage">
                          <div className="blueprint-core-folder">
                            <FaFolder size={22} />
                          </div>
                          <div className="blueprint-nodes-row">
                            {project.tags.slice(0, 4).map((tag) => (
                              <span key={tag} className="blueprint-node-chip">
                                <TechIcon name={tag} size={16} />
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Content Body */}
                <div className="project-card-body">
                  <div className="project-card-header">
                    <span className="project-index-tag">
                      {project.category || `Project ${indexLabel}`}
                    </span>
                    <h3 className="project-title">{project.title}</h3>
                  </div>

                  <p className="project-description">{project.description}</p>

                  <div className="project-tech-tags">
                    {project.tags.map((tag) => (
                      <span key={tag} className="tech-tag">
                        <TechIcon name={tag} size={12} />
                        <span>{tag}</span>
                      </span>
                    ))}
                  </div>

                  <div className="project-card-footer">
                    {hasGithub ? (
                      <a
                        href={project.github}
                        className="project-footer-link"
                        aria-label={`View ${project.title} Source Code`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <FaGithub size={15} />
                        <span>Source Code</span>
                      </a>
                    ) : (
                      <span className="project-footer-muted" aria-label="Source code private">
                        <FaGithub size={15} />
                        <span>Private Repo</span>
                      </span>
                    )}

                    {hasLiveDemo ? (
                      <a
                        href={project.liveDemo}
                        className="project-footer-cta"
                        aria-label={`View ${project.title} Live Demo`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span>Live Demo</span>
                        <FaExternalLinkAlt size={12} />
                      </a>
                    ) : (
                      <span className="project-footer-cta-muted" aria-label="Showcase preview">
                        <span>Portfolio Build</span>
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="projects-scroll-controls" aria-label="Project carousel navigation">
          <button
            type="button"
            className="projects-scroll-btn"
            onClick={() => scrollToCard(activeIndex - 1)}
            disabled={activeIndex === 0}
            aria-label="Previous project"
          >
            <FaChevronLeft size={13} />
          </button>

          <div className="projects-scroll-dots">
            {projectsData.map((project, idx) => (
              <button
                key={project.id}
                type="button"
                className={`projects-scroll-dot ${idx === activeIndex ? 'active' : ''}`}
                onClick={() => scrollToCard(idx)}
                aria-label={`Show ${project.title}`}
              />
            ))}
          </div>

          <button
            type="button"
            className="projects-scroll-btn"
            onClick={() => scrollToCard(activeIndex + 1)}
            disabled={activeIndex === projectsData.length - 1}
            aria-label="Next project"
          >
            <FaChevronRight size={13} />
          </button>
        </div>
      </div>
    </section>
  );
};

export default Projects;
