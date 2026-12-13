export function getMeshGradientStyle(hex?: string): React.CSSProperties {
  if (!hex) return {};

  return {
    backgroundColor: `${hex}15`,
    backgroundImage: `
      radial-gradient(at 15% 20%, ${hex}55 0px, transparent 50%),
      radial-gradient(at 85% 10%, ${hex}40 0px, transparent 50%),
      radial-gradient(at 10% 85%, ${hex}35 0px, transparent 50%),
      radial-gradient(at 90% 90%, ${hex}45 0px, transparent 50%),
      radial-gradient(at 50% 50%, ${hex}25 0px, transparent 60%)
    `,
  };
}