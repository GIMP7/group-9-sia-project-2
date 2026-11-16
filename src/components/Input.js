import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { fontSize, radius, spacing, useStyles, useTheme } from '../theme';

// Labelled text field with an optional error message and a subtle focus border.
export default function Input({ label, error, ...inputProps }) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...inputProps}
        style={[styles.input, focused && styles.focused, !!error && styles.invalid]}
        placeholderTextColor={colors.textFaint}
        selectionColor={colors.text}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const makeStyles = (c) => ({
  wrap: { gap: spacing.sm },
  label: { color: c.textMuted, fontSize: fontSize.small, fontWeight: '500' },
  input: {
    height: 48,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surface,
    color: c.text,
    fontSize: fontSize.body,
  },
  focused: { borderColor: c.textMuted },
  invalid: { borderColor: c.danger },
  error: { color: c.danger, fontSize: fontSize.small },
});
