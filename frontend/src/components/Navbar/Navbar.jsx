import React, { useState, useRef, useLayoutEffect, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { FaSun, FaMoon, FaArrowRight, FaBars, FaTimes } from 'react-icons/fa';
import { useTheme } from '../../context/ThemeContext';
import { useEntrance } from '../../context/EntranceContext';
import { devspaceLogo } from '../../assets';
import './Navbar.css';

const NAV_LINKS = [
  { name: 'Home', path: '/', hash: '#home' },
  { name: 'About', path: '/about', hash: '#about' },
  { name: 'Skills', path: '/skills', hash: '#skills' },
  { name: 'Projects', path: '/projects', hash: '#projects' },
  { name: 'Experience', path: '/experience', hash: '#experience' },
  { name: 'Contact', path: '/contact', hash: '#contact' },
];

const WAVE_PEAK_HEIGHT = 15;
const WAVE_HALF_WIDTH = 44;
const SVG_PAD_X = 20;
const SVG_PAD_TOP = 26;
const SVG_PAD_BOTTOM = 18;

const buildNeonWavePath = (width, height, waveX, waveHeight) => {
  if (width <= 0 || height <= 0) return '';

  const r = height / 2;
  if (waveHeight <= 0.05) {
    return [
      `M ${r} 0`,
      `L ${width - r} 0`,
      `A ${r} ${r} 0 0 1 ${width - r} ${height}`,
      `L ${r} ${height}`,
      `A ${r} ${r} 0 0 1 ${r} 0`,
      'Z',
    ].join(' ');
  }

  const cx = Math.min(Math.max(waveX, r + 18), width - r - 18);
  const leftSpan = Math.min(WAVE_HALF_WIDTH, Math.max(18, cx - r));
  const rightSpan = Math.min(WAVE_HALF_WIDTH, Math.max(18, width - r - cx));
  const x1 = cx - leftSpan;
  const x2 = cx + rightSpan;
  const bh = waveHeight;

  return [
    `M ${r} 0`,
    `L ${x1} 0`,
    `C ${x1 + leftSpan * 0.48} 0, ${cx - leftSpan * 0.42} ${-bh}, ${cx} ${-bh}`,
    `C ${cx + rightSpan * 0.42} ${-bh}, ${x2 - rightSpan * 0.48} 0, ${x2} 0`,
    `L ${width - r} 0`,
    `A ${r} ${r} 0 0 1 ${width - r} ${height}`,
    `L ${r} ${height}`,
    `A ${r} ${r} 0 0 1 ${r} 0`,
    'Z',
  ].join(' ');
};

export const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeHash, setActiveHash] = useState('#home');
  const [hoveredLink, setHoveredLink] = useState(null);
  const [capsuleSize, setCapsuleSize] = useState({ width: 0, height: 0 });
  const { isDark, toggleTheme } = useTheme();
  const {
    registerNavbarElement,
    shouldCoordinateNavbarWithHome,
    shouldPlayStandaloneNavbar,
    markNavbarPlayed,
  } = useEntrance();
  const location = useLocation();
  const navigate = useNavigate();

  const headerRef = useRef(null);
  const capsuleRef = useRef(null);
  const menuRef = useRef(null);
  const indicatorRef = useRef(null);
  const linkRefs = useRef({});
  const waveFillPathRef = useRef(null);
  const waveStrokePathRef = useRef(null);
  const waveStateRef = useRef({ x: 0, height: 0, active: false });
  const capsuleSizeRef = useRef({ width: 0, height: 0 });
  const hasInitializedIndicatorRef = useRef(false);

  const isHomeRoute = location.pathname === '/' || location.pathname === '/home';

  // Smooth navbar reveal on initial load only (coordinated with Home on initial '/' load)
  useLayoutEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    registerNavbarElement(header);

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) {
      return () => {
        registerNavbarElement(null);
      };
    }

    if (shouldCoordinateNavbarWithHome()) {
      gsap.set(header, { y: -24, opacity: 0 });
      return () => {
        gsap.killTweensOf(header);
        gsap.set(header, { clearProps: 'transform,opacity' });
        registerNavbarElement(null);
      };
    }

    if (!shouldPlayStandaloneNavbar()) {
      return () => {
        registerNavbarElement(null);
      };
    }

    let ctx;
    try {
      ctx = gsap.context(() => {
        gsap.fromTo(
          header,
          { y: -22, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.72,
            delay: 0.05,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            onComplete: () => {
              markNavbarPlayed();
            },
          }
        );
      }, headerRef);
    } catch {
      ctx?.revert();
    }

    return () => {
      ctx?.revert();
      registerNavbarElement(null);
    };
  }, [
    registerNavbarElement,
    shouldCoordinateNavbarWithHome,
    shouldPlayStandaloneNavbar,
    markNavbarPlayed,
  ]);

  // Track active section when scrolling on the home route
  useEffect(() => {
    if (!isHomeRoute) return;

    let rafId = null;

    const updateActiveSection = () => {
      rafId = null;
      if (window.scrollY < 100) {
        setActiveHash('#home');
        return;
      }

      const threshold = window.innerHeight * 0.35;
      let currentHash = '#home';

      for (const link of NAV_LINKS) {
        const sectionEl = document.querySelector(link.hash);
        if (!sectionEl) continue;
        const rect = sectionEl.getBoundingClientRect();
        if (rect.top <= threshold) {
          currentHash = link.hash;
        }
      }

      setActiveHash((prev) => (prev === currentHash ? prev : currentHash));
    };

    const handleScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateActiveSection);
      }
    };

    updateActiveSection();
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [isHomeRoute]);

  const activeLinkName = (() => {
    if (isHomeRoute) {
      const matched = NAV_LINKS.find((link) => link.hash === activeHash);
      return matched ? matched.name : 'Home';
    }
    const matchedRoute = NAV_LINKS.find((link) => location.pathname === link.path);
    return matchedRoute ? matchedRoute.name : '';
  })();

  // Smoothly glide the active indicator dot to the active navigation link
  useLayoutEffect(() => {
    const menuEl = menuRef.current;
    const indicatorEl = indicatorRef.current;
    const activeEl = activeLinkName ? linkRefs.current[activeLinkName] : null;

    if (!menuEl || !indicatorEl) return;

    const positionIndicator = (animate) => {
      if (!activeEl || window.innerWidth <= 992) {
        gsap.set(indicatorEl, { opacity: 0 });
        return;
      }

      const menuRect = menuEl.getBoundingClientRect();
      const linkRect = activeEl.getBoundingClientRect();
      const targetX = linkRect.left - menuRect.left + linkRect.width / 2 - 2.5;
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (!animate || reducedMotion) {
        gsap.set(indicatorEl, { x: targetX, opacity: 1 });
      } else {
        gsap.to(indicatorEl, {
          x: targetX,
          opacity: 1,
          duration: 0.38,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      }
    };

    positionIndicator(hasInitializedIndicatorRef.current);
    hasInitializedIndicatorRef.current = true;

    const handleResize = () => positionIndicator(false);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      gsap.killTweensOf(indicatorEl);
    };
  }, [activeLinkName]);

  const applyWavePath = useCallback(() => {
    const { width, height } = capsuleSizeRef.current;
    const { x, height: waveHeight } = waveStateRef.current;
    const path = buildNeonWavePath(width, height, x, waveHeight);
    if (waveFillPathRef.current) {
      waveFillPathRef.current.setAttribute('d', path);
    }
    if (waveStrokePathRef.current) {
      waveStrokePathRef.current.setAttribute('d', path);
    }
  }, []);

  // Keep SVG pill dimensions synchronized with the capsule container
  useLayoutEffect(() => {
    const capsule = capsuleRef.current;
    const waveState = waveStateRef.current;
    if (!capsule) return;

    const measureCapsule = () => {
      if (window.innerWidth <= 992) return;
      const rect = capsule.getBoundingClientRect();
      const width = Math.round(rect.width * 10) / 10;
      const height = Math.round(rect.height * 10) / 10;
      if (
        width > 0 &&
        height > 0 &&
        (capsuleSizeRef.current.width !== width || capsuleSizeRef.current.height !== height)
      ) {
        capsuleSizeRef.current = { width, height };
        setCapsuleSize({ width, height });
      }
    };

    measureCapsule();
    const resizeObserver = new ResizeObserver(measureCapsule);
    resizeObserver.observe(capsule);
    window.addEventListener('resize', measureCapsule);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', measureCapsule);
      gsap.killTweensOf(waveState);
    };
  }, []);

  useLayoutEffect(() => {
    applyWavePath();
  }, [capsuleSize, applyWavePath]);

  const animateWaveToLink = useCallback(
    (linkName) => {
      if (window.innerWidth <= 992) return;
      const capsule = capsuleRef.current;
      const linkEl = linkRefs.current[linkName];
      if (!capsule || !linkEl) return;

      const capsuleRect = capsule.getBoundingClientRect();
      const linkRect = linkEl.getBoundingClientRect();
      const targetX = linkRect.left - capsuleRect.left + linkRect.width / 2;
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const wasActive = waveStateRef.current.active;

      setHoveredLink(linkName);
      gsap.killTweensOf(waveStateRef.current);

      if (!wasActive) {
        waveStateRef.current.x = targetX;
      }
      waveStateRef.current.active = true;

      if (reducedMotion) {
        waveStateRef.current.x = targetX;
        waveStateRef.current.height = WAVE_PEAK_HEIGHT;
        applyWavePath();
        return;
      }

      gsap.to(waveStateRef.current, {
        x: targetX,
        height: WAVE_PEAK_HEIGHT,
        duration: wasActive ? 0.34 : 0.28,
        ease: 'power3.out',
        onUpdate: applyWavePath,
      });
    },
    [applyWavePath]
  );

  const resetWave = useCallback(() => {
    setHoveredLink(null);
    waveStateRef.current.active = false;
    gsap.killTweensOf(waveStateRef.current);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      waveStateRef.current.height = 0;
      applyWavePath();
      return;
    }

    gsap.to(waveStateRef.current, {
      height: 0,
      duration: 0.26,
      ease: 'power2.out',
      onUpdate: applyWavePath,
    });
  }, [applyWavePath]);

  const handleBrandClick = (e) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    if (isHomeRoute) {
      setActiveHash('#home');
      const homeEl = document.querySelector('#home');
      if (homeEl) {
        homeEl.scrollIntoView({ behavior: 'smooth' });
        return;
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate('/');
    }
  };

  const handleNavClick = (link) => {
    setMobileMenuOpen(false);
    if (isHomeRoute) {
      setActiveHash(link.hash);
      const element = document.querySelector(link.hash);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate(link.path);
    }
  };

  const handleConnectClick = () => {
    setMobileMenuOpen(false);
    if (isHomeRoute) {
      const contactSection = document.querySelector('#contact');
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    navigate('/contact');
  };

  return (
    <header className="header-nav-wrapper" ref={headerRef}>
      <div className="header-nav-container">
        {/* Left: Brand Logo */}
        <div className="nav-brand-section">
          <a
            href="#home"
            className="nav-brand-link"
            onClick={handleBrandClick}
            aria-label="DevSpace - Navigate to Home"
          >
            <img
              src={devspaceLogo}
              alt="DevSpace Logo"
              className="nav-brand-logo"
              decoding="async"
            />
          </a>
        </div>

        {/* Center: Floating Capsule Navigation Pill */}
        <nav
          ref={capsuleRef}
          className={`nav-capsule ${mobileMenuOpen ? 'mobile-open' : ''} ${hoveredLink ? 'has-wave-hover' : ''}`}
          onMouseLeave={resetWave}
        >
          {capsuleSize.width > 0 && capsuleSize.height > 0 && (
            <svg
              className="nav-wave-svg"
              aria-hidden="true"
              width={capsuleSize.width + SVG_PAD_X * 2}
              height={capsuleSize.height + SVG_PAD_TOP + SVG_PAD_BOTTOM}
              viewBox={`${-SVG_PAD_X} ${-SVG_PAD_TOP} ${capsuleSize.width + SVG_PAD_X * 2} ${capsuleSize.height + SVG_PAD_TOP + SVG_PAD_BOTTOM}`}
            >
              <path ref={waveFillPathRef} className="nav-wave-fill" />
              <path ref={waveStrokePathRef} className="nav-wave-stroke" />
            </svg>
          )}
          <ul className="nav-menu" ref={menuRef}>
            {NAV_LINKS.map((link) => {
              const isActive = link.name === activeLinkName;
              const isHovered = link.name === hoveredLink;

              return (
                <li key={link.name} className="nav-item">
                  <a
                    ref={(el) => {
                      if (el) {
                        linkRefs.current[link.name] = el;
                      } else {
                        delete linkRefs.current[link.name];
                      }
                    }}
                    href={link.hash}
                    className={`nav-link ${isActive ? 'active' : ''} ${isHovered ? 'hovered' : ''}`}
                    onMouseEnter={() => animateWaveToLink(link.name)}
                    onFocus={() => animateWaveToLink(link.name)}
                    onBlur={(e) => {
                      if (!capsuleRef.current?.contains(e.relatedTarget)) {
                        resetWave();
                      }
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(link);
                    }}
                  >
                    {link.name}
                  </a>
                </li>
              );
            })}
            <span className="active-indicator-dot" ref={indicatorRef} aria-hidden="true" />
          </ul>
        </nav>

        {/* Right: Actions */}
        <div className="nav-right-actions">
          {/* Sun / Theme Button */}
          <button
            className="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title="Toggle theme mode"
          >
            {isDark ? <FaMoon size={16} /> : <FaSun size={16} />}
          </button>

          {/* Let's Connect CTA */}
          <button className="lets-connect-btn" onClick={handleConnectClick}>
            <span>Let's Connect</span>
            <FaArrowRight size={14} className="btn-arrow" />
          </button>

          {/* Mobile Menu Hamburger */}
          <button
            className="mobile-menu-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
