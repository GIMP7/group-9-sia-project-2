import { Text, View } from 'react-native';
import { fontSize, radius, useStyles } from '../theme';

// Small label for the kind of entry: PPT, PDF, FORM, ...
export default function Badge({ label }) {
  const styles = useStyles(makeStyles);
  return (
    <View style={styles.badge}>
      <Text style={styles.text} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const makeStyles = (c) => ({
  badge: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: c.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { color: c.textMuted, fontSize: fontSize.caption - 1, fontWeight: '700', letterSpacing: 0.6 },
});
