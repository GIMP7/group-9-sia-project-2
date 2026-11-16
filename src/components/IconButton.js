import { Ionicons } from '@expo/vector-icons';
import PressableScale from './PressableScale';
import { radius, useStyles, useTheme } from '../theme';

// Small round icon button. `name` is an Ionicons name.
export default function IconButton({ name, onPress, danger = false, label }) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();

  return (
    <PressableScale
      onPress={onPress}
      scaleTo={0.9}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={styles.button}
    >
      <Ionicons name={name} size={19} color={danger ? colors.danger : colors.textMuted} />
    </PressableScale>
  );
}

const makeStyles = (c) => ({
  button: {
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: c.surfaceRaised,
  },
});
