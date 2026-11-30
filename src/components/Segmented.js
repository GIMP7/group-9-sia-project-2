import { Pressable, ScrollView, Text } from 'react-native';
import { fontSize, radius, spacing, useStyles } from '../theme';

// Horizontally scrolling filter pills ("All (8)", "PDF", "PPT", ...).
// options: [{ value, label }]. The active pill is filled indigo.
export default function Segmented({ options, value, onChange, style }) {
  const styles = useStyles(makeStyles);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.track}
      style={style}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            style={[styles.pill, selected && styles.selected]}
          >
            <Text style={[styles.text, selected && styles.selectedText]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const makeStyles = (c) => ({
  track: { gap: spacing.sm, paddingRight: spacing.xs },
  pill: {
    height: 32,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.border,
  },
  selected: { backgroundColor: c.primary, borderColor: c.primary },
  text: { color: c.textMuted, fontSize: fontSize.small + 1, fontWeight: '600' },
  selectedText: { color: c.onPrimary, fontWeight: '700' },
});
