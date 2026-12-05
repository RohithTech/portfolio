export const HERO_BACKGROUND_SIZE = { width: 3200, height: 1344 };

export const SKY_CLIP_POINTS = [
  [0.34, 0],
  [0.34, 0.08],
  [0.33, 0.18],
  [0.315, 0.29],
  [0.3, 0.39],
  [0.72, 0.39],
  [0.75, 0.29],
  [0.78, 0.18],
  [0.8, 0.08],
  [0.81, 0],
];

export const getSkyClipPath = (width, height) => {
  const scale = Math.max(
    width / HERO_BACKGROUND_SIZE.width,
    height / HERO_BACKGROUND_SIZE.height
  );
  const renderedWidth = HERO_BACKGROUND_SIZE.width * scale;
  const renderedHeight = HERO_BACKGROUND_SIZE.height * scale;
  const offsetX = (width - renderedWidth) / 2;
  const points = SKY_CLIP_POINTS.map(
    ([x, y]) =>
      `${(((x * renderedWidth + offsetX) / width) * 100).toFixed(3)}% ${(
        ((y * renderedHeight) / height) *
        100
      ).toFixed(3)}%`
  );

  return `polygon(${points.join(', ')})`;
};

