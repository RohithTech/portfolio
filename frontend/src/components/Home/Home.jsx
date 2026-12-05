import React, { useLayoutEffect, useRef } from 'react';
import {
  gsap,
  GSAP_EASE,
  createViewportLoopTrigger,
} from '../../utils/gsapAnimations';
import {
  FaArrowRight,
  FaDownload,
  FaGithub,
  FaLinkedinIn,
  FaInstagram

} from 'react-icons/fa';
import { FiMail } from "react-icons/fi";
import { personalInfo } from '../../data/portfolioData';
import { heroBg, heroBgDark, portraitImg } from '../../assets';
import { useTheme } from '../../context/ThemeContext';
import { useEntrance } from '../../context/EntranceContext';
import { createPortraitParticleController } from '../../utils/portraitParticleFormation';
import BirdAnimation from '../BirdAnimation/BirdAnimation';
import FlightAnimation from '../FlightAnimation/FlightAnimation';
import About from '../About/About';
import Skills from '../Skills/Skills';
import Experience from '../Experience/Experience';
import Projects from '../Projects/Projects';
import Education from '../Education/Education';
import Contact from '../Contact/Contact';
import './Home.css';

const INITIAL_ROLE_MAIN = 'Full Stack Developer | ';
const INITIAL_ROLE_ACCENT = 'MERN Stack';

const HERO_ROLES = [
  'Software Developer',
  'Software Engineer',
  'Web Developer',
  'Full Stack Developer',
  'MERN Stack Developer',
];

const FIRST_NAME_CHARS = 'ROHITH'.split('');
const LAST_NAME_CHARS = 'KUMAR'.split('');

export const Home = () => {
  const { isDark } = useTheme();

  const {
    shouldWaitForIntro,
    waitForHomeAssets,
    subscribeHomeReveal,
    getNavbarElement,
    shouldCoordinateNavbarWithHome,
    shouldPlayHomeEntrance,
    markHomeEntrancePlayed,
  } = useEntrance();

  const heroContainerRef = useRef(null);
  const heroViewportRef = useRef(null);
  const bgLayerRef = useRef(null);
  const eyebrowTextRef = useRef(null);
  const eyebrowLineRef = useRef(null);
  const nameTitleRef = useRef(null);
  const roleInnerRef = useRef(null);
  const roleMainTextRef = useRef(null);
  const roleAccentTextRef = useRef(null);
  const cursorRef = useRef(null);
  const bioRef = useRef(null);
  const ctaGroupRef = useRef(null);
  const portraitRef = useRef(null);
  const portraitImgRef = useRef(null);
  const rightColRef = useRef(null);
  const socialDockRef = useRef(null);
  const scrollIndicatorRef = useRef(null);

  useLayoutEffect(() => {
    const heroContainer = heroContainerRef.current;
    const heroViewport = heroViewportRef.current;
    const portraitNode = portraitRef.current;
    const portraitImgNode = portraitImgRef.current;
    if (!heroContainer || !heroViewport) return;

    let isMounted = true;
    let roleLoopStarted = false;
    let scrollLoopStarted = false;
    let masterTl = null;
    let portraitCleanup = null;
    let typingTlRef = null;
    let cursorBlinkTween = null;
    let scrollLoopTween = null;
    let isHeroInView = true;
    let unsubscribeReveal = null;

    const mm = gsap.matchMedia(heroContainerRef);

    if (shouldPlayHomeEntrance()) {
      // Prevent CSS transform transitions from interfering during the GSAP entrance
      heroViewport.classList.add('hero-animating');
    }

    const startScrollIndicatorLoop = () => {
      if (!isMounted || !scrollIndicatorRef.current) return;
      scrollLoopStarted = true;
      scrollLoopTween = gsap.to(scrollIndicatorRef.current, {
        y: 6,
        duration: 1.6,
        repeat: -1,
        yoyo: true,
        ease: GSAP_EASE.float,
        paused: !isHeroInView,
      });
    };

    try {
      mm.add(
        {
          reduceMotion: '(prefers-reduced-motion: reduce)',
          isDesktop: '(min-width: 992px)',
          isTabletOrMobile: '(max-width: 991.98px)',
        },
        (context) => {
          const { reduceMotion, isDesktop } = context.conditions;
          if (reduceMotion) {
            heroViewport.classList.remove('hero-animating');
            return;
          }

          const bgLayer = bgLayerRef.current;
          const flightOverlay = heroContainer.querySelector('.hero-flight-overlay');
          const birdsOverlay = heroContainer.querySelector('.hero-birds-overlay');
          const eyebrowText = eyebrowTextRef.current;
          const eyebrowLine = eyebrowLineRef.current;
          const nameTitle = nameTitleRef.current;
          const roleInner = roleInnerRef.current;
          const roleMainText = roleMainTextRef.current;
          const roleAccentText = roleAccentTextRef.current;
          const cursor = cursorRef.current;
          const bio = bioRef.current;
          const ctaButtons = ctaGroupRef.current
            ? ctaGroupRef.current.querySelectorAll('.btn-primary-work, .btn-secondary-resume')
            : [];
          const portrait = portraitRef.current;
          const portraitImgEl = portraitImgRef.current;
          const rightCol = rightColRef.current;
          const socialDock = socialDockRef.current;
          const socialItems = socialDock
            ? socialDock.querySelectorAll('.social-dock-item')
            : [];
          const scrollIndicator = scrollIndicatorRef.current;

          const nameMasks = nameTitle ? nameTitle.querySelectorAll('.hero-char-mask') : [];
          const nameChars = nameTitle ? nameTitle.querySelectorAll('.hero-char') : [];

          if (cursor) {
            gsap.set(cursor, { opacity: 0 });
          }

          const startCursorBlink = () => {
            if (!cursorRef.current) return;
            cursorBlinkTween = gsap.fromTo(
              cursorRef.current,
              { opacity: 1 },
              {
                opacity: 0.14,
                duration: 0.52,
                repeat: -1,
                yoyo: true,
                ease: GSAP_EASE.smooth,
                paused: !isHeroInView,
              }
            );
          };

          // Continuous typewriter timeline for HERO_ROLES
          const typingTl = gsap.timeline({ repeat: -1, paused: true });
          typingTlRef = typingTl;

          if (roleMainText) {
            HERO_ROLES.forEach((role) => {
              const typeProxy = { count: 0 };
              typingTl.fromTo(
                typeProxy,
                { count: 0 },
                {
                  count: role.length,
                  duration: role.length * 0.055,
                  ease: GSAP_EASE.linear,
                  onUpdate: () => {
                    if (roleMainTextRef.current) {
                      roleMainTextRef.current.textContent = role.slice(
                        0,
                        Math.round(typeProxy.count)
                      );
                    }
                  },
                }
              );

              typingTl.to({}, { duration: 2.0 });

              const eraseProxy = { count: role.length };
              typingTl.fromTo(
                eraseProxy,
                { count: role.length },
                {
                  count: 0,
                  duration: role.length * 0.032,
                  ease: GSAP_EASE.linear,
                  onUpdate: () => {
                    if (roleMainTextRef.current) {
                      roleMainTextRef.current.textContent = role.slice(
                        0,
                        Math.round(eraseProxy.count)
                      );
                    }
                  },
                }
              );

              typingTl.to({}, { duration: 0.22 });
            });
          }

          // One-time intro transition before starting HERO_ROLES loop
          const introRoleTl = gsap.timeline({ paused: true });

          if (roleMainText && roleAccentText) {
            const totalInitialLength = INITIAL_ROLE_MAIN.length + INITIAL_ROLE_ACCENT.length;

            introRoleTl.to({}, { duration: 1.8 });

            if (cursor) {
              introRoleTl.to(cursor, {
                opacity: 1,
                duration: 0.25,
                ease: 'power2.out',
                onComplete: () => {
                  if (isMounted) startCursorBlink();
                },
              });
            }

            const initialErase = { count: totalInitialLength };
            introRoleTl.fromTo(
              initialErase,
              { count: totalInitialLength },
              {
                count: 0,
                duration: totalInitialLength * 0.028,
                ease: GSAP_EASE.linear,
                onUpdate: () => {
                  const current = Math.round(initialErase.count);
                  if (roleMainTextRef.current) {
                    roleMainTextRef.current.textContent = INITIAL_ROLE_MAIN.slice(
                      0,
                      Math.min(current, INITIAL_ROLE_MAIN.length)
                    );
                  }
                  if (roleAccentTextRef.current) {
                    roleAccentTextRef.current.textContent =
                      current > INITIAL_ROLE_MAIN.length
                        ? INITIAL_ROLE_ACCENT.slice(0, current - INITIAL_ROLE_MAIN.length)
                        : '';
                  }
                },
              }
            );

            introRoleTl.to({}, { duration: 0.22 });
            introRoleTl.call(() => {
              if (isMounted) {
                roleLoopStarted = true;
                if (isHeroInView) {
                  typingTl.play(0);
                }
              }
            });
          }

          let portraitCtrl = null;
          let portraitLoadHandler = null;

          const playEntrance = shouldPlayHomeEntrance();
          const waitForIntroOverlay = shouldWaitForIntro();

          if (playEntrance) {
            // Set initial pre-reveal states synchronously before paint so content never flashes
            if (bgLayer) {
              gsap.set(bgLayer, {
                opacity: waitForIntroOverlay ? 1 : 0,
                scale: 1.035,
                transformOrigin: 'center center',
              });
            }
            if (flightOverlay && !waitForIntroOverlay) {
              gsap.set(flightOverlay, { opacity: 0 });
            }
            if (birdsOverlay && !waitForIntroOverlay) {
              gsap.set(birdsOverlay, { opacity: 0 });
            }
            if (eyebrowText) {
              gsap.set(eyebrowText, { yPercent: 115, opacity: 0 });
            }
            if (eyebrowLine) {
              gsap.set(eyebrowLine, { scaleX: 0, opacity: 0, transformOrigin: 'left center' });
            }
            if (nameChars.length > 0) {
              gsap.set(nameChars, { yPercent: 115, opacity: 0 });
            }
            if (portraitImgEl) {
              gsap.set(portraitImgEl, { opacity: 0 });
            }
            if (roleInner) {
              gsap.set(roleInner, { yPercent: 115, opacity: 0 });
            }
            if (bio) {
              gsap.set(bio, { y: 22, opacity: 0 });
            }
            if (ctaButtons.length > 0) {
              gsap.set(ctaButtons, { y: 20, opacity: 0 });
            }
            if (socialDock) {
              gsap.set(socialDock, { y: 16, opacity: 0 });
            }
            if (socialItems.length > 0) {
              gsap.set(socialItems, { y: 14, opacity: 0 });
            }
            if (scrollIndicator) {
              gsap.set(scrollIndicator, { opacity: 0, y: 14 });
            }

            const coordinateNavbar = shouldCoordinateNavbarWithHome();
            const navbarEl = coordinateNavbar ? getNavbarElement() : null;

            const startHeroEntranceTimeline = () => {
              if (!isMounted || context.isReverted) return;

              markHomeEntrancePlayed();

              masterTl = gsap.timeline({
                onComplete: () => {
                  if (!isMounted) return;
                  if (heroViewportRef.current) {
                    heroViewportRef.current.classList.remove('hero-animating');
                  }
                  portraitCtrl?.attachScrollScatter(heroContainer);
                },
              });

              if (bgLayer) {
                masterTl.to(
                  bgLayer,
                  {
                    opacity: 1,
                    scale: 1,
                    duration: 1.35,
                    ease: GSAP_EASE.reveal,
                    clearProps: 'transform,opacity',
                  },
                  0
                );
              }

              if (flightOverlay && !waitForIntroOverlay) {
                masterTl.to(
                  flightOverlay,
                  {
                    opacity: 1,
                    duration: 1.05,
                    ease: GSAP_EASE.reveal,
                    clearProps: 'opacity',
                  },
                  0.05
                );
              }

              if (birdsOverlay && !waitForIntroOverlay) {
                masterTl.to(
                  birdsOverlay,
                  {
                    opacity: 1,
                    duration: 1.05,
                    ease: GSAP_EASE.reveal,
                    clearProps: 'opacity',
                  },
                  0.05
                );
              }

              if (navbarEl) {
                masterTl.fromTo(
                  navbarEl,
                  { y: -24, opacity: 0 },
                  {
                    y: 0,
                    opacity: 1,
                    duration: 0.78,
                    ease: GSAP_EASE.reveal,
                    clearProps: 'transform,opacity',
                  },
                  0.06
                );
              }

              if (eyebrowText) {
                masterTl.to(
                  eyebrowText,
                  {
                    yPercent: 0,
                    opacity: 1,
                    duration: 0.68,
                    ease: GSAP_EASE.reveal,
                    clearProps: 'transform,opacity',
                  },
                  0.24
                );
              }

              if (eyebrowLine) {
                masterTl.to(
                  eyebrowLine,
                  {
                    scaleX: 1,
                    opacity: 1,
                    duration: 0.6,
                    ease: GSAP_EASE.reveal,
                    clearProps: 'transform,opacity',
                  },
                  0.32
                );
              }

              masterTl.addLabel('nameStart', 0.4);

              if (nameChars.length > 0) {
                masterTl.to(
                  nameChars,
                  {
                    yPercent: 0,
                    opacity: 1,
                    duration: 0.82,
                    stagger: 0.032,
                    ease: GSAP_EASE.reveal,
                    clearProps: 'transform,opacity',
                    onComplete: () => {
                      if (isMounted) {
                        nameMasks.forEach((mask) => {
                          mask.style.overflow = 'visible';
                        });
                      }
                    },
                  },
                  'nameStart'
                );
              }

              if (portrait && portraitImgEl) {
                portraitCtrl = createPortraitParticleController({
                  wrapperEl: portrait,
                  imgEl: portraitImgEl,
                });
                portraitCleanup = portraitCtrl.cleanup;
                masterTl.add(portraitCtrl.createEntranceTimeline(), 0.38);
              }

              if (roleInner) {
                masterTl.to(
                  roleInner,
                  {
                    yPercent: 0,
                    opacity: 1,
                    duration: 0.72,
                    ease: GSAP_EASE.reveal,
                    clearProps: 'transform,opacity',
                    onComplete: () => {
                      if (isMounted) {
                        introRoleTl.play(0);
                      }
                    },
                  },
                  0.78
                );
              }

              if (bio) {
                masterTl.to(
                  bio,
                  {
                    y: 0,
                    opacity: 1,
                    duration: 0.72,
                    ease: GSAP_EASE.reveal,
                    clearProps: 'transform,opacity',
                  },
                  0.98
                );
              }

              if (ctaButtons.length > 0) {
                masterTl.to(
                  ctaButtons,
                  {
                    y: 0,
                    opacity: 1,
                    duration: 0.68,
                    stagger: 0.12,
                    ease: GSAP_EASE.reveal,
                    clearProps: 'transform,opacity',
                  },
                  1.18
                );
              }

              if (socialDock) {
                masterTl.to(
                  socialDock,
                  {
                    y: 0,
                    opacity: 1,
                    duration: 0.58,
                    ease: GSAP_EASE.reveal,
                    clearProps: 'transform,opacity',
                  },
                  1.4
                );
              }

              if (socialItems.length > 0) {
                masterTl.to(
                  socialItems,
                  {
                    y: 0,
                    opacity: 1,
                    duration: 0.52,
                    stagger: 0.08,
                    ease: GSAP_EASE.reveal,
                    clearProps: 'transform,opacity',
                  },
                  1.48
                );
              }

              if (scrollIndicator) {
                masterTl.to(
                  scrollIndicator,
                  {
                    opacity: 1,
                    y: 0,
                    duration: 0.68,
                    ease: GSAP_EASE.reveal,
                    clearProps: 'opacity',
                    onComplete: startScrollIndicatorLoop,
                  },
                  1.65
                );
              }
            };

            if (waitForIntroOverlay) {
              unsubscribeReveal = subscribeHomeReveal(startHeroEntranceTimeline);
            } else {
              waitForHomeAssets().then(startHeroEntranceTimeline);
            }
          } else {
            // Subsequent visits in the same session: show immediately, with scroll dot-scatter active
            heroViewport.classList.remove('hero-animating');
            if (portrait) {
              gsap.set(portrait, { clearProps: 'transform,transformOrigin' });
            }
            if (portraitImgEl) {
              gsap.set(portraitImgEl, { clearProps: 'opacity,transform,position,zIndex' });
            }
            nameMasks.forEach((mask) => {
              mask.style.overflow = 'visible';
            });
            introRoleTl.play(0);
            startScrollIndicatorLoop();

            if (portrait && portraitImgEl) {
              const initScrollDots = () => {
                if (!isMounted || context.isReverted) return;
                portraitCtrl = createPortraitParticleController({
                  wrapperEl: portrait,
                  imgEl: portraitImgEl,
                });
                portraitCleanup = portraitCtrl.cleanup;
                portraitCtrl.showSettledImmediately();
                portraitCtrl.attachScrollScatter(heroContainer);
              };

              if (portraitImgEl.complete && portraitImgEl.naturalWidth > 0) {
                initScrollDots();
              } else {
                portraitLoadHandler = initScrollDots;
                portraitImgEl.addEventListener('load', portraitLoadHandler, { once: true });
              }
            }
          }

          // Subtle scroll-driven background & portrait depth parallax on desktop
          if (isDesktop && bgLayer) {
            gsap.to(bgLayer, {
              yPercent: 7,
              ease: GSAP_EASE.linear,
              scrollTrigger: {
                trigger: heroContainer,
                start: 'top top',
                end: 'bottom top',
                scrub: true,
              },
            });
          }

          if (isDesktop && rightCol) {
            gsap.to(rightCol, {
              y: -22,
              ease: GSAP_EASE.linear,
              scrollTrigger: {
                trigger: heroContainer,
                start: 'top top',
                end: 'bottom top',
                scrub: true,
              },
            });
          }

          // Pause continuous hero animations when scrolled out of viewport
          createViewportLoopTrigger(heroContainer, {
            onPlay: () => {
              isHeroInView = true;
              if (roleLoopStarted) typingTlRef?.play();
              cursorBlinkTween?.play();
              if (scrollLoopStarted) scrollLoopTween?.play();
            },
            onPause: () => {
              isHeroInView = false;
              typingTlRef?.pause();
              cursorBlinkTween?.pause();
              scrollLoopTween?.pause();
            },
          });

          return () => {
            masterTl?.kill();
            if (portraitImgEl && portraitLoadHandler) {
              portraitImgEl.removeEventListener('load', portraitLoadHandler);
            }
            portraitCleanup?.();
            introRoleTl.kill();
            typingTl.kill();
            cursorBlinkTween?.kill();
            scrollLoopTween?.kill();
          };
        }
      );
    } catch {
      mm.revert();
      heroViewport.classList.remove('hero-animating');
    }

    return () => {
      isMounted = false;
      unsubscribeReveal?.();
      heroViewport.classList.remove('hero-animating');
      masterTl?.kill();
      portraitCleanup?.();
      if (portraitNode) {
        gsap.set(portraitNode, { clearProps: 'transform,transformOrigin' });
      }
      if (portraitImgNode) {
        gsap.set(portraitImgNode, { clearProps: 'opacity,transform,position,zIndex' });
      }
      const navbarEl = getNavbarElement();
      if (navbarEl) {
        gsap.killTweensOf(navbarEl);
        gsap.set(navbarEl, { clearProps: 'transform,opacity' });
      }
      mm.revert();
    };
  }, [
    shouldWaitForIntro,
    waitForHomeAssets,
    subscribeHomeReveal,
    getNavbarElement,
    shouldCoordinateNavbarWithHome,
    shouldPlayHomeEntrance,
    markHomeEntrancePlayed,
  ]);

  const scrollToProjects = () => {
    const el = document.querySelector('#projects');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="portfolio-homepage">
      {/* ================= HOME HERO ================= */}
      <div className="home-hero-container" ref={heroContainerRef}>
        <div className="home-bg-layer" ref={bgLayerRef}>
          <img
            src={heroBg}
            alt="Home hero rooftop and developer studio background"
            className={`home-bg-img home-bg-day ${isDark ? 'hero-bg-hidden' : 'hero-bg-visible'}`}
          />
          <img
            src={heroBgDark}
            alt="Night Skyline Background"
            className={`home-bg-img home-bg-night ${isDark ? 'hero-bg-visible' : 'hero-bg-hidden'}`}
          />

        </div>

        {/* Airplane Flying Animation Layer (Active in both Day & Night) */}
        <FlightAnimation />

        {/* Realistic Bird Flying Animation Layer (Hidden in Dark Mode) */}
        {!isDark && <BirdAnimation />}

        {/* ================= HERO VIEWPORT ================= */}
        <section className="hero-viewport" id="home" ref={heroViewportRef}>
          {/* Hero Content Container with Bootstrap Grid */}
          <div className="hero-content-container container-xxl d-flex flex-column justify-content-between">
            <div className="row hero-main-row align-items-center flex-grow-1 my-auto g-4">
              {/* Left Content Area */}
              <div className="col-12 col-lg-7 col-xl-6 hero-left-col d-flex flex-column align-items-center align-items-lg-start text-center text-lg-start">
                <div className="hero-eyebrow-container">
                  <span className="hero-reveal-mask">
                    <span className="hero-eyebrow" ref={eyebrowTextRef}>Hi, I'm</span>
                  </span>
                  <span className="hero-eyebrow-line" ref={eyebrowLineRef} />
                </div>

                <h1 className="hero-name-title" ref={nameTitleRef} aria-label="ROHITHKUMAR">
                  <span aria-hidden="true">
                    {FIRST_NAME_CHARS.map((char, idx) => (
                      <span className="hero-char-mask" key={`fn-${idx}`}>
                        <span className="hero-char">{char}</span>
                      </span>
                    ))}
                  </span>
                  <span className="hero-name-cyan" aria-hidden="true">
                    {LAST_NAME_CHARS.map((char, idx) => (
                      <span
                        className={`hero-char-mask${idx === LAST_NAME_CHARS.length - 1 ? ' hero-char-mask-last' : ''}`}
                        key={`ln-${idx}`}
                      >
                        <span className="hero-char">{char}</span>
                      </span>
                    ))}
                  </span>
                </h1>

                <h2 className="hero-role-subtitle">
                  <span className="hero-reveal-mask hero-role-mask">
                    <span className="hero-role-inner" ref={roleInnerRef}>
                      <span className="hero-role-typed-text">
                        <span ref={roleMainTextRef}>{INITIAL_ROLE_MAIN}</span>
                        <span className="hero-highlight-stack" ref={roleAccentTextRef}>
                          {INITIAL_ROLE_ACCENT}
                        </span>
                      </span>
                      <span className="hero-typing-cursor" ref={cursorRef} aria-hidden="true" />
                    </span>
                  </span>
                </h2>

                <p className="hero-bio-paragraph" ref={bioRef}>
                  Turning ideas into scalable, user-friendly digital experiences.
                </p>

                {/* Action Buttons */}
                <div
                  className="hero-cta-group d-flex flex-wrap justify-content-center justify-content-lg-start gap-3"
                  ref={ctaGroupRef}
                >
                  <button className="btn-primary-work" onClick={scrollToProjects}>
                    <span>View My Work</span>
                    <FaArrowRight size={14} className="cta-arrow-icon" />
                  </button>
                  <a href={personalInfo.resumeUrl} className="btn-secondary-resume" download="Rohith-resume.pdf">
                    <FaDownload size={14} />
                    <span>Download Resume</span>
                  </a>
                </div>
              </div>

              {/* Right Visual Area */}
              <div
                ref={rightColRef}
                className="col-12 col-lg-5 col-xl-6 hero-right-col d-flex justify-content-center justify-content-lg-end align-items-end position-relative"
              >
                {/* Portrait Cutout */}
                <div className="hero-portrait-wrapper" ref={portraitRef}>
                  <img
                    ref={portraitImgRef}
                    src={portraitImg}
                    alt="Rohithkumar - Full Stack Developer"
                    className="hero-portrait-img img-fluid"
                    loading="eager"
                  />
                </div>
              </div>
            </div>

            {/* Bottom Row: Left Social Dock + Center Scroll Down */}
            <div className="hero-bottom-indicators d-flex align-items-center justify-content-between w-100">
              <div className="hero-bottom-left-dock">
                <div className="hero-social-dock" ref={socialDockRef}>
                  <a
                    href={personalInfo.socialLinks.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-dock-item"
                    aria-label="GitHub Profile"
                  >
                    <FaGithub size={18} />
                  </a>
                  <a
                    href={personalInfo.socialLinks.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-dock-item"
                    aria-label="LinkedIn Profile"
                  >
                    <FaLinkedinIn size={18} />
                  </a>
                  <a
                    href={personalInfo.socialLinks.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-dock-item"
                    aria-label="Instagram Profile"
                  >
                    <FaInstagram size={18} />
                  </a>
                  <a
                    href={personalInfo.socialLinks.email}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-dock-item"
                    aria-label="Email"
                  >
                    <FiMail size={18} />
                  </a>
                </div>
              </div>

              <div className="hero-bottom-center-scroll">
                <div
                  className="scroll-down-indicator d-flex flex-column align-items-center gap-1"
                  ref={scrollIndicatorRef}
                  onClick={() => {
                    const el = document.querySelector('#about');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  <div className="mouse-icon-pill">
                    <div className="mouse-wheel-dot" />
                  </div>
                  <span>Scroll Down</span>
                </div>
              </div>

              {/* Right spacer to balance the flex justify-content-between */}
              <div className="hero-bottom-right-spacer" />
            </div>
          </div>
        </section>

      </div>

      {/* ================= ABOUT SECTION ================= */}
      <About />

      {/* ================= COMPREHENSIVE SECTIONS ================= */}
      <Skills />
      <Projects />
      <div className="journey-connected-band">
        <Experience />
        <Education />
      </div>
      <Contact />
    </div>
  );
};

export default Home;
