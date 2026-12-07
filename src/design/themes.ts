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
export type NamedTheme =
  | 'light'
  | 'dark'
  | 'tokyo-night'
  | 'catppuccin-mocha'
  | 'dracula'
  | 'nord'
  | 'gruvbox'
  | 'aurora';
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

// Deeper base with violet-tinted surfaces and a neon-pink accent, so the
// signature Dracula palette reads more saturated without losing contrast.
const draculaColors: ThemeColors = {
  background: '#1B1C26',
  surface: '#232535',
  surfaceElevated: '#2B2E42',
  surfaceRaised: '#3A3D57',
  surfaceSunken: '#141520',
  border: '#3A3D57',
  borderStrong: '#5A5F86',
  controlBorder: '#7C84B8',
  textPrimary: '#F8F8F2',
  textSecondary: '#DDE0F0',
  textMuted: '#BDC2E0',
  textInverse: '#1B1C26',
  accent: '#FF79C6',
  accentMuted: '#BD93F9',
  accentContrast: '#1B1C26',
  positive: '#50FA7B',
  warning: '#F1FA8C',
  danger: '#FF6E6E',
  info: '#8BE9FD',
  dangerFill: '#B4263A',
  dangerContrast: '#FFFFFF',
  focus: '#8BE9FD',
  overlay: 'rgba(20, 21, 32, 0.78)',
  skeleton: '#2B2E42',
  progressTrack: '#3A3D57',
  progressFill: '#FF79C6',
  tabBar: '#232535',
  tabBarBorder: '#3A3D57',
};

const draculaTones: Record<StatusTone, ToneColors> = {
  neutral: { background: '#2B2E42', border: '#3A3D57', content: '#C8CCE6' },
  accent: { background: '#3A2440', border: '#7A3A72', content: '#FF79C6' },
  info: { background: '#16323C', border: '#2E6E85', content: '#8BE9FD' },
  success: { background: '#14301F', border: '#2E7A46', content: '#69FF94' },
  warning: { background: '#3A3618', border: '#7A6E20', content: '#F1FA8C' },
  danger: { background: '#3A1A22', border: '#8A2E42', content: '#FF7A9C' },
};

const nordColors: ThemeColors = {
  background: '#2E3440',
  surface: '#292E39',
  surfaceElevated: '#3B4252',
  surfaceRaised: '#434C5E',
  surfaceSunken: '#242933',
  border: '#3B4252',
  borderStrong: '#4C566A',
  controlBorder: '#7E8CA6',
  textPrimary: '#ECEFF4',
  textSecondary: '#D8DEE9',
  textMuted: '#C6D0DF',
  textInverse: '#1B222B',
  accent: '#88C0D0',
  accentMuted: '#8FBCBB',
  accentContrast: '#1B222B',
  positive: '#A3BE8C',
  warning: '#EBCB8B',
  danger: '#EC8A8F',
  info: '#8FB8E0',
  dangerFill: '#B04A54',
  dangerContrast: '#FFFFFF',
  focus: '#88C0D0',
  overlay: 'rgba(24, 28, 36, 0.75)',
  skeleton: '#3B4252',
  progressTrack: '#434C5E',
  progressFill: '#88C0D0',
  tabBar: '#292E39',
  tabBarBorder: '#3B4252',
};

const nordTones: Record<StatusTone, ToneColors> = {
  neutral: { background: '#3B4252', border: '#4C566A', content: '#D8DEE9' },
  accent: { background: '#2F4152', border: '#4C6E86', content: '#88C0D0' },
  info: { background: '#24303E', border: '#3A5673', content: '#8FB8E0' },
  success: { background: '#2A3327', border: '#4A6440', content: '#A3BE8C' },
  warning: { background: '#3A3323', border: '#6E5A2E', content: '#EBCB8B' },
  danger: { background: '#3A2327', border: '#6E3A40', content: '#EC8A8F' },
};

const gruvboxColors: ThemeColors = {
  background: '#282828',
  surface: '#1D2021',
  surfaceElevated: '#32302F',
  surfaceRaised: '#3C3836',
  surfaceSunken: '#1D2021',
  border: '#3C3836',
  borderStrong: '#504945',
  controlBorder: '#8A7A6B',
  textPrimary: '#EBDBB2',
  textSecondary: '#D5C4A1',
  textMuted: '#C4B69A',
  textInverse: '#1D2021',
  accent: '#FE8019',
  accentMuted: '#D65D0E',
  accentContrast: '#1D2021',
  positive: '#B8BB26',
  warning: '#FABD2F',
  danger: '#FF6B57',
  info: '#83C7B0',
  dangerFill: '#CC241D',
  dangerContrast: '#FFFFFF',
  focus: '#FE8019',
  overlay: 'rgba(29, 32, 33, 0.75)',
  skeleton: '#32302F',
  progressTrack: '#3C3836',
  progressFill: '#FE8019',
  tabBar: '#1D2021',
  tabBarBorder: '#3C3836',
};

const gruvboxTones: Record<StatusTone, ToneColors> = {
  neutral: { background: '#3C3836', border: '#504945', content: '#D5C4A1' },
  accent: { background: '#3A2A18', border: '#7A4A16', content: '#FE8019' },
  info: { background: '#1E2E2A', border: '#3A5A50', content: '#83C7B0' },
  success: { background: '#2A2E14', border: '#5A6020', content: '#B8BB26' },
  warning: { background: '#3A3213', border: '#7A6A20', content: '#FABD2F' },
  danger: { background: '#3A1717', border: '#8A2A22', content: '#FF6B57' },
};

// Custom theme: deep-space navy with an electric-cyan accent and a violet focus
// ring over a violet-leaning surface ramp. Vivid but still AA legible.
const auroraColors: ThemeColors = {
  background: '#0B0F1A',
  surface: '#10182B',
  surfaceElevated: '#17223C',
  surfaceRaised: '#213050',
  surfaceSunken: '#080B12',
  border: '#223055',
  borderStrong: '#33477A',
  controlBorder: '#5E77A8',
  textPrimary: '#EAF2FF',
  textSecondary: '#C2D0E8',
  textMuted: '#A8BCDC',
  textInverse: '#0B0F1A',
  accent: '#22D3EE',
  accentMuted: '#60A5FA',
  accentContrast: '#0B0F1A',
  positive: '#4ADE80',
  warning: '#FBBF24',
  danger: '#FB7185',
  info: '#60A5FA',
  dangerFill: '#BE123C',
  dangerContrast: '#FFFFFF',
  focus: '#A78BFA',
  overlay: 'rgba(8, 11, 18, 0.78)',
  skeleton: '#17223C',
  progressTrack: '#213050',
  progressFill: '#22D3EE',
  tabBar: '#10182B',
  tabBarBorder: '#223055',
};

const auroraTones: Record<StatusTone, ToneColors> = {
  neutral: { background: '#17223C', border: '#223055', content: '#C2D0E8' },
  accent: { background: '#0C2A38', border: '#17607A', content: '#22D3EE' },
  info: { background: '#10233F', border: '#1E4472', content: '#60A5FA' },
  success: { background: '#10281C', border: '#1E5236', content: '#4ADE80' },
  warning: { background: '#2E2410', border: '#5E4A16', content: '#FBBF24' },
  danger: { background: '#311520', border: '#6E2338', content: '#FB7185' },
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
  dracula: { scheme: 'dark', colors: draculaColors, tones: draculaTones },
  nord: { scheme: 'dark', colors: nordColors, tones: nordTones },
  gruvbox: { scheme: 'dark', colors: gruvboxColors, tones: gruvboxTones },
  aurora: { scheme: 'dark', colors: auroraColors, tones: auroraTones },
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
export const draculaTheme = createTheme('dracula');
export const nordTheme = createTheme('nord');
export const gruvboxTheme = createTheme('gruvbox');
export const auroraTheme = createTheme('aurora');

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
