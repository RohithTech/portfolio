import React, { useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { personalInfo } from '../../data/portfolioData';
import { devspaceLogo } from '../../assets';
import { FaGithub, FaLinkedinIn, FaEnvelope, FaInstagram, FaChevronUp } from 'react-icons/fa';
import { gsap, GSAP_EASE, createViewportLoopTrigger } from '../../utils/gsapAnimations';
import './Footer.css';

const FOOTER_LINKS = [
  { label: 'Home', hash: '#home', path: '/' },
  { label: 'About', hash: '#about', path: '/about' },
  { label: 'Skills', hash: '#skills', path: '/skills' },
  { label: 'Projects', hash: '#projects', path: '/projects' },
  { label: 'Experience', hash: '#experience', path: '/experience' },
  { label: 'Education', hash: '#education', path: '/education' },
  { label: 'Contact', hash: '#contact', path: '/contact' },
];

export const Footer = () => {
  const footerRef = useRef(null);
  const wavePrimaryRef = useRef(null);
  const waveSecondaryRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const isHomeRoute = location.pathname === '/' || location.pathname === '/home';

  useLayoutEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;

    const mm = gsap.matchMedia(footerRef);

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const brand = footer.querySelector('.footer-brand');
      const navLinks = footer.querySelectorAll('.footer-nav-links a');
      const socialLinks = footer.querySelectorAll('.footer-social-icons a');
      const divider = footer.querySelector('.footer-bottom-divider');
      const bottomMeta = footer.querySelectorAll('.footer-copyright, .footer-quote-wrap');
      const topBtn = footer.querySelector('.back-to-top-btn');

      if (brand) gsap.set(brand, { y: 18, opacity: 0 });
      if (navLinks.length) gsap.set(navLinks, { y: 14, opacity: 0 });
      if (socialLinks.length) gsap.set(socialLinks, { scale: 0.78, y: 14, opacity: 0 });
      if (divider) gsap.set(divider, { scaleX: 0, transformOrigin: 'left center', opacity: 0 });
      if (bottomMeta.length) gsap.set(bottomMeta, { y: 12, opacity: 0 });
      if (topBtn) gsap.set(topBtn, { scale: 0.65, y: 14, opacity: 0 });

      const revealTl = gsap.timeline({
        scrollTrigger: {
          trigger: footer,
          start: 'top 90%',
          once: true,
        },
      });

      if (brand) {
        revealTl.to(
          brand,
          { y: 0, opacity: 1, duration: 0.58, ease: GSAP_EASE.reveal, clearProps: 'transform,opacity' },
          0
        );
      }

      if (navLinks.length) {
        revealTl.to(
          navLinks,
          {
            y: 0,
            opacity: 1,
            duration: 0.45,
            stagger: 0.045,
            ease: GSAP_EASE.reveal,
            clearProps: 'transform,opacity',
          },
          0.08
        );
      }

      if (socialLinks.length) {
        revealTl.to(
          socialLinks,
          {
            scale: 1,
            y: 0,
            opacity: 1,
            duration: 0.45,
            stagger: 0.06,
            ease: 'back.out(1.6)',
            clearProps: 'transform,opacity',
          },
          0.16
        );
      }

      if (divider) {
        revealTl.to(
          divider,
          { scaleX: 1, opacity: 1, duration: 0.65, ease: 'power3.out', clearProps: 'transform,opacity' },
          0.22
        );
      }

      if (bottomMeta.length) {
        revealTl.to(
          bottomMeta,
          {
            y: 0,
            opacity: 1,
            duration: 0.48,
            stagger: 0.08,
            ease: GSAP_EASE.reveal,
            clearProps: 'transform,opacity',
          },
          0.28
        );
      }

      if (topBtn) {
        revealTl.to(
          topBtn,
          {
            scale: 1,
            y: 0,
            opacity: 1,
            duration: 0.55,
            ease: 'back.out(1.9)',
            clearProps: 'transform,opacity',
          },
          0.32
        );
      }

      // Continuous seamless dual-wave flow at bottom of footer (paused when offscreen)
      const waveLoopTl = gsap.timeline({ repeat: -1, paused: true });

      if (wavePrimaryRef.current) {
        waveLoopTl.fromTo(
          wavePrimaryRef.current,
          { xPercent: 0 },
          { xPercent: -50, duration: 18, ease: 'none', repeat: -1 },
          0
        );
      }

      if (waveSecondaryRef.current) {
        waveLoopTl.fromTo(
          waveSecondaryRef.current,
          { xPercent: -50 },
          { xPercent: 0, duration: 24, ease: 'none', repeat: -1 },
          0
        );
      }

      const loopTrigger = createViewportLoopTrigger(footer, {
        onPlay: () => waveLoopTl.play(),
        onPause: () => waveLoopTl.pause(),
      });

      return () => {
        loopTrigger?.kill();
        waveLoopTl.kill();
      };
    });

    return () => mm.revert();
  }, []);

  const handleLinkClick = (e, item) => {
    e.preventDefault();
    if (isHomeRoute) {
      const target = document.querySelector(item.hash);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate(item.path);
    }
  };

  const scrollToTop = (e) => {
    if (e) e.preventDefault();
    if (isHomeRoute) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate('/');
    }
  };

  return (
    <footer className="footer-wrapper" id="footer" ref={footerRef}>
      <div className="footer-top-bridge" aria-hidden="true" />

      {/* Continuous Seamless Moving Footer Waves */}
      <div className="footer-waves-stage" aria-hidden="true">
        <svg
          ref={waveSecondaryRef}
          className="footer-wave-svg footer-wave-secondary"
          viewBox="0 0 2400 130"
          preserveAspectRatio="none"
        >
          <path
            className="footer-wave-fill-secondary"
            d="M0 78 C 180 34, 420 34, 600 78 C 780 122, 1020 122, 1200 78 C 1380 34, 1620 34, 1800 78 C 1980 122, 2220 122, 2400 78 L 2400 130 L 0 130 Z"
          />
          <path
            className="footer-wave-line-secondary"
            d="M0 78 C 180 34, 420 34, 600 78 C 780 122, 1020 122, 1200 78 C 1380 34, 1620 34, 1800 78 C 1980 122, 2220 122, 2400 78"
          />
        </svg>

        <svg
          ref={wavePrimaryRef}
          className="footer-wave-svg footer-wave-primary"
          viewBox="0 0 2400 130"
          preserveAspectRatio="none"
        >
          <path
            className="footer-wave-fill-primary"
            d="M0 64 C 200 108, 400 108, 600 64 C 800 20, 1000 20, 1200 64 C 1400 108, 1600 108, 1800 64 C 2000 20, 2200 20, 2400 64 L 2400 130 L 0 130 Z"
          />
          <path
            className="footer-wave-line-primary"
            d="M0 64 C 200 108, 400 108, 600 64 C 800 20, 1000 20, 1200 64 C 1400 108, 1600 108, 1800 64 C 2000 20, 2200 20, 2400 64"
          />
        </svg>
      </div>

      <div className="footer-inner">
        <div className="footer-top-row">
          <div className="footer-brand">
            <a
              href="#home"
              className="footer-brand-link"
              onClick={scrollToTop}
              aria-label="DevSpace - Scroll to top"
            >
              <img
                src={devspaceLogo}
                alt="DevSpace Logo"
                className="footer-brand-logo"
                decoding="async"
              />
            </a>
            <p className="footer-tagline-text">{personalInfo.tagline}</p>
          </div>

          <nav className="footer-nav-links" aria-label="Footer navigation">
            {FOOTER_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.hash}
                onClick={(e) => handleLinkClick(e, item)}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="footer-social-icons">
            <a href={personalInfo.socialLinks.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub">
              <FaGithub size={18} />
            </a>
            <a href={personalInfo.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn">
              <FaLinkedinIn size={18} />
            </a>
            <a href={personalInfo.socialLinks.email} aria-label="Email" title="Email">
              <FaEnvelope size={18} />
            </a>
            <a href={personalInfo.socialLinks.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" title="Instagram">
              <FaInstagram size={18} />
            </a>
          </div>
        </div>

        <div className="footer-bottom-divider" />

        <div className="footer-bottom-row">
          <p className="footer-copyright">
            © {new Date().getFullYear()} {personalInfo.name}. All rights reserved.
          </p>
          <div className="footer-quote-wrap">
            <span>{personalInfo.quote}</span>
          </div>
          <button className="back-to-top-btn" onClick={scrollToTop} aria-label="Back to top" title="Back to top">
            <span className="back-to-top-ring" aria-hidden="true" />
            <FaChevronUp size={15} className="back-to-top-arrow" />
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
