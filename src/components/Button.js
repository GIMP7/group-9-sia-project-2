import { ActivityIndicator, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import PressableScale from './PressableScale';
import { fontSize, radius, spacing, useStyles, useTheme } from '../theme';

// variant: 'primary' (indigo), 'secondary' (outlined), 'danger' (outlined red),
//          'light' (white pill, for use on the hero gradient)
// size: 'md' (full-height CTA) or 'sm' (compact pill)
// icon: optional Feather icon name shown before the label
// style: layout for the button's slot (e.g. { flex: 1 } inside a row)
export default function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  disabled = false,
  loading = false,
  style,
}) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const textColor = {
    primary: colors.onPrimary,
    secondary: colors.text,
    danger: colors.danger,
    light: '#1E1B4B',
  }[variant];

  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      containerStyle={style}
      style={[styles.base, styles[size], styles[variant], (disabled || loading) && styles.disabled]}
    >
      <View style={styles.row}>
        {loading ? (
          <ActivityIndicator size="small" color={textColor} />
        ) : (
          !!icon && <Feather name={icon} size={size === 'sm' ? 15 : 18} color={textColor} />
        )}
        <Text style={[styles.text, size === 'sm' && styles.smallText, { color: textColor }]}>{label}</Text>
      </View>
    </PressableScale>
  );
}

const makeStyles = (c) => ({
  base: { alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  md: { height: 52, paddingHorizontal: spacing.md, borderRadius: radius.md },
  sm: { height: 34, paddingHorizontal: 14, borderRadius: radius.pill },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  primary: {
    backgroundColor: c.primary,
    borderColor: c.primary,
    shadowColor: c.primary,
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  secondary: { backgroundColor: c.surface, borderColor: c.border },
  danger: { backgroundColor: 'transparent', borderColor: c.danger },
  light: { backgroundColor: '#FFFFFF', borderColor: '#FFFFFF' },
  disabled: { opacity: 0.45 },
  text: { fontSize: fontSize.large - 1, fontWeight: '700', letterSpacing: 0.1 },
  smallText: { fontSize: fontSize.body - 1 },
});
