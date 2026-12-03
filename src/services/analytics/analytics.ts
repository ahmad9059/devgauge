/**
 * Small analytics facade. Call sites never import a vendor SDK; the Firebase
 * sink is attached at startup and can be disabled from Settings. Events carry
 * product metadata only (provider id, outcome, screen) — never account
 * identifiers, usage amounts, page text or credentials.
 */
export type AnalyticsParams = Record<string, string | number | boolean>;

export type AnalyticsSink = {
  logEvent(name: string, params?: AnalyticsParams): void;
  logScreen?(name: string): void;
  /** Applied to the vendor SDK so opt-out also stops automatic events. */
  setEnabled?(enabled: boolean): void;
};

let sink: AnalyticsSink | null = null;
let enabled = true;

export function setAnalyticsSink(next: AnalyticsSink | null): void {
  sink = next;
}

export function setAnalyticsEnabled(next: boolean): void {
  enabled = next;
  try {
    sink?.setEnabled?.(next);
  } catch {
    // Preference changes must never fail because a vendor SDK is unavailable.
  }
}

export function isAnalyticsEnabled(): boolean {
  return enabled;
}

const MAX_EVENT_NAME = 40;
const MAX_PARAM_NAME = 40;
const MAX_STRING_VALUE = 100;
const MAX_PARAMS = 25;

/** Firebase requires lowercase alphanumeric/underscore names starting with a letter. */
export function normalizeEventName(name: string): string {
  const normalized = name
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '_')
    .replace(/^[^a-z]+/, '')
    .slice(0, MAX_EVENT_NAME);
  return normalized || 'event';
}

function normalizeParamName(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, '_')
      .replace(/^[^a-z]+/, '') || 'param'
  ).slice(0, MAX_PARAM_NAME);
}

export function sanitizeParams(
  params: AnalyticsParams | undefined,
): AnalyticsParams {
  const clean: AnalyticsParams = {};
  if (!params) return clean;
  for (const [rawKey, rawValue] of Object.entries(params)) {
    if (Object.keys(clean).length >= MAX_PARAMS) break;
    if (
      typeof rawValue !== 'string' &&
      typeof rawValue !== 'number' &&
      typeof rawValue !== 'boolean'
    )
      continue;
    if (typeof rawValue === 'number' && !Number.isFinite(rawValue)) continue;
    clean[normalizeParamName(rawKey)] =
      typeof rawValue === 'string'
        ? rawValue.slice(0, MAX_STRING_VALUE)
        : rawValue;
  }
  return clean;
}

export function track(name: string, params?: AnalyticsParams): void {
  if (!enabled || sink === null) return;
  try {
    sink.logEvent(normalizeEventName(name), sanitizeParams(params));
  } catch {
    // Analytics must never break the app.
  }
}

export function trackScreen(pathname: string): void {
  if (!enabled || sink === null) return;
  const screen = pathname.replace(/^\/+/, '').slice(0, 100) || 'root';
  try {
    if (sink.logScreen) sink.logScreen(screen);
    else sink.logEvent('screen_view', { screen_name: screen });
  } catch {
    // Analytics must never break navigation.
  }
}
