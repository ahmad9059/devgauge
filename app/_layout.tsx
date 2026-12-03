import { Stack, type ErrorBoundaryProps } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AppErrorBoundary } from '@/components/app-error-boundary';
import { marketingEnabled } from '@/config/marketing';
import { ThemeProvider, useTheme } from '@/design/theme-provider';
import { AppProvidersProvider } from '@/features/dashboard/app-providers';
import { SyncProvider } from '@/features/dashboard/sync-provider';
import { SettingsSync } from '@/features/settings/settings-sync';
import { AnalyticsRuntime } from '@/services/analytics/analytics-runtime';
import { NotificationRuntime } from '@/services/notifications/notification-runtime';

export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return <AppErrorBoundary retry={retry} />;
}

function ThemedApp() {
  const { theme } = useTheme();
  return (
    <>
      <StatusBar style={theme.scheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerBackTitle: 'Back',
          headerStyle: { backgroundColor: theme.colors.background },
          headerTintColor: theme.colors.textPrimary,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ title: 'Welcome' }} />
        <Stack.Screen
          name="provider/[providerId]"
          options={{ title: 'Provider' }}
        />
        <Stack.Screen
          name="connect/[providerId]"
          options={{ title: 'Connect' }}
        />
        <Stack.Screen name="legal/[document]" options={{ title: 'Legal' }} />
        <Stack.Screen name="support" options={{ title: 'Support' }} />
        <Stack.Screen
          name="notifications"
          options={{ title: 'Notifications' }}
        />
        <Stack.Screen name="diagnostics" options={{ title: 'Diagnostics' }} />
        <Stack.Screen
          name="auth/callback/[providerId]"
          options={{ title: 'Authorization' }}
        />
        <Stack.Screen
          name="session/[providerId]"
          options={{ title: 'Sign in' }}
        />
        <Stack.Screen
          name="apikey/[providerId]"
          options={{ title: 'API key' }}
        />
        <Stack.Screen name="sync" options={{ headerShown: false }} />
        <Stack.Screen
          name="antigravity"
          options={{ title: 'Antigravity', headerShown: false }}
        />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider initialPreference={marketingEnabled ? 'dark' : 'system'}>
        <AppProvidersProvider>
          <SyncProvider>
            <ThemedApp />
            {!marketingEnabled ? <SettingsSync /> : null}
            {!marketingEnabled ? <AnalyticsRuntime /> : null}
            {!marketingEnabled ? <NotificationRuntime /> : null}
          </SyncProvider>
        </AppProvidersProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
