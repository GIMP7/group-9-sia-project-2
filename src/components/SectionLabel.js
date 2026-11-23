import { Pressable, Text, View } from 'react-native';
import { fontSize, spacing, type, useStyles } from '../theme';

// Uppercase section heading ("RECENT UPLOADED") with an optional right side:
// an indigo link (`action` + `onAction`, e.g. "See All") or a grey `hint` ("Tap to view").
export default function SectionLabel({ children, action, onAction, hint, style }) {
  const styles = useStyles(makeStyles);
  return (
    <View style={[styles.row, style]}>
      <Text style={styles.label} accessibilityRole="header">
        {children}
      </Text>
      {!!action && (
        <Pressable onPress={onAction} hitSlop={8} accessibilityRole="link">
          <Text style={styles.action}>{action}</Text>
        </Pressable>
      )}
      {!action && !!hint && <Text style={styles.hint}>{hint}</Text>}
    </View>
  );
}

const makeStyles = (c) => ({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  label: { ...type.section, color: c.text },
  action: { color: c.primaryText, fontSize: fontSize.body - 1, fontWeight: '700' },
  hint: { color: c.textFaint, fontSize: fontSize.small },
});
