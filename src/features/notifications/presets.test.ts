import { describe, expect, it } from 'vitest';

import { RESET_PRESETS, THRESHOLD_PRESETS } from './presets';

describe('notification presets', () => {
  it('offers a curated threshold ladder between 1 and 100', () => {
    expect(THRESHOLD_PRESETS).toHaveLength(6);
    expect(THRESHOLD_PRESETS.map((preset) => preset.percent)).toEqual([
      50, 70, 80, 90, 95, 100,
    ]);
    for (const preset of THRESHOLD_PRESETS) {
      expect(preset.percent).toBeGreaterThan(0);
      expect(preset.percent).toBeLessThanOrEqual(100);
      expect(preset.label.length).toBeGreaterThan(0);
    }
  });

  it('offers six reset lead times inside the supported week', () => {
    expect(RESET_PRESETS).toHaveLength(6);
    expect(RESET_PRESETS.map((preset) => preset.minutes)).toEqual([
      5, 15, 30, 60, 120, 360,
    ]);
    for (const preset of RESET_PRESETS) {
      expect(preset.minutes).toBeGreaterThanOrEqual(0);
      expect(preset.minutes).toBeLessThanOrEqual(10080);
    }
  });
});
