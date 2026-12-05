import React from 'react';

export const Logo = ({ showText = true, size = 36 }) => {
  return (
    <div className="rk-brand-container">
      <svg className="rk-logo-svg" width={size} height={size} viewBox="0 0 100 100" fill="none">
        {/* R shape */}
        <path
          className="rk-logo-r-fill"
          d="M10 20 H50 C65 20 75 30 75 42 C75 54 65 62 50 62 H30 V80 H10 V20 Z M30 38 V44 H48 C54 44 58 41 58 38 C58 35 54 38 48 38 Z"
        />
        <path
          className="rk-logo-r-fill"
          d="M10 20H48C62 20 72 29 72 41C72 52 63 60 50 61L74 80H50L30 63V80H10V20ZM30 36V45H46C51 45 54 42 54 39C54 36 51 36 46 36H30Z"
        />
        {/* K chevron in bright electric blue */}
        <path
          d="M58 20L90 50L58 80L50 72L74 50L50 28L58 20Z"
          fill="#0072FF"
        />
        {/* Dot in bright cyan/electric blue */}
        <circle cx="82" cy="50" r="8" fill="#0072FF" />
      </svg>

      {showText && (
        <div className="rk-brand-text">
          <span className="rk-brand-name">
            ROHITHKUMAR
          </span>
          <span className="rk-brand-sub">
            Full Stack Developer
          </span>
        </div>
      )}
    </div>
  );
};

export default Logo;
