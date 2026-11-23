import { View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import PressableScale from './PressableScale';
import { radius, useStyles, useTheme } from '../theme';

// Rounded-square icon button. `name` is a Feather icon name.
// `dot` shows a red unread marker in the top-right corner (notification bell).
// `variant="plain"` drops the background (e.g. the eye button in list rows).
export default function IconButton({ name, onPress, label, dot = false, danger = false, variant = 'filled', size = 40 }) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();

  return (
    <PressableScale
      onPress={onPress}
      scaleTo={0.9}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[
        styles.button,
        { width: size, height: size },
        variant === 'plain' && styles.plain,
      ]}
    >
      <Feather
        name={name}
        size={Math.round(size * 0.45)}
        color={danger ? colors.danger : variant === 'plain' ? colors.textFaint : colors.text}
      />
      {dot && <View style={styles.dot} />}
    </PressableScale>
  );
}

const makeStyles = (c) => ({
  button: {
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: c.surfaceSunken,
    borderWidth: 1,
    borderColor: c.border,
  },
  plain: { backgroundColor: 'transparent', borderWidth: 0 },
  dot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: c.danger,
    borderWidth: 1.5,
    borderColor: c.surfaceSunken,
  },
});
