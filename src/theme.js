// Central place for colors, spacing and shared styles.
// Change a value here and every screen that uses it updates.

export const APP_NAME = 'SIA Project 2'; // placeholder, real name is on hold

export const colors = {
  background: '#FFFFFF',
  surface: '#F5F6F8',
  accent: '#3B6FD4',
  text: '#1C1C1E',
  textMuted: '#6B7280',
  border: '#E5E7EB',
  danger: '#D14343',
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };

export const radius = { sm: 6, md: 12 };

export const fontSize = { small: 13, body: 16, title: 22 };

export const card = {
  backgroundColor: colors.surface,
  borderRadius: radius.md,
  padding: spacing.md,
};
