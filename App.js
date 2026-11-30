import { useMemo } from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Feather } from '@expo/vector-icons';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavigationContainer, DarkTheme, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import HomeScreen from './src/screens/HomeScreen';
import UploadScreen from './src/screens/UploadScreen';
import FilesScreen from './src/screens/FilesScreen';
import AccountScreen from './src/screens/AccountScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import { DialogHost } from './src/components/Dialog';
import { useSettings } from './src/storage/settingsStore';
import { ThemeProvider, radius, useStyles, useTheme } from './src/theme';

const Tab = createBottomTabNavigator();

const ICONS = { Home: 'home', Upload: 'upload', Files: 'folder', Account: 'user' };

// Icon inside a light-indigo pill when the tab is active.
function TabIcon({ name, focused, color }) {
  const styles = useStyles(makeStyles);
  return (
    <View style={[styles.pill, focused && styles.pillActive]}>
      <Feather name={name} size={20} color={color} />
    </View>
  );
}

function Tabs() {
  const styles = useStyles(makeStyles);
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const bottom = Math.max(insets.bottom, 10);

  const navTheme = useMemo(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: colors.primary,
        background: colors.background,
        card: colors.surface,
        text: colors.text,
        border: colors.border,
      },
    };
  }, [colors, isDark]);

  return (
    <NavigationContainer theme={navTheme}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          sceneStyle: { backgroundColor: colors.background },
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textFaint,
          // taller than the default 49pt so the icon pill and label both fit
          tabBarStyle: [styles.tabBar, { height: 66 + bottom, paddingBottom: bottom }],
          tabBarItemStyle: styles.tabItem,
          tabBarLabelStyle: styles.tabLabel,
          tabBarIcon: ({ focused, color }) => <TabIcon name={ICONS[route.name]} focused={focused} color={color} />,
        })}
      >
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="Upload" component={UploadScreen} />
        <Tab.Screen name="Files" component={FilesScreen} />
        <Tab.Screen name="Account" component={AccountScreen} />
      </Tab.Navigator>
      <StatusBar style={isDark ? 'light' : 'dark'} />
    </NavigationContainer>
  );
}

// Welcome screen until the student signs in (Google or guest), then the tabs.
function Root() {
  const { ready, account } = useSettings();
  if (!ready) return null; // wait for saved settings so the wrong screen/theme never flashes
  return (
    <>
      {account ? <Tabs /> : <WelcomeScreen />}
      <DialogHost />
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <Root />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const makeStyles = (c) => ({
  tabBar: {
    backgroundColor: c.surface,
    borderTopColor: c.divider,
    borderTopWidth: 1,
    elevation: 0,
    paddingTop: 8,
  },
  tabItem: { paddingVertical: 2 },
  tabLabel: { fontSize: 12, fontWeight: '700', marginTop: 4 },
  pill: {
    width: 56,
    height: 32,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillActive: { backgroundColor: c.primarySoft },
});
