import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View } from 'react-native';

import { useAuthStore } from '../features/auth/store/useAuthStore';
import { useAppStore } from '../store/useAppStore';
import { RootStackParamList } from './types';

import LoginScreen from '../features/auth/screens/LoginScreen';
import SettingsScreen from '../features/settings/screens/SettingsScreen';
import WebViewScreen from '../features/webview/screens/WebViewScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  const { isAuthenticated, isLoading, loadSession } = useAuthStore();
  const { loadConfiguredUrl, isUrlLoaded } = useAppStore();

  useEffect(() => {
    // Load persisted configurations and sessions on startup
    const initApp = async () => {
      await Promise.all([loadSession(), loadConfiguredUrl()]);
    };
    initApp();
  }, [loadSession, loadConfiguredUrl]);

  // Show a loading screen while restoring persistence
  if (isLoading || !isUrlLoaded) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-900">
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: '#0f172a', // slate-900
          },
          headerTintColor: '#f8fafc', // slate-50
          headerTitleStyle: {
            fontWeight: 'bold',
          },
          contentStyle: {
            backgroundColor: '#0f172a',
          },
        }}
      >
        {!isAuthenticated ? (
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ headerShown: false }}
          />
        ) : (
          <>
            <Stack.Screen
              name="Settings"
              component={SettingsScreen}
              options={{ title: 'App Settings' }}
            />
            <Stack.Screen
              name="WebView"
              component={WebViewScreen}
              options={{ title: 'Browser Container' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
