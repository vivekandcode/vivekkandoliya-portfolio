import type { ColorConfig } from "../types";

export const DEFAULT_COLORS: ColorConfig = {
  logo: ["#f7e6a3", "#b0def2", "#aedbcc", "#f4b8d6"],
  nameTitle: ["#b0def2", "#dcbcfb", "#f4b8d6", "#aedbcc"],
  projectHover: ["#b0def2", "#dcbcfb", "#f4b8d6", "#f7d59c", "#aedbcc"],
  emailHover: ["#b0def2", "#dcbcfb", "#f4b8d6", "#f7d59c", "#aedbcc"],
  navHover: "#b0def2",
  skillHover: "#aedbcc",
  globalBackground: "#0b1120",
};

export function resolveColors(partial?: Partial<ColorConfig>): ColorConfig {
  return {
    logo: partial?.logo?.length ? partial.logo : DEFAULT_COLORS.logo,
    nameTitle: partial?.nameTitle?.length ? partial.nameTitle : DEFAULT_COLORS.nameTitle,
    projectHover: partial?.projectHover?.length ? partial.projectHover : DEFAULT_COLORS.projectHover,
    emailHover: partial?.emailHover?.length ? partial.emailHover : DEFAULT_COLORS.emailHover,
    navHover: partial?.navHover || DEFAULT_COLORS.navHover,
    skillHover: partial?.skillHover || DEFAULT_COLORS.skillHover,
    globalBackground: partial?.globalBackground || DEFAULT_COLORS.globalBackground,
  };
}

export function applyGlobalBackground(color: string): void {
  if (typeof document !== "undefined") {
    document.documentElement.style.setProperty("--color-lilac", color);
  }
}

export function buildLinearGradient(angle: string, colors: string[]): string {
  const stops = colors.length > 1 ? [...colors, colors[0]] : [colors[0], colors[0]];
  return `linear-gradient(${angle}, ${stops.join(", ")})`;
}

export function buildAuroraBackground(colors: string[]): string {
  const c = (i: number) => colors[i % colors.length];
  return [
    `radial-gradient(circle at 20% 20%, ${c(0)} 0%, transparent 55%)`,
    `radial-gradient(circle at 80% 30%, ${c(1)} 0%, transparent 55%)`,
    `radial-gradient(circle at 40% 80%, ${c(2)} 0%, transparent 55%)`,
    `radial-gradient(circle at 85% 85%, ${c(3)} 0%, transparent 55%)`,
    `linear-gradient(135deg, ${c(0)}, ${c(1)})`,
  ].join(", ");
}
