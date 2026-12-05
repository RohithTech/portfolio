import React from 'react';
import { Snowfall } from 'falling-snow/react';
import { useTheme } from '../../context/ThemeContext';

const SNOW_SIZE = [3, 12];
const SNOW_COLORS = ['#ffffff', '#eaf4ff'];
const SNOW_OPACITY = [0.3, 0.75];

/** Renders a full-screen falling-snow canvas overlay while dark mode is active. */
export const SnowfallOverlay = () => {
  const { isDark } = useTheme();

  if (!isDark) {
    return null;
  }

  return (
    <Snowfall
      fullScreen
      flake="mixed"
      count={16}
      speed={0.85}
      wind={0.15}
      size={SNOW_SIZE}
      colors={SNOW_COLORS}
      opacity={SNOW_OPACITY}
      spin={0.8}
      sway={0.8}
      depth={1}
      zIndex={9999}
    />
  );
};

export default SnowfallOverlay;
