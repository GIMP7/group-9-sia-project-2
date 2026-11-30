import { Switch, Text, View } from 'react-native';
import { fontSize, spacing, useStyles, useTheme } from '../theme';

// Settings row: label on the left, switch on the right (indigo when on).
export default function ToggleRow({ label, value, onValueChange, disabled = false }) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();

  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        accessibilityLabel={label}
        trackColor={{ false: colors.switchTrackOff, true: colors.primary }}
        thumbColor="#FFFFFF"
        activeThumbColor="#FFFFFF" // web
        ios_backgroundColor={colors.switchTrackOff}
      />
    </View>
  );
}

const makeStyles = (c) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    minHeight: 40,
  },
  label: { flex: 1, color: c.text, fontSize: fontSize.body + 1, fontWeight: '500' },
});
