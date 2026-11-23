import { forwardRef } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AppHeader from './AppHeader';
import FadeIn from './FadeIn';
import { spacing, type, useStyles } from '../theme';

// Page wrapper used by every tab: fixed AcadVault header, then scrolling content
// with consistent padding. `title`/`subtitle` add a page heading (Upload screen).
const Screen = forwardRef(function Screen({ title, subtitle, children, scrollProps, contentStyle }, ref) {
  const insets = useSafeAreaInsets();
  const styles = useStyles(makeStyles);

  return (
    <View style={styles.container}>
      <View style={[styles.headerWrap, { paddingTop: insets.top + spacing.sm }]}>
        <AppHeader />
      </View>
      <ScrollView
        ref={ref}
        style={styles.scroll}
        contentContainerStyle={[styles.content, contentStyle]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        {...scrollProps}
      >
        {!!title && (
          <FadeIn>
            <View style={styles.heading}>
              <Text style={styles.title} accessibilityRole="header">
                {title}
              </Text>
              {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
            </View>
          </FadeIn>
        )}
        {children}
      </ScrollView>
    </View>
  );
});

export default Screen;

const makeStyles = (c) => ({
  container: { flex: 1, backgroundColor: c.background },
  headerWrap: { backgroundColor: c.surface },
  scroll: { flex: 1 },
  content: {
    paddingHorizontal: spacing.md + 4,
    paddingTop: spacing.md + 4,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  heading: { gap: 2 },
  title: { ...type.pageTitle, color: c.text },
  subtitle: { color: c.textMuted, fontSize: 15 },
});
