import { View } from 'react-native';
import PressableScale from './PressableScale';
import { radius, shadow, spacing, useStyles } from '../theme';

// White surface with a subtle border. Pass onPress to make the whole card tappable.
export default function Card({ children, style, onPress, onLongPress, accessibilityLabel, onLayout }) {
  const styles = useStyles(makeStyles);

  if (onPress || onLongPress) {
    return (
      <PressableScale
        onPress={onPress}
        onLongPress={onLongPress}
        scaleTo={0.985}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onLayout={onLayout}
        style={[styles.card, style]}
      >
        {children}
      </PressableScale>
    );
  }
  return (
    <View style={[styles.card, style]} onLayout={onLayout}>
      {children}
    </View>
  );
}

const makeStyles = (c) => ({
  card: {
    backgroundColor: c.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: c.border,
    padding: spacing.md,
    ...shadow.card,
  },
});
