import type { TextStyle } from 'react-native';

import {
  borderWidths,
  elevations,
  fontSizes,
  fontWeights,
  letterSpacing,
  lineHeights,
  radii,
  spacing,
  touchTargets,
} from './tokens';

export type ColorScheme = 'light' | 'dark';
export type NamedTheme = 'light' | 'dark' | 'tokyo-night' | 'catppuccin-mocha';
export type ThemePreference = 'system' | NamedTheme;

/**
 * Every color the UI may render. Names are semantic (role-based), so both
 * themes can be re-tuned without touching components.
 */
export type ThemeColors = {
  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceRaised: string;
  surfaceSunken: string;
  border: string;
  borderStrong: string;
  controlBorder: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textInverse: string;
  accent: string;
  accentMuted: string;
  accentContrast: string;
  positive: string;
  warning: string;
  danger: string;
  info: string;
  dangerFill: string;
  dangerContrast: string;
  focus: string;
  overlay: string;
  skeleton: string;
  progressTrack: string;
  progressFill: string;
  tabBar: string;
  tabBarBorder: string;
};

/** Status tones are shared by chips, progress bars, and connector groupings. */
export type StatusTone =
  'neutral' | 'accent' | 'info' | 'success' | 'warning' | 'danger';

export type ToneColors = {
  /** A near-surface backdrop; never a saturated color field. */
  background: string;
  border: string;
  /** Legible text/mark color for the tone. */
  content: string;
};

export type ThemeFonts = {
  uiRegular?: string;
  uiMedium?: string;
  uiSemibold?: string;
  uiBold?: string;
  monoRegular?: string;
  monoMedium?: string;
  monoBold?: string;
};

export type Theme = {
  scheme: ColorScheme;
  colors: ThemeColors;
  tones: Record<StatusTone, ToneColors>;
  fonts: ThemeFonts;
  spacing: typeof spacing;
  radii: typeof radii;
  borderWidths: typeof borderWidths;
  touchTargets: typeof touchTargets;
  elevations: typeof elevations;
  fontSizes: typeof fontSizes;
  lineHeights: typeof lineHeights;
  fontWeights: typeof fontWeights;
  letterSpacing: typeof letterSpacing;
};

/** Bundled Geist webfonts; loaded at runtime with a system-font fallback. */
export const customFonts: ThemeFonts = {
  uiRegular: 'Geist_400Regular',
  uiMedium: 'Geist_500Medium',
  uiSemibold: 'Geist_600SemiBold',
  uiBold: 'Geist_700Bold',
  monoRegular: 'GeistMono_400Regular',
  monoMedium: 'GeistMono_500Medium',
  monoBold: 'GeistMono_700Bold',
};

// Fallback keeps the app usable if font assets fail to load.
export const systemFonts: ThemeFonts = {};

// Monochrome, near-black/white. Color is reserved for state, never decoration.
const darkColors: ThemeColors = {
  background: '#000000',
  surface: '#0A0A0A',
  surfaceElevated: '#111111',
  surfaceRaised: '#1A1A1A',
  surfaceSunken: '#000000',
  border: '#262626',
  borderStrong: '#3F3F46',
  controlBorder: '#66666F',
  textPrimary: '#EDEDED',
  textSecondary: '#A1A1AA',
  textMuted: '#8A8A93',
  textInverse: '#0A0A0A',
  accent: '#EDEDED',
  accentMuted: '#A1A1AA',
  accentContrast: '#0A0A0A',
  positive: '#6FD79B',
  warning: '#E8C766',
  danger: '#F19193',
  info: '#7FB4F5',
  dangerFill: '#B3261E',
  dangerContrast: '#FFFFFF',
  focus: '#7FB4F5',
  overlay: 'rgba(0, 0, 0, 0.7)',
  skeleton: '#1A1A1A',
  progressTrack: '#262626',
  progressFill: '#EDEDED',
  tabBar: '#050505',
  tabBarBorder: '#1F1F1F',
};

// Warm, paper-like light mode. Pure white is deliberately avoided so long
// sessions do not glare; cards sit on the same beige with soft warm borders.
const lightColors: ThemeColors = {
  background: '#F6F2E8',
  surface: '#FBF8F1',
  surfaceElevated: '#FFFDF8',
  surfaceRaised: '#EFE9DC',
  surfaceSunken: '#EDE6D8',
  border: '#E0D8C8',
  borderStrong: '#CFC5B2',
  controlBorder: '#8B8271',
  textPrimary: '#2A2620',
  textSecondary: '#5C5548',
  textMuted: '#6F6759',
  textInverse: '#FFFDF8',
  accent: '#2A2620',
  accentMuted: '#5C5548',
  accentContrast: '#FBF8F1',
  positive: '#3F7A4F',
  warning: '#8A5A12',
  danger: '#B3261E',
  info: '#2F5FA8',
  dangerFill: '#B3261E',
  dangerContrast: '#FFFFFF',
  focus: '#2F5FA8',
  overlay: 'rgba(42, 38, 32, 0.35)',
  skeleton: '#E7E0D2',
  progressTrack: '#E4DCCD',
  progressFill: '#2A2620',
  tabBar: '#F1EBDF',
  tabBarBorder: '#E2DACA',
};

const darkTones: Record<StatusTone, ToneColors> = {
  neutral: { background: '#141414', border: '#262626', content: '#A1A1AA' },
  accent: { background: '#141414', border: '#262626', content: '#EDEDED' },
  info: { background: '#0E1622', border: '#1E3A5F', content: '#7FB4F5' },
  success: { background: '#0E1A13', border: '#1F4030', content: '#6FD79B' },
  warning: { background: '#1E1808', border: '#4A3B12', content: '#E8C766' },
  danger: { background: '#1E0F10', border: '#5A2225', content: '#F19193' },
};

const lightTones: Record<StatusTone, ToneColors> = {
  neutral: { background: '#F1EBDF', border: '#E0D8C8', content: '#5C5548' },
  accent: { background: '#F1EBDF', border: '#E0D8C8', content: '#2A2620' },
  info: { background: '#EEF3F9', border: '#CBD9EA', content: '#2F5FA8' },
  success: { background: '#EFF4EC', border: '#CDDDC9', content: '#3F7A4F' },
  warning: { background: '#F7EFDD', border: '#E6D5B2', content: '#8A5A12' },
  danger: { background: '#F8EDEA', border: '#EBCFC8', content: '#B3261E' },
};

const tokyoNightColors: ThemeColors = {
  background: '#1A1B26',
  surface: '#16161E',
  surfaceElevated: '#1F2335',
  surfaceRaised: '#292E42',
  surfaceSunken: '#16161E',
  border: '#292E42',
  borderStrong: '#3B4261',
  controlBorder: '#545C7E',
  textPrimary: '#C0CAF5',
  textSecondary: '#A9B1D6',
  textMuted: '#737AA2',
  textInverse: '#16161E',
  accent: '#7AA2F7',
  accentMuted: '#A9B1D6',
  accentContrast: '#16161E',
  positive: '#9ECE6A',
  warning: '#E0AF68',
  danger: '#F7768E',
  info: '#7DCFFF',
  dangerFill: '#B4263A',
  dangerContrast: '#FFFFFF',
  focus: '#7AA2F7',
  overlay: 'rgba(10, 10, 16, 0.75)',
  skeleton: '#292E42',
  progressTrack: '#292E42',
  progressFill: '#7AA2F7',
  tabBar: '#16161E',
  tabBarBorder: '#292E42',
};

const tokyoNightTones: Record<StatusTone, ToneColors> = {
  neutral: { background: '#1F2335', border: '#292E42', content: '#A9B1D6' },
  accent: { background: '#1F2335', border: '#3B4261', content: '#7AA2F7' },
  info: { background: '#16222E', border: '#1E3A5F', content: '#7DCFFF' },
  success: { background: '#16261B', border: '#2C4A33', content: '#9ECE6A' },
  warning: { background: '#2A2213', border: '#4A3B12', content: '#E0AF68' },
  danger: { background: '#2A1620', border: '#5A2233', content: '#F7768E' },
};

const catppuccinMochaColors: ThemeColors = {
  background: '#1E1E2E',
  surface: '#181825',
  surfaceElevated: '#1E1E2E',
  surfaceRaised: '#313244',
  surfaceSunken: '#11111B',
  border: '#313244',
  borderStrong: '#45475A',
  controlBorder: '#585B70',
  textPrimary: '#CDD6F4',
  textSecondary: '#BAC2DE',
  textMuted: '#A6ADC8',
  textInverse: '#11111B',
  accent: '#CBA6F7',
  accentMuted: '#A6ADC8',
  accentContrast: '#11111B',
  positive: '#A6E3A1',
  warning: '#F9E2AF',
  danger: '#F38BA8',
  info: '#89B4FA',
  dangerFill: '#D20F39',
  dangerContrast: '#FFFFFF',
  focus: '#CBA6F7',
  overlay: 'rgba(17, 17, 27, 0.75)',
  skeleton: '#313244',
  progressTrack: '#313244',
  progressFill: '#CBA6F7',
  tabBar: '#181825',
  tabBarBorder: '#313244',
};

const catppuccinMochaTones: Record<StatusTone, ToneColors> = {
  neutral: { background: '#313244', border: '#45475A', content: '#BAC2DE' },
  accent: { background: '#2A2438', border: '#45475A', content: '#CBA6F7' },
  info: { background: '#1B2438', border: '#31456A', content: '#89B4FA' },
  success: { background: '#1B2A22', border: '#354D3A', content: '#A6E3A1' },
  warning: { background: '#2A2618', border: '#4E4524', content: '#F9E2AF' },
  danger: { background: '#2A1B22', border: '#52303C', content: '#F38BA8' },
};

const palettes: Record<
  NamedTheme,
  {
    scheme: ColorScheme;
    colors: ThemeColors;
    tones: Record<StatusTone, ToneColors>;
  }
> = {
  light: { scheme: 'light', colors: lightColors, tones: lightTones },
  dark: { scheme: 'dark', colors: darkColors, tones: darkTones },
  'tokyo-night': {
    scheme: 'dark',
    colors: tokyoNightColors,
    tones: tokyoNightTones,
  },
  'catppuccin-mocha': {
    scheme: 'dark',
    colors: catppuccinMochaColors,
    tones: catppuccinMochaTones,
  },
};

const scales = {
  spacing,
  radii,
  borderWidths,
  touchTargets,
  elevations,
  fontSizes,
  lineHeights,
  fontWeights,
  letterSpacing,
} as const;

export function createTheme(
  id: NamedTheme,
  fonts: ThemeFonts = systemFonts,
): Theme {
  const palette = palettes[id];
  return {
    scheme: palette.scheme,
    colors: palette.colors,
    tones: palette.tones,
    fonts,
    ...scales,
  };
}

export const lightTheme = createTheme('light');
export const darkTheme = createTheme('dark');
export const tokyoNightTheme = createTheme('tokyo-night');
export const catppuccinMochaTheme = createTheme('catppuccin-mocha');

export function resolveTheme(
  preference: ThemePreference,
  systemScheme: 'light' | 'dark' | 'unspecified' | null | undefined,
  fonts: ThemeFonts = systemFonts,
): Theme {
  const id: NamedTheme =
    preference === 'system'
      ? systemScheme === 'dark'
        ? 'dark'
        : 'light'
      : preference;
  return createTheme(id, fonts);
}

/** WCAG relative luminance for a 3/6-digit hex color. */
export function relativeLuminance(hex: string): number {
  const value = hex.replace('#', '');
  const channels = [0, 2, 4].map((offset) => {
    const channel = Number.parseInt(value.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.03928
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

/** WCAG contrast ratio between two opaque hex colors. */
export function contrastRatio(a: string, b: string): number {
  const first = relativeLuminance(a);
  const second = relativeLuminance(b);
  const lighter = Math.max(first, second);
  const darker = Math.min(first, second);
  return (lighter + 0.05) / (darker + 0.05);
}

export type { TextStyle };
