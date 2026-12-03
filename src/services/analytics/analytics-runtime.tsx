import { usePathname } from 'expo-router';
import { useEffect, useRef } from 'react';

import { getAppDatabase } from '@/services/app-database-store';
import {
  DEFAULT_APP_SETTINGS,
  loadAppSettings,
} from '@/features/settings/settings-service';

import {
  setAnalyticsEnabled,
  setAnalyticsSink,
  track,
  trackScreen,
} from './analytics';
import { createAnalyticsSink } from './sink';

/**
 * Loads the persisted analytics preference before sending anything, then records
 * app opens and route changes. The sink is injected here so no screen needs to
 * know which vendor is active.
 */
export function AnalyticsRuntime() {
  const pathname = usePathname();
  const ready = useRef(false);

  useEffect(() => {
    let active = true;
    getAppDatabase()
      .then(loadAppSettings)
      .catch(() => DEFAULT_APP_SETTINGS)
      .then((settings) => {
        if (!active) return;
        setAnalyticsSink(createAnalyticsSink());
        setAnalyticsEnabled(settings.analyticsEnabled);
        ready.current = true;
        // `app_open` is a reserved Firebase event; use a custom launch event so
        // it is not dropped or duplicated.
        track('app_launch');
        if (pathname) trackScreen(pathname);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
    // The initial screen is tracked once settings finish loading.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!ready.current || !pathname) return;
    trackScreen(pathname);
  }, [pathname]);

  return null;
}
