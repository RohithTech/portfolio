import React, { useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { personalInfo } from '../../data/portfolioData';
import Logo from '../Navbar/Logo';
import { FaGithub, FaLinkedinIn, FaEnvelope, FaInstagram, FaArrowUp } from 'react-icons/fa';
import { gsap, GSAP_EASE } from '../../utils/gsapAnimations';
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
  const location = useLocation();
  const navigate = useNavigate();
  const isHomeRoute = location.pathname === '/' || location.pathname === '/home';

  useLayoutEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;

    const mm = gsap.matchMedia(footerRef);

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const inner = footer.querySelector('.footer-inner');
      if (!inner) return;

      gsap.fromTo(
        inner,
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          ease: GSAP_EASE.reveal,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: footer,
            start: 'top 90%',
            once: true,
          },
        }
      );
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

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="footer-wrapper" id="footer" ref={footerRef}>
      <div className="footer-top-bridge" aria-hidden="true" />

      <div className="footer-inner">
        <div className="footer-top-row">
          <div className="footer-brand">
            <Logo size={40} />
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
          <button className="back-to-top-btn" onClick={scrollToTop} aria-label="Back to top" title="Scroll to top">
            <FaArrowUp size={13} className="back-to-top-arrow" />
            <span>Top</span>
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
