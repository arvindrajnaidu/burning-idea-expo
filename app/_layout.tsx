import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';
import '@/global.css';
import { useColorScheme } from '@/hooks/useColorScheme';
import { AssistantProvider } from '@/providers/AssistantProvider';
import { FirebaseProvider, useFirebase } from '@/providers/FirebaseProvider.js';
import { ConfigProvider } from '@/providers/ConfigProvider.js';
import { UserProvider } from '@/providers/UserProvider.js';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { LogBox, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

LogBox.ignoreLogs([
  'Sending `onAnimatedValueUpdate` with no listeners registered.',
]);

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes in milliseconds
      // cacheTime: 24 * 60 * 60 * 1000, // 24 hours in milliseconds
    },
    infiniteQueries: {
      staleTime: 1000 * 60, // 1 minute
      retry: 3,
    },
  },
});

// Create a separate component for the authenticated part
function AuthenticatedLayout(props: any) {
  const { user } = useFirebase();

  if (!user) {
    // Redirect to login or show loading state
    // You could replace this with a redirect to a login screen
    return null;
  }

  return (
    <UserProvider>
      <ConfigProvider initialConfig={props}>
        <AssistantProvider isApp={false}>
          <Stack
            screenOptions={{
              animation: 'none', // Disables animation for all stack transitions
              headerShown: false,
            }}
          >
            <Stack.Screen
              name="(threads-tab)"
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="ticket-create"
              options={{
                headerShown: false,
                presentation: 'modal',
                animation: 'slide_from_bottom',
              }}
            />
            <Stack.Screen
              name="ticket-details"
              options={{
                headerShown: false,
                presentation: 'modal',
                animation: 'slide_from_bottom',
              }}
            />
            <Stack.Screen
              name="app-users"
              options={{
                headerShown: false,
                presentation: 'modal',
                animation: 'slide_from_bottom',
              }}
            />
            <Stack.Screen
              name="app-secrets"
              options={{
                headerShown: false,
                presentation: 'modal',
                animation: 'slide_from_bottom',
              }}
            />
            <Stack.Screen
              name="brainstorm"
              options={{
                headerShown: false,
                presentation: 'modal',
                animation: 'slide_from_bottom',
              }}
            />
            <Stack.Screen
              name="docs"
              options={{
                headerShown: false,
                presentation: 'modal',
                animation: 'slide_from_bottom',
              }}
            />
            <Stack.Screen name="+not-found" />
            {/* <Stack.Screen name="login" options={{ headerShown: false }} /> */}
          </Stack>
          <StatusBar style="auto" />
        </AssistantProvider>
      </ConfigProvider>
    </UserProvider>
  );
}

export default function RootLayout(props: any) {
  const colorScheme = useColorScheme();
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <GestureHandlerRootView>
        <FirebaseProvider>
          <QueryClientProvider client={queryClient}>
            <AuthenticatedLayout {...props} />
          </QueryClientProvider>
        </FirebaseProvider>
      </GestureHandlerRootView>
    </ThemeProvider>
  );
}
