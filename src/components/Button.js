import { Text } from 'react-native';
import PressableScale from './PressableScale';
import { fontSize, radius, spacing, useStyles } from '../theme';

// variant: 'primary' (default), 'secondary', 'danger'
export default function Button({ label, onPress, variant = 'primary', disabled = false }) {
  const styles = useStyles(makeStyles);

  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      style={[styles.base, styles[variant], disabled && styles.disabled]}
    >
      <Text style={[styles.text, styles[`${variant}Text`]]}>{label}</Text>
    </PressableScale>
  );
}

const makeStyles = (c) => ({
  base: {
    height: 48,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  primary: { backgroundColor: c.primary, borderColor: c.primary },
  secondary: { backgroundColor: 'transparent', borderColor: c.border },
  danger: { backgroundColor: 'transparent', borderColor: c.danger },
  disabled: { opacity: 0.4 },
  text: { fontSize: fontSize.body, fontWeight: '600', letterSpacing: 0.2 },
  primaryText: { color: c.onPrimary },
  secondaryText: { color: c.text },
  dangerText: { color: c.danger },
});
