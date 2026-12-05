import React from 'react';
import { FaGithub, FaLinkedinIn, FaEnvelope, FaInstagram } from 'react-icons/fa';
import { personalInfo } from '../../data/portfolioData';
import './SocialLinks.css';

export const SocialLinks = () => {
  const { socialLinks } = personalInfo;

  return (
    <div className="social-links-wrapper">
      <a
        href={socialLinks.github}
        target="_blank"
        rel="noopener noreferrer"
        className="social-btn"
        aria-label="GitHub Profile"
        title="GitHub"
      >
        <FaGithub size={18} />
      </a>
      <a
        href={socialLinks.linkedin}
        target="_blank"
        rel="noopener noreferrer"
        className="social-btn"
        aria-label="LinkedIn Profile"
        title="LinkedIn"
      >
        <FaLinkedinIn size={18} />
      </a>
      <a
        href={socialLinks.email}
        className="social-btn"
        aria-label="Send Email"
        title="Email"
      >
        <FaEnvelope size={18} />
      </a>
      <a
        href={socialLinks.instagram}
        target="_blank"
        rel="noopener noreferrer"
        className="social-btn"
        aria-label="Instagram Profile"
        title="Instagram"
      >
        <FaInstagram size={18} />
      </a>
    </div>
  );
};

export default SocialLinks;
