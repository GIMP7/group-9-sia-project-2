import { Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';

import IconButton from './IconButton';
import { hasUnread, useSettings } from '../storage/settingsStore';
import { APP_NAME, APP_TAGLINE, radius, spacing, type, useStyles } from '../theme';

// Fixed top bar on every tab: shield logo + "AcadVault" + tagline, and the
// notification bell (red dot when there is unseen LMS activity). The bell opens
// Account, where the activity feed lives.
export default function AppHeader() {
  const styles = useStyles(makeStyles);
  const navigation = useNavigation();
  const settings = useSettings();
  const unread = settings.ready && hasUnread(settings);

  return (
    <View style={styles.bar}>
      <LinearGradient colors={['#4F46E5', '#6D5BF0']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.logo}>
        <Feather name="shield" size={22} color="#FFFFFF" />
      </LinearGradient>
      <View style={styles.titles}>
        <Text style={styles.title} accessibilityRole="header">
          {APP_NAME}
        </Text>
        <Text style={styles.tagline} numberOfLines={1}>
          {APP_TAGLINE}
        </Text>
      </View>
      <IconButton
        name="bell"
        dot={unread}
        label={unread ? 'Notifications, new activity' : 'Notifications'}
        onPress={() => navigation.navigate('Account', { focus: 'notifications' })}
      />
    </View>
  );
}

const makeStyles = (c) => ({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md - 4,
    paddingHorizontal: spacing.md + 4,
    paddingBottom: spacing.md - 2,
    backgroundColor: c.surface,
    borderBottomWidth: 1,
    borderBottomColor: c.divider,
  },
  logo: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titles: { flex: 1 },
  title: { ...type.appTitle, color: c.text },
  tagline: { color: c.primaryText, fontSize: 12.5, fontWeight: '500', marginTop: 1 },
});
