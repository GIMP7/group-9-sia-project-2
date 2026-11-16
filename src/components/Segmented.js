import { Pressable, Text, View } from 'react-native';
import { fontSize, radius, useStyles } from '../theme';

// Pill-style switch between a few options. options: [{ value, label }]
export default function Segmented({ options, value, onChange }) {
  const styles = useStyles(makeStyles);

  return (
    <View style={styles.track}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            style={[styles.segment, selected && styles.selected]}
          >
            <Text style={[styles.text, selected && styles.selectedText]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const makeStyles = (c) => ({
  track: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: radius.md,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.border,
  },
  segment: {
    flex: 1,
    height: 38,
    borderRadius: radius.md - 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: { backgroundColor: c.surfaceRaised },
  text: { color: c.textMuted, fontSize: fontSize.small, fontWeight: '500' },
  selectedText: { color: c.text, fontWeight: '600' },
});
