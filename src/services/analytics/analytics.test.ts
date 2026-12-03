import { beforeEach, describe, expect, it } from 'vitest';

import {
  normalizeEventName,
  sanitizeParams,
  setAnalyticsEnabled,
  setAnalyticsSink,
  track,
  trackScreen,
  type AnalyticsSink,
} from './analytics';

describe('analytics facade', () => {
  let events: { name: string; params?: Record<string, unknown> }[];
  let screens: string[];
  let sink: AnalyticsSink;

  beforeEach(() => {
    events = [];
    screens = [];
    sink = {
      logEvent: (name, params) => events.push({ name, params }),
      logScreen: (name) => screens.push(name),
    };
    setAnalyticsSink(sink);
    setAnalyticsEnabled(true);
  });

  it('keeps vendor-valid event and parameter names', () => {
    expect(normalizeEventName('Provider Connected!')).toBe(
      'provider_connected_',
    );
    expect(normalizeEventName('9 starts with a digit')).toBe(
      'starts_with_a_digit',
    );
    expect(
      sanitizeParams({ 'Threshold %': 80, long: 'x'.repeat(200) }),
    ).toEqual({
      threshold__: 80,
      long: 'x'.repeat(100),
    });
  });

  it('drops non-scalar and non-finite values', () => {
    expect(
      sanitizeParams({
        ok: true,
        count: 2,
        bad: Number.NaN,
        object: { nested: true } as never,
      }),
    ).toEqual({ ok: true, count: 2 });
  });

  it('does nothing when disabled and forwards screen views otherwise', () => {
    track('app_open');
    trackScreen('/usage');
    expect(events).toEqual([{ name: 'app_open', params: {} }]);
    expect(screens).toEqual(['usage']);

    setAnalyticsEnabled(false);
    track('app_open');
    trackScreen('/settings');
    expect(events).toHaveLength(1);
    expect(screens).toEqual(['usage']);
  });

  it('never lets a broken sink throw into the app', () => {
    const failing: AnalyticsSink = {
      logEvent: () => {
        throw new Error('vendor unavailable');
      },
      logScreen: () => {
        throw new Error('vendor unavailable');
      },
    };
    setAnalyticsSink(failing);
    expect(() => track('app_open')).not.toThrow();
    expect(() => trackScreen('/usage')).not.toThrow();
  });

  it('stays silent without a sink', () => {
    setAnalyticsSink(null);
    expect(() => track('app_open')).not.toThrow();
    expect(() => trackScreen('/usage')).not.toThrow();
  });
});
