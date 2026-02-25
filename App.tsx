/**
 * MyBookReader - App 入口
 * 包含流暢的過場動畫
 */

import React, { useEffect } from 'react';
import { StatusBar, View, Text, StyleSheet, Animated } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator, NativeStackNavigationOptions } from '@react-navigation/native-stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider, useTheme } from './src/hooks/useTheme';
import { LibraryScreen } from './src/screens/LibraryScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { useSettingsStore, useBookStore } from './src/stores';

// 簡化 ReaderScreen
const ReaderScreenPlaceholder: React.FC<{ route: any; navigation: any }> = ({ route, navigation }) => {
  const { colors } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>閱讀器</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Book ID: {route?.params?.bookId}</Text>
    </View>
  );
};

const Stack = createNativeStackNavigator();

// 自定義過場動畫配置
const screenOptions: NativeStackNavigationOptions = {
  headerShown: false,
  animation: 'slide_from_right',
  animationDuration: 300,
  gestureEnabled: true,
  gestureDirection: 'horizontal',
};

const fadeOptions: NativeStackNavigationOptions = {
  headerShown: false,
  animation: 'fade',
  animationDuration: 250,
  gestureEnabled: false,
};

const slideUpOptions: NativeStackNavigationOptions = {
  headerShown: false,
  animation: 'slide_from_bottom',
  animationDuration: 350,
  gestureEnabled: true,
  gestureDirection: 'vertical',
};

const AppContent: React.FC = () => {
  const { isDark, colors } = useTheme();
  const loadSettings = useSettingsStore((state) => state.loadSettings);
  const loadBooks = useBookStore((state) => state.loadBooks);

  useEffect(() => {
    loadSettings();
    loadBooks();
  }, [loadSettings, loadBooks]);

  // 自定義導航主題
  const customLightTheme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      primary: colors.accent,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
    },
  };

  const customDarkTheme = {
    ...DarkTheme,
    colors: {
      ...DarkTheme.colors,
      primary: colors.accent,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
    },
  };

  return (
    <>
      <StatusBar 
        barStyle={isDark ? 'light-content' : 'dark-content'} 
        translucent 
        backgroundColor="transparent" 
      />
      <NavigationContainer theme={isDark ? customDarkTheme : customLightTheme}>
        <Stack.Navigator screenOptions={screenOptions}>
          <Stack.Screen 
            name="Library" 
            component={LibraryScreen}
            options={{ animation: 'none' }} // 首頁不需要動畫
          />
          <Stack.Screen 
            name="book" 
            component={ReaderScreenPlaceholder}
            options={fadeOptions}
          />
          <Stack.Screen 
            name="settings" 
            component={SettingsScreen}
            options={slideUpOptions}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 14,
    marginTop: 8,
  },
});

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <AppContent />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
