// Design tokens and theme switching (dark / light / system).
// Screens read colors with useTheme() and build styles with useStyles(makeStyles),
// so changing a value here updates every screen in both themes.

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { StyleSheet, useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const APP_NAME = 'SIA Project 2'; // placeholder, real name is on hold

const dark = {
  background: '#0A0A0A',
  surface: '#141414',
  surfaceRaised: '#1D1D1D',
  border: 'rgba(255,255,255,0.09)',
  text: '#F5F5F5',
  textMuted: '#9A9A9A',
  textFaint: '#6B6B6B',
  primary: '#FFFFFF',
  onPrimary: '#0A0A0A',
  danger: '#FF6B6B',
};

const light = {
  background: '#FFFFFF',
  surface: '#F7F7F7',
  surfaceRaised: '#EEEEEE',
  border: 'rgba(0,0,0,0.08)',
  text: '#0A0A0A',
  textMuted: '#6F6F6F',
  textFaint: '#A0A0A0',
  primary: '#0A0A0A',
  onPrimary: '#FFFFFF',
  danger: '#D63A3A',
};

export const palettes = { dark, light };

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
export const radius = { sm: 8, md: 14, lg: 20, pill: 999 };
export const fontSize = { caption: 12, small: 13, body: 15, large: 17, title: 22, display: 44 };

const STORAGE_KEY = 'theme-mode'; // 'dark' | 'light' | 'system'
const DEFAULT_MODE = 'dark';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const system = useColorScheme();
  const [mode, setModeState] = useState(DEFAULT_MODE);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (saved === 'dark' || saved === 'light' || saved === 'system') setModeState(saved);
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const setMode = useCallback((next) => {
    setModeState(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
  }, []);

  const scheme = mode === 'system' ? (system === 'light' ? 'light' : 'dark') : mode;

  const value = useMemo(
    () => ({ mode, setMode, scheme, isDark: scheme === 'dark', colors: palettes[scheme] }),
    [mode, setMode, scheme]
  );

  if (!ready) return null; // wait for the saved choice so the screen never flashes the wrong theme

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useTheme must be used inside <ThemeProvider>');
  return value;
}

// Usage: const styles = useStyles(makeStyles);  (makeStyles = (colors) => ({ ... }), defined at module level)
export function useStyles(factory) {
  const { colors } = useTheme();
  return useMemo(() => StyleSheet.create(factory(colors)), [factory, colors]);
}
