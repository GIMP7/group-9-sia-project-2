// AcadVault design tokens (light and dark).
// Screens read colors with useTheme() and build styles with useStyles(makeStyles),
// so changing a value here updates every screen.

import { createContext, useContext, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { useSettings } from './storage/settingsStore';

export const APP_NAME = 'AcadVault';
export const APP_TAGLINE = 'Vault for your Learning Materials';

// ---- colors -----------------------------------------------------------------

const light = {
  background: '#F8F9FC', // soft off-white page
  surface: '#FFFFFF', // cards
  surfaceMuted: '#F8FAFC', // info tiles, inputs, activity rows
  surfaceSunken: '#F1F5F9', // header bell button, inactive chips
  border: '#E5E7EB',
  borderStrong: '#CBD5E1',
  divider: '#EEF0F4',

  text: '#0F172A',
  textMuted: '#64748B',
  textFaint: '#94A3B8',

  primary: '#4F46E5', // royal indigo brand accent
  primaryPressed: '#4338CA',
  primarySoft: '#EEF2FF', // active tab pill, subtle highlights
  primaryText: '#4F46E5', // indigo subtitles and links
  onPrimary: '#FFFFFF',

  // hero gradient (deep indigo -> violet)
  heroGradient: ['#1E1B6B', '#3730A3', '#5B3FD6'],
  onHero: '#FFFFFF',
  onHeroMuted: 'rgba(255,255,255,0.72)',
  onHeroFaint: 'rgba(255,255,255,0.18)',

  success: '#059669',
  successSoft: '#ECFDF5',
  successBorder: '#A7F3D0',
  danger: '#EF4444',
  dangerSoft: '#FEF2F2',

  switchTrackOff: '#CBD5E1',
  shadow: '#0F172A',

  // category palette (PDF=red, PPT=orange, Texts=blue, Pictures=green, Videos=purple)
  category: {
    pdf: { fg: '#E11D48', bg: '#FFF1F2', border: '#FECDD3', header: '#FFF1F2' },
    ppt: { fg: '#EA580C', bg: '#FFF7ED', border: '#FED7AA', header: '#FFF7ED' },
    text: { fg: '#0284C7', bg: '#F0F9FF', border: '#BAE6FD', header: '#EFF8FF' },
    image: { fg: '#059669', bg: '#ECFDF5', border: '#A7F3D0', header: '#ECFDF5' },
    video: { fg: '#9333EA', bg: '#FAF5FF', border: '#E9D5FF', header: '#F7F0FF' },
  },
};

const dark = {
  background: '#0B0F1A',
  surface: '#131A2A',
  surfaceMuted: '#1A2233',
  surfaceSunken: '#1E2738',
  border: '#263044',
  borderStrong: '#3A4660',
  divider: '#1E2636',

  text: '#F1F5F9',
  textMuted: '#94A3B8',
  textFaint: '#64748B',

  primary: '#6366F1',
  primaryPressed: '#4F46E5',
  primarySoft: 'rgba(99,102,241,0.20)',
  primaryText: '#A5B4FC',
  onPrimary: '#FFFFFF',

  heroGradient: ['#1E1B6B', '#3730A3', '#5B3FD6'],
  onHero: '#FFFFFF',
  onHeroMuted: 'rgba(255,255,255,0.72)',
  onHeroFaint: 'rgba(255,255,255,0.18)',

  success: '#34D399',
  successSoft: 'rgba(16,185,129,0.14)',
  successBorder: 'rgba(52,211,153,0.35)',
  danger: '#F87171',
  dangerSoft: 'rgba(248,113,113,0.14)',

  switchTrackOff: '#3A4660',
  shadow: '#000000',

  category: {
    pdf: { fg: '#FB7185', bg: 'rgba(244,63,94,0.14)', border: 'rgba(251,113,133,0.32)', header: 'rgba(244,63,94,0.12)' },
    ppt: { fg: '#FB923C', bg: 'rgba(249,115,22,0.14)', border: 'rgba(251,146,60,0.32)', header: 'rgba(249,115,22,0.12)' },
    text: { fg: '#38BDF8', bg: 'rgba(14,165,233,0.14)', border: 'rgba(56,189,248,0.32)', header: 'rgba(14,165,233,0.12)' },
    image: { fg: '#34D399', bg: 'rgba(16,185,129,0.14)', border: 'rgba(52,211,153,0.32)', header: 'rgba(16,185,129,0.12)' },
    video: { fg: '#C084FC', bg: 'rgba(168,85,247,0.14)', border: 'rgba(192,132,252,0.32)', header: 'rgba(168,85,247,0.12)' },
  },
};

export const palettes = { light, dark };

// ---- spacing, radii, type ------------------------------------------------------

export const spacing = { xxs: 2, xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
export const radius = { xs: 6, sm: 10, md: 14, lg: 18, xl: 22, pill: 999 };

export const fontSize = {
  micro: 10,
  caption: 11,
  small: 12,
  body: 14,
  large: 16,
  title: 20,
  heading: 24,
  display: 26,
};

export const fontWeight = { regular: '400', medium: '500', semibold: '600', bold: '700', heavy: '800' };

// Ready-made text styles used across screens.
export const type = {
  appTitle: { fontSize: fontSize.title, fontWeight: fontWeight.heavy, letterSpacing: -0.4 },
  pageTitle: { fontSize: fontSize.heading, fontWeight: fontWeight.heavy, letterSpacing: -0.6 },
  heroTitle: { fontSize: 22, fontWeight: fontWeight.heavy, letterSpacing: -0.4 },
  eyebrow: { fontSize: fontSize.caption, fontWeight: fontWeight.bold, letterSpacing: 1.1, textTransform: 'uppercase' },
  section: { fontSize: fontSize.small, fontWeight: fontWeight.heavy, letterSpacing: 0.9, textTransform: 'uppercase' },
  label: { fontSize: fontSize.caption, fontWeight: fontWeight.bold, letterSpacing: 0.8, textTransform: 'uppercase' },
  body: { fontSize: fontSize.body, fontWeight: fontWeight.medium },
  bodyStrong: { fontSize: fontSize.body, fontWeight: fontWeight.bold },
  meta: { fontSize: fontSize.small, fontWeight: fontWeight.regular },
  pill: { fontSize: fontSize.micro, fontWeight: fontWeight.bold, letterSpacing: 0.3 },
};

export const shadow = {
  card: {
    shadowColor: light.shadow,
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  hero: {
    shadowColor: '#312E81',
    shadowOpacity: 0.28,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
};

// ---- provider / hooks ----------------------------------------------------------
// The appearance (light / dark) is saved with the other settings and switched with
// the "Dark mode" toggle on the Account tab.

const ThemeContext = createContext({ colors: light, isDark: false });

export function ThemeProvider({ children }) {
  const { appearance } = useSettings();
  const isDark = appearance === 'dark';
  const value = useMemo(() => ({ colors: isDark ? dark : light, isDark }), [isDark]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}

// Usage: const styles = useStyles(makeStyles);  (makeStyles = (colors) => ({ ... }), defined at module level)
export function useStyles(factory) {
  const { colors: c } = useTheme();
  return useMemo(() => StyleSheet.create(factory(c)), [factory, c]);
}
