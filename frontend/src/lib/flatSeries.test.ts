import { describe, expect, it } from 'vitest';
import { diagnoseTrend } from '../data/diagnose';
import { expandedExplanation } from '../data/explain';
import { isSignificant } from '../data/inference';
import type { SeriesDoc } from '../types';
import { significanceOf } from './regionRank';
import { computeInference } from './trendTests';

// Real 1-degree DJF rainfall cells (0.01 mm/day units, 1984-2025) where most
// years hold the same stored value: the Sen slope is exactly zero yet p < 0.05.
// Expected p-values come from backend.trend.stats.inference_block.
const YEARS = Array.from({ length: 42 }, (_, i) => 1984 + i);
const CELLS = {
  desert: {
    stored: [1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 2, 5, 3, 1, 1, 1, 1, 1, 2, 4, 1, 2, 8, 1, 2, 2, 2, 4, 2, 3, 2, 2, 2, 5, 1, 1, 1],
    p: 0.02448444025685866,
  },
  polar: {
    stored: [9, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 0, 0, 1, 3, 1, 2, 0, 2, 2, 1, 0, 3, 1, 0, 1, 5, 0, 0, 4, 1, 2, 1],
    p: null,
  },
};

describe('zero Sen slope', () => {
  for (const [name, cell] of Object.entries(CELLS)) {
    it(`${name} cell keeps its p-value but never passes the strict check`, () => {
      const result = computeInference(YEARS, cell.stored.map((q) => q / 100));
      expect(result.p_value).toBeLessThan(0.05);
      if (cell.p !== null) expect(result.p_value).toBeCloseTo(cell.p, 9);
      expect(result.strict_check_pass).toBe(false);
      expect(isSignificant(result.p_value, 0)).toBe(false);
    });
  }

  const values = CELLS.desert.stored.map((q) => q / 100);
  const doc = {
    variable: 'precipitation',
    units: 'mm/day',
    region: { id: 'cell_17.5_33.5', label: 'Dry cell' },
    season: { code: 'DJF' },
    years: YEARS,
    values,
    coverage: YEARS.map(() => 1),
    trend: { sen_slope_per_decade: 0, inference: computeInference(YEARS, values) },
  } as unknown as SeriesDoc;

  it('is described as no measurable change, not a significant trend', () => {
    const diagnosis = diagnoseTrend(doc);
    expect(diagnosis.sig).toBe(false);
    expect(diagnosis.takeaway).toBe('Dry cell rainfall shows no measurable change over this record.');
    const text = expandedExplanation(doc).join(' ');
    expect(text).toContain('Sen slope is exactly zero');
    expect(text).not.toContain('would be uncommon');
  });

  it('is not ranked as significant', () => {
    expect(significanceOf({ regionId: 'x', regionLabel: 'x', slopePerDecade: 0, units: 'mm/day', pValue: 0.01, inferenceStatus: 'ok' })).toBe('not-significant');
  });

  it('gives a constant series no inference at all', () => {
    const result = computeInference(YEARS, YEARS.map(() => 0));
    expect(result.status).toBe('unavailable');
    expect(result.p_value).toBeNull();
  });
});
