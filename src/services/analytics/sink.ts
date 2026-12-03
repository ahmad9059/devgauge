import {
  getAnalytics,
  logEvent,
  logScreenView,
  setAnalyticsCollectionEnabled,
} from '@react-native-firebase/analytics';
import { getApps } from '@react-native-firebase/app';

import { diagnosticsEnabled } from '@/config/diagnostics-runtime';

import type { AnalyticsSink } from './analytics';

/**
 * Firebase Analytics binding. Returns null when the native default app is not
 * configured (for example a build without google-services.json), so the facade
 * simply stays silent instead of throwing.
 */
export function createAnalyticsSink(): AnalyticsSink | null {
  const apps = getApps();
  if (diagnosticsEnabled) console.log('[analytics] firebase apps', apps.length);
  if (apps.length === 0) return null;
  const analytics = getAnalytics();
  return {
    logEvent(name, params) {
      if (diagnosticsEnabled) console.log('[analytics]', name, params ?? {});
      try {
        logEvent(analytics, name, params ?? {});
      } catch (error) {
        if (diagnosticsEnabled)
          console.warn('[analytics] logEvent failed', error);
      }
    },
    logScreen(name) {
      if (diagnosticsEnabled) console.log('[analytics] screen_view', name);
      try {
        logScreenView(analytics, {
          screen_name: name,
          screen_class: name,
        });
      } catch {
        // Analytics must never break navigation.
      }
    },
    setEnabled(enabled) {
      try {
        setAnalyticsCollectionEnabled(analytics, enabled);
      } catch {
        // Preference changes must never fail.
      }
    },
  };
}
