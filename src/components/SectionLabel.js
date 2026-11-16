import { Text } from 'react-native';
import { fontSize, useStyles } from '../theme';

// Small uppercase label that sits above a group of content.
export default function SectionLabel({ children }) {
  const styles = useStyles(makeStyles);
  return <Text style={styles.label}>{children}</Text>;
}

const makeStyles = (c) => ({
  label: {
    color: c.textFaint,
    fontSize: fontSize.caption,
    fontWeight: '600',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
});
