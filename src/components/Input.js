import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { fontSize, radius, spacing, type, useStyles, useTheme } from '../theme';

// Labelled text field ("FILE TITLE") with an optional error message and an indigo focus border.
// `compact` is the smaller style used inside Account info tiles.
export default function Input({ label, error, compact = false, ...inputProps }) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.wrap}>
      {!!label && <Text style={[styles.label, compact && styles.compactLabel]}>{label}</Text>}
      <TextInput
        {...inputProps}
        style={[
          styles.input,
          compact && styles.compact,
          focused && styles.focused,
          !!error && styles.invalid,
        ]}
        placeholderTextColor={colors.textFaint}
        selectionColor={colors.primary}
        onFocus={(e) => {
          setFocused(true);
          inputProps.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          inputProps.onBlur?.(e);
        }}
      />
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const makeStyles = (c) => ({
  wrap: { gap: spacing.sm },
  label: { ...type.label, color: c.textMuted },
  compactLabel: { textTransform: 'none', letterSpacing: 0, fontWeight: '500', color: c.textFaint },
  input: {
    height: 48,
    paddingHorizontal: 14,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surfaceMuted,
    color: c.text,
    fontSize: fontSize.body + 1,
    fontWeight: '500',
  },
  compact: { height: 40, fontSize: fontSize.body, fontWeight: '700', paddingHorizontal: 10, borderRadius: radius.sm },
  focused: { borderColor: c.primary, backgroundColor: c.surface },
  invalid: { borderColor: c.danger },
  error: { color: c.danger, fontSize: fontSize.small },
});
