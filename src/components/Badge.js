import { Text, View } from 'react-native';
import { radius, type, useStyles, useTheme } from '../theme';

// Small colored format pill: PPT, PDF, Texts, ...
// Pass a category (from data/categories) for its pastel colors, or tone="success" / "neutral".
export default function Badge({ label, category, tone = 'neutral', size = 'md', style }) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();

  const palette = category
    ? colors.category[category.key]
    : tone === 'success'
      ? { bg: colors.successSoft, border: colors.successBorder, fg: colors.success }
      : { bg: colors.surfaceSunken, border: colors.border, fg: colors.textMuted };

  return (
    <View
      style={[
        styles.badge,
        size === 'sm' && styles.small,
        size === 'lg' && styles.large,
        { backgroundColor: palette.bg, borderColor: palette.border },
        style,
      ]}
    >
      <Text style={[styles.text, size === 'lg' && styles.largeText, { color: palette.fg }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const makeStyles = () => ({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radius.xs,
    borderWidth: 1,
  },
  small: { paddingHorizontal: 5, paddingVertical: 1 },
  large: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill },
  text: { ...type.pill },
  largeText: { fontSize: 11, fontWeight: '700' },
});
