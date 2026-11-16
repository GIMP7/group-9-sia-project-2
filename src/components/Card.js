import { View } from 'react-native';
import PressableScale from './PressableScale';
import { radius, spacing, useStyles } from '../theme';

// Surface with a thin border. Pass onPress to make the whole card tappable.
export default function Card({ children, style, onPress }) {
  const styles = useStyles(makeStyles);

  if (onPress) {
    return (
      <PressableScale onPress={onPress} scaleTo={0.985} style={[styles.card, style]}>
        {children}
      </PressableScale>
    );
  }
  return <View style={[styles.card, style]}>{children}</View>;
}

const makeStyles = (c) => ({
  card: {
    backgroundColor: c.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: c.border,
    padding: spacing.md,
  },
});
