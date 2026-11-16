import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FadeIn from './FadeIn';
import { fontSize, spacing, useStyles } from '../theme';

// Page wrapper used by every tab: safe-area padding, title block, consistent spacing.
export default function Screen({ title, subtitle, children, scrollProps }) {
  const insets = useSafeAreaInsets();
  const styles = useStyles(makeStyles);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.lg }]}
      showsVerticalScrollIndicator={false}
      {...scrollProps}
    >
      <FadeIn>
        <View style={styles.header}>
          <Text style={styles.title}>{title}</Text>
          {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>
      </FadeIn>
      {children}
    </ScrollView>
  );
}

const makeStyles = (c) => ({
  container: { flex: 1, backgroundColor: c.background },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl * 2,
    gap: spacing.md,
  },
  header: { gap: spacing.xs, marginBottom: spacing.sm },
  title: { color: c.text, fontSize: fontSize.title + 6, fontWeight: '700', letterSpacing: -0.6 },
  subtitle: { color: c.textMuted, fontSize: fontSize.body },
});
