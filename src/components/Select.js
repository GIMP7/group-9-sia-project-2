import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Sheet from './Sheet';
import { fontSize, radius, spacing, type, useStyles, useTheme } from '../theme';

// Dropdown field ("COURSE TAG") that opens a bottom sheet of options.
// options: [{ value, label, description? }]
// `footer` is optional content at the bottom of the sheet (e.g. a "Manage courses" link).
export default function Select({ label, value, options, onChange, placeholder = 'Select…', footer, error }) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value);

  return (
    <View style={styles.wrap}>
      {!!label && <Text style={styles.label}>{label}</Text>}
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${current?.label ?? placeholder}`}
        style={({ pressed }) => [styles.field, !!error && styles.invalid, pressed && styles.pressed]}
      >
        <Text style={[styles.value, !current && styles.placeholder]} numberOfLines={1}>
          {current?.label ?? placeholder}
        </Text>
        <Feather name="chevron-down" size={18} color={colors.textMuted} />
      </Pressable>
      {!!error && <Text style={styles.error}>{error}</Text>}

      <Sheet
        visible={open}
        title={label}
        onClose={() => setOpen(false)}
        footer={footer}
        items={options.map((option) => ({
          key: option.value,
          label: option.label,
          description: option.description,
          selected: option.value === value,
          onPress: () => onChange(option.value),
        }))}
      />
    </View>
  );
}

const makeStyles = (c) => ({
  wrap: { gap: spacing.sm },
  label: { ...type.label, color: c.textMuted },
  field: {
    height: 48,
    paddingHorizontal: 14,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surfaceMuted,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  invalid: { borderColor: c.danger },
  pressed: { opacity: 0.7 },
  value: { flex: 1, color: c.text, fontSize: fontSize.body + 1, fontWeight: '700' },
  placeholder: { color: c.textFaint, fontWeight: '500' },
  error: { color: c.danger, fontSize: fontSize.small },
});
