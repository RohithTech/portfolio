import React, { useLayoutEffect, useRef, useState } from 'react';
import {
  Layers,
  LayoutGrid,
  Monitor,
  Server,
  Database,
  Wrench,
  Check,
} from 'lucide-react';
import {
  SiReact,
  SiSpringboot,
  SiJavascript,
  SiTypescript,
  SiMysql,
  SiGit,
  SiMongodb,
  SiDocker,
  SiLinux,
  SiHibernate,
  SiExpress,
} from 'react-icons/si';
import {
  FaJava,
  FaHtml5,
  FaCss3Alt,
  FaGithub,
  FaShieldAlt,
  FaAws,
  FaNodeJs,
} from 'react-icons/fa';
import { VscVscode } from 'react-icons/vsc';
import { TbSql } from 'react-icons/tb';
import { useTheme } from '../../context/ThemeContext';
import skillsDarkBg from '../../assets/images/skills-dark-bg.webp';
import skillsLightBg from '../../assets/images/skills-light-bg.webp';
import waveBg from '../../assets/images/wave-bg.webp';
import {
  gsap,
  GSAP_EASE,
  animateMaskedHeading,
  createViewportLoopTrigger,
  prefersReducedMotion,
} from '../../utils/gsapAnimations';
import './Skills.css';

const FILTER_CATEGORIES = [
  { id: 'all', label: 'All', icon: LayoutGrid },
  { id: 'frontend', label: 'Frontend', icon: Monitor },
  { id: 'backend', label: 'Backend', icon: Server },
  { id: 'database', label: 'Database', icon: Database },
  { id: 'devops', label: 'Tools & DevOps', icon: Wrench },
];

const TECHNOLOGIES = [
  { name: 'React', category: 'frontend', icon: SiReact, color: '#61DAFB' },
  { name: 'JavaScript', category: 'frontend', icon: SiJavascript, color: '#F7DF1E' },
  // { name: 'TypeScript', category: 'frontend', icon: SiTypescript, color: '#3178C6' },
  { name: 'HTML5', category: 'frontend', icon: FaHtml5, color: '#E34F26' },
  { name: 'CSS3', category: 'frontend', icon: FaCss3Alt, color: '#1572B6' },
  { name: 'Java', category: 'backend', icon: FaJava, color: '#E76F00' },
  { name: 'ExpressJs', category: 'backend', icon: SiExpress, color: '#1d1b1a' },
  { name: 'NodeJs', category: 'backend', icon: FaNodeJs, color: '#00e72a' },
  // { name: 'Spring Boot', category: 'backend', icon: SiSpringboot, color: '#6DB33F' },
  // { name: 'Spring Security', category: 'backend', icon: FaShieldAlt, color: '#22C55E' },
  { name: 'MySQL', category: 'database', icon: SiMysql, color: '#00758F', className: 'mysql-icon-adaptive' },
  { name: 'MongoDB', category: 'database', icon: SiMongodb, color: '#47A248', className: 'mysql-icon-adaptive' },  
  { name: 'SQL', category: 'database', icon: TbSql, color: '#38BDF8' },
  // { name: 'JPA/Hibernate', category: 'database', icon: SiHibernate, color: '#C084FC' },
  { name: 'Git', category: 'devops', icon: SiGit, color: '#F05032' },
  { name: 'GitHub', category: 'devops', icon: FaGithub, className: 'github-icon-adaptive' },
  // { name: 'Docker', category: 'devops', icon: SiDocker, color: '#2496ED' },
  // { name: 'Linux', category: 'devops', icon: SiLinux, color: '#FCC624' },
  { name: 'AWS', category: 'devops', icon: FaAws, color: '#ca9f1e' },
  { name: 'VS Code', category: 'devops', icon: VscVscode, color: '#007ACC' },
];

const EXPERTISE_CARDS = [
  {
    id: 'frontend',
    title: 'Frontend Development',
    themeClass: 'expertise-theme-purple',
    icon: Monitor,
    description:
      'Building responsive, interactive and modern user interfaces with clean and scalable code.',
    skills: ['React', 'JavaScript', 'HTML5', 'CSS3'],
  },
  {
    id: 'backend',
    title: 'Backend Development',
    themeClass: 'expertise-theme-emerald',
    icon: Server,
    description:
      'Developing robust and secure REST APIs, business logic and scalable server-side applications.',
    skills: ['Java', 'ExpressJs', 'NodeJs'],
  },
  {
    id: 'database',
    title: 'Database Management',
    themeClass: 'expertise-theme-blue',
    icon: Database,
    description:
      'Designing efficient, secure and well-structured databases with optimized queries.',
    skills: ['MySQL', 'SQL', 'MongoDB'],
  },
  {
    id: 'devops',
    title: 'Tools & DevOps',
    themeClass: 'expertise-theme-amber',
    icon: Wrench,
    description:
      'Using modern development tools, version control and deployment workflows for efficient collaboration.',
    skills: ['Git', 'GitHub', 'AWS', 'Linux', 'VS Code'],
  },
];

const ExpertiseIllustration = ({ id }) => {
  switch (id) {
    case 'frontend':
      return (
        <svg
          className="expertise-illustration"
          viewBox="0 0 112 82"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="6"
            y="8"
            width="100"
            height="66"
            rx="10"
            className="illus-frame"
          />
          <line x1="6" y1="24" x2="106" y2="24" className="illus-divider" />
          <circle cx="17" cy="16" r="2.2" className="illus-dot-accent" />
          <circle cx="25" cy="16" r="2.2" className="illus-dot-muted" />
          <circle cx="33" cy="16" r="2.2" className="illus-dot-muted" />
          <rect x="44" y="13.5" width="48" height="5" rx="2.5" className="illus-bar" />
          <rect x="14" y="32" width="38" height="32" rx="6" className="illus-block" />
          <path
            d="M21 56 L30 46 L37 53 L42 48 L47 56 Z"
            className="illus-shape-accent"
          />
          <circle cx="25" cy="40" r="3" className="illus-dot-accent" />
          <rect x="60" y="34" width="36" height="6" rx="3" className="illus-line-strong" />
          <rect x="60" y="45" width="28" height="4.5" rx="2.25" className="illus-line" />
          <rect x="60" y="54" width="32" height="4.5" rx="2.25" className="illus-line" />
        </svg>
      );
    case 'backend':
      return (
        <svg
          className="expertise-illustration"
          viewBox="0 0 112 82"
          fill="none"
          aria-hidden="true"
        >
          {[10, 32, 54].map((yPos, idx) => (
            <g key={yPos}>
              <rect
                x="12"
                y={yPos}
                width="88"
                height="18"
                rx="5"
                className="illus-frame"
              />
              <rect
                x="20"
                y={yPos + 7}
                width={idx === 1 ? 26 : 32}
                height="4"
                rx="2"
                className="illus-line"
              />
              <circle cx="78" cy={yPos + 9} r="2.2" className="illus-dot-accent" />
              <circle cx="88" cy={yPos + 9} r="2.2" className="illus-dot-accent" />
            </g>
          ))}
        </svg>
      );
    case 'database':
      return (
        <svg
          className="expertise-illustration"
          viewBox="0 0 112 82"
          fill="none"
          aria-hidden="true"
        >
          <ellipse cx="56" cy="20" rx="36" ry="10" className="illus-frame" />
          <path
            d="M20 20 V36 C20 41.5 36.1 46 56 46 C75.9 46 92 41.5 92 36 V20"
            className="illus-frame"
          />
          <path
            d="M20 36 V52 C20 57.5 36.1 62 56 62 C75.9 62 92 57.5 92 52 V36"
            className="illus-frame"
          />
          <path
            d="M20 52 V66 C20 71.5 36.1 76 56 76 C75.9 76 92 71.5 92 66 V52"
            className="illus-frame"
          />
          <circle cx="77" cy="36" r="2.3" className="illus-dot-accent" />
          <circle cx="77" cy="52" r="2.3" className="illus-dot-accent" />
          <circle cx="77" cy="66" r="2.3" className="illus-dot-accent" />
        </svg>
      );
    case 'devops':
    default:
      return (
        <svg
          className="expertise-illustration"
          viewBox="0 0 112 82"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="10"
            y="10"
            width="92"
            height="62"
            rx="10"
            className="illus-frame"
          />
          <line x1="10" y1="25" x2="102" y2="25" className="illus-divider" />
          <circle cx="21" cy="17.5" r="2.2" className="illus-dot-accent" />
          <circle cx="29" cy="17.5" r="2.2" className="illus-dot-muted" />
          <circle cx="37" cy="17.5" r="2.2" className="illus-dot-muted" />
          <path
            d="M22 38 L29 43 L22 48"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="illus-stroke-accent"
          />
          <rect x="35" y="40.5" width="38" height="5" rx="2.5" className="illus-line-strong" />
          <rect x="22" y="54" width="54" height="4.5" rx="2.25" className="illus-line" />
          <circle cx="86" cy="56" r="5.5" className="illus-block" />
          <circle cx="86" cy="56" r="2.2" className="illus-dot-accent" />
        </svg>
      );
  }
};

export const Skills = () => {
  const { isDark } = useTheme();
  const [activeCategory, setActiveCategory] = useState('all');

  const sectionRef = useRef(null);
  const badgeRef = useRef(null);
  const titleRef = useRef(null);
  const subtitleRef = useRef(null);
  const filterBarRef = useRef(null);
  const techGridRef = useRef(null);
  const expertiseGridRef = useRef(null);
  const hasMountedFilterRef = useRef(false);

  const filteredTechnologies =
    activeCategory === 'all'
      ? TECHNOLOGIES
      : TECHNOLOGIES.filter((tech) => tech.category === activeCategory);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia(sectionRef);
    let isMounted = true;

    try {
      mm.add(
        {
          reduceMotion: '(prefers-reduced-motion: reduce)',
          isMobile: '(max-width: 767.98px)',
          isDesktop: '(min-width: 768px)',
        },
        (context) => {
          const { reduceMotion, isMobile, isDesktop } = context.conditions;
          if (reduceMotion) return;

          section.classList.add('skills-animating');
          section.classList.add('skills-expertise-animating');

          const badge = badgeRef.current;
          const titleMasks = section.querySelectorAll('.skills-main-title .reveal-word-mask');
          const titleWords = section.querySelectorAll('.skills-main-title .reveal-word');
          const underlinePath = section.querySelector('.skills-underline-svg path');
          const subtitle = subtitleRef.current;
          const filterBar = filterBarRef.current;
          const rightWave = section.querySelector('.skills-right-wave-layer');
          const initialCards = techGridRef.current
            ? techGridRef.current.querySelectorAll('.skill-tech-card')
            : [];

          // Prepare SVG underline stroke draw
          let underlineLength = 0;
          if (underlinePath && typeof underlinePath.getTotalLength === 'function') {
            underlineLength = underlinePath.getTotalLength();
            gsap.set(underlinePath, {
              strokeDasharray: underlineLength,
              strokeDashoffset: underlineLength,
              opacity: 0,
            });
          }

          // First-scroll entrance timeline (mirrors About's smooth masked scroll reveal)
          const entranceTl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: 'top 76%',
              once: true,
            },
            onComplete: () => {
              if (isMounted) {
                section.classList.remove('skills-animating');
              }
            },
          });

          if (badge) {
            entranceTl.fromTo(
              badge,
              { y: 12, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.55,
                ease: GSAP_EASE.reveal,
                clearProps: 'transform,opacity',
              },
              0
            );
          }

          animateMaskedHeading(entranceTl, {
            words: titleWords,
            masks: titleMasks,
            position: 0.08,
          });

          if (underlinePath && underlineLength > 0) {
            entranceTl.to(
              underlinePath,
              {
                strokeDashoffset: 0,
                opacity: 1,
                duration: 0.65,
                ease: 'power2.out',
                clearProps: 'strokeDasharray,strokeDashoffset,opacity',
              },
              0.3
            );
          }

          if (subtitle) {
            entranceTl.fromTo(
              subtitle,
              { y: 16, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.58,
                ease: GSAP_EASE.reveal,
                clearProps: 'transform,opacity',
              },
              0.22
            );
          }

          if (filterBar) {
            entranceTl.fromTo(
              filterBar,
              { y: 16, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.56,
                ease: GSAP_EASE.reveal,
                clearProps: 'transform,opacity',
              },
              0.3
            );
          }

          if (initialCards.length > 0) {
            entranceTl.fromTo(
              initialCards,
              { y: 16, scale: 0.94, opacity: 0 },
              {
                y: 0,
                scale: 1,
                opacity: 1,
                duration: 0.44,
                stagger: 0.032,
                ease: 'back.out(1.25)',
                clearProps: 'transform,opacity',
              },
              0.38
            );
          }

          // Coordinated first-scroll reveal for the 2x2 Expertise Cards
          const expertiseCards = expertiseGridRef.current
            ? expertiseGridRef.current.querySelectorAll('.expertise-card')
            : [];

          if (expertiseCards.length > 0) {
            const expertiseTl = gsap.timeline({
              scrollTrigger: {
                trigger: expertiseGridRef.current,
                start: 'top 84%',
                once: true,
              },
              onComplete: () => {
                if (isMounted) {
                  section.classList.remove('skills-expertise-animating');
                }
              },
            });

            expertiseTl.fromTo(
              expertiseCards,
              { y: isMobile ? 22 : 28, scale: 0.97, opacity: 0 },
              {
                y: 0,
                scale: 1,
                opacity: 1,
                duration: 0.64,
                stagger: 0.11,
                ease: GSAP_EASE.reveal,
                clearProps: 'transform,opacity',
              },
              0
            );

            expertiseCards.forEach((card, idx) => {
              const iconBox = card.querySelector('.expertise-icon-box');
              const illustration = card.querySelector('.expertise-illustration');
              const badges = card.querySelectorAll('.expertise-skill-badge');
              const cardOffset = idx * 0.11;

              if (iconBox) {
                expertiseTl.fromTo(
                  iconBox,
                  { scale: 0.72, rotation: -8, opacity: 0 },
                  {
                    scale: 1,
                    rotation: 0,
                    opacity: 1,
                    duration: 0.48,
                    ease: 'back.out(1.7)',
                    clearProps: 'transform,opacity',
                  },
                  cardOffset + 0.12
                );
              }

              if (illustration) {
                expertiseTl.fromTo(
                  illustration,
                  { x: 14, opacity: 0 },
                  {
                    x: 0,
                    opacity: 1,
                    duration: 0.54,
                    ease: GSAP_EASE.reveal,
                    clearProps: 'transform,opacity',
                  },
                  cardOffset + 0.16
                );
              }

              if (badges.length > 0) {
                expertiseTl.fromTo(
                  badges,
                  { y: 8, scale: 0.92, opacity: 0 },
                  {
                    y: 0,
                    scale: 1,
                    opacity: 1,
                    duration: 0.36,
                    stagger: 0.032,
                    ease: 'power2.out',
                    clearProps: 'transform,opacity',
                  },
                  cardOffset + 0.22
                );
              }
            });
          } else {
            section.classList.remove('skills-expertise-animating');
          }

          // Subtle continuous ambient motion for wave & SVG indicator dots (paused offscreen)
          const loopTweens = [];

          if (rightWave) {
            loopTweens.push(
              gsap.to(rightWave, {
                x: -14,
                y: 10,
                scale: 1.03,
                duration: 8.6,
                repeat: -1,
                yoyo: true,
                ease: GSAP_EASE.float,
                paused: true,
              })
            );

            if (isDesktop) {
              gsap.fromTo(
                rightWave,
                { yPercent: -5 },
                {
                  yPercent: 7,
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
          }

          if (!isMobile) {
            const accentDots = section.querySelectorAll('.expertise-illustration .illus-dot-accent');
            if (accentDots.length > 0) {
              loopTweens.push(
                gsap.to(accentDots, {
                  opacity: 0.35,
                  scale: 1.24,
                  transformOrigin: 'center center',
                  duration: 1.4,
                  stagger: { each: 0.22, from: 'start' },
                  repeat: -1,
                  yoyo: true,
                  ease: GSAP_EASE.float,
                  paused: true,
                })
              );
            }
          }

          createViewportLoopTrigger(section, {
            onPlay: () => loopTweens.forEach((t) => t.play()),
            onPause: () => loopTweens.forEach((t) => t.pause()),
          });

          return () => {
            section.classList.remove('skills-animating');
            section.classList.remove('skills-expertise-animating');
          };
        }
      );
    } catch {
      mm.revert();
      section.classList.remove('skills-animating');
      section.classList.remove('skills-expertise-animating');
    }

    return () => {
      isMounted = false;
      section.classList.remove('skills-animating');
      section.classList.remove('skills-expertise-animating');
      mm.revert();
    };
  }, []);

  useLayoutEffect(() => {
    if (!hasMountedFilterRef.current) {
      hasMountedFilterRef.current = true;
      return;
    }

    if (prefersReducedMotion()) return;

    const grid = techGridRef.current;
    if (!grid) return;

    const cards = grid.querySelectorAll('.skill-tech-card');
    if (cards.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cards,
        { opacity: 0, y: 12, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.34,
          stagger: 0.028,
          ease: 'power2.out',
          overwrite: 'auto',
          clearProps: 'transform,opacity',
        }
      );
    }, techGridRef);

    return () => ctx.revert();
  }, [activeCategory]);

  return (
    <section className="skills-section" id="skills" ref={sectionRef}>
      <div className="skills-photo-bg-layer" aria-hidden="true">
        <img
          src={isDark ? skillsDarkBg : skillsLightBg}
          alt=""
          className="skills-photo-bg-img"
          decoding="async"
          draggable="false"
        />
        <div className="skills-right-wave-layer">
          <img
            src={waveBg}
            alt=""
            className="skills-right-wave-img"
            decoding="async"
            draggable="false"
          />
        </div>
        <div className="skills-bg-edge-blend" />
      </div>

      <div className="skills-inner-container">
        {/* ================= SHOWCASE AREA (ALIGNED RIGHT OF LAPTOP ON DESKTOP) ================= */}
        <div className="skills-showcase-layout">
          <div className="skills-showcase-content">
            {/* Header */}
            <header className="skills-header-wrapper">
              <div className="skills-badge-pill" ref={badgeRef}>
                <Layers size={14} strokeWidth={2} className="skills-badge-icon" aria-hidden="true" />
                <span>TECHNICAL EXPERTISE</span>
              </div>

              <h2 className="skills-main-title" ref={titleRef} aria-label="Technologies & Skills">
                <span className="reveal-word-mask" aria-hidden="true">
                  <span className="reveal-word">Technologies</span>
                </span>{' '}
                <span className="reveal-word-mask" aria-hidden="true">
                  <span className="reveal-word">&amp;</span>
                </span>{' '}
                <span className="skills-highlight-wrap">
                  <span className="reveal-word-mask" aria-hidden="true">
                    <span className="reveal-word highlight-skills">Skills</span>
                  </span>
                  <svg
                    className="skills-underline-svg"
                    viewBox="0 0 150 18"
                    fill="none"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id="skillsUnderlineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#a855f7" />
                        <stop offset="55%" stopColor="#6366f1" />
                        <stop offset="100%" stopColor="#38bdf8" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 3 13 C 42 4, 98 4, 147 11"
                      stroke="url(#skillsUnderlineGrad)"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h2>

              <p className="skills-subtitle" ref={subtitleRef}>
                A focused toolkit I use to design, develop, and deploy scalable full-stack applications from front to back.
              </p>
            </header>

            {/* Category Filter Bar */}
            <div className="skills-filter-bar-wrap" ref={filterBarRef}>
              <nav className="skills-filter-bar" aria-label="Technology category filter">
                {FILTER_CATEGORIES.map((category) => {
                  const IconComponent = category.icon;
                  const isActive = activeCategory === category.id;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      className={`skills-filter-btn${isActive ? ' is-active' : ''}`}
                      onClick={() => setActiveCategory(category.id)}
                      aria-pressed={isActive}
                    >
                      <IconComponent size={15} strokeWidth={1.9} aria-hidden="true" />
                      <span>{category.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Technology Pills */}
            <div className="skills-tech-grid" ref={techGridRef}>
              {filteredTechnologies.map((tech) => {
                const TechIcon = tech.icon;
                return (
                  <div key={tech.name} className="skill-tech-card">
                    <TechIcon
                      size={17}
                      color={tech.color}
                      className={`skill-tech-logo ${tech.className || ''}`.trim()}
                      aria-hidden="true"
                    />
                    <span className="skill-tech-name">{tech.name}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ================= EXPERTISE CARDS GRID ================= */}
        <div className="expertise-cards-grid" ref={expertiseGridRef}>
          {EXPERTISE_CARDS.map((card) => {
            const HeaderIcon = card.icon;
            return (
              <article
                key={card.id}
                data-card-id={card.id}
                className={`expertise-card ${card.themeClass}`}
              >
                <div className="expertise-card-top">
                  <div className="expertise-card-main">
                    <div className="expertise-icon-box">
                      <HeaderIcon size={21} strokeWidth={1.9} aria-hidden="true" />
                    </div>
                    <div className="expertise-text-block">
                      <h3 className="expertise-card-title">{card.title}</h3>
                      <p className="expertise-card-desc">{card.description}</p>
                    </div>
                  </div>

                  <div className="expertise-illustration-wrap">
                    <ExpertiseIllustration id={card.id} />
                  </div>
                </div>

                <div className="expertise-badges-row">
                  {card.skills.map((skillName) => (
                    <span key={skillName} className="expertise-skill-badge">
                      <Check size={13} strokeWidth={2.5} className="expertise-check-icon" aria-hidden="true" />
                      <span>{skillName}</span>
                    </span>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Skills;
