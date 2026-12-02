// Copyright The Perses Authors
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
// http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

import type { PanelData } from '@perses-dev/plugin-system';
import type { TimeSeriesData } from '@perses-dev/spec';

import type { MatrixChartOptions } from '../matrix-model';
import { buildMatrixData } from './build-matrix-data';

const DEFINITION = {
  kind: 'TimeSeriesQuery',
  spec: { plugin: { kind: 'PrometheusTimeSeriesQuery', spec: { query: 'some-query' } } },
} as const;

function queryResult(series: TimeSeriesData['series']): PanelData<TimeSeriesData> {
  return { data: { series }, definition: DEFINITION };
}

function baseSpec(overrides: Partial<MatrixChartOptions> = {}): MatrixChartOptions {
  return {
    rowLabel: 'source',
    columnLabel: 'target',
    calculation: 'last',
    showValues: true,
    mappings: [],
    ...overrides,
  };
}

describe('buildMatrixData', () => {
  it('returns empty when row/column labels are not configured', () => {
    const result = buildMatrixData([], baseSpec({ rowLabel: '', columnLabel: '' }));
    expect(result).toEqual({ rows: [], rowColumnName: '', columnKeys: [] });
  });

  it('builds a single cell from a single series', () => {
    const results = [
      queryResult([
        {
          name: 's1',
          labels: { source: 'a', target: 'b' },
          values: [[1000, 1]],
        },
      ]),
    ];

    const { rows, rowColumnName, columnKeys } = buildMatrixData(results, baseSpec());

    expect(rowColumnName).toBe('source');
    expect(columnKeys).toEqual(['b']);
    expect(rows).toEqual([{ source: 'a', b: 1 }]);
  });

  it('reduces multiple points with "last"', () => {
    const results = [
      queryResult([
        {
          name: 's1',
          labels: { source: 'a', target: 'b' },
          values: [
            [1000, 1],
            [2000, 5],
          ],
        },
      ]),
    ];

    const { rows } = buildMatrixData(results, baseSpec({ calculation: 'last' }));
    expect(rows[0]).toEqual({ source: 'a', b: 5 });
  });

  it('reduces multiple points with "mean"', () => {
    const results = [
      queryResult([
        {
          name: 's1',
          labels: { source: 'a', target: 'b' },
          values: [
            [1000, 2],
            [2000, 4],
          ],
        },
      ]),
    ];

    const { rows } = buildMatrixData(results, baseSpec({ calculation: 'mean' }));
    expect(rows[0]).toEqual({ source: 'a', b: 3 });
  });

  it('builds a grid from two labels across multiple series', () => {
    const results = [
      queryResult([
        { name: 's1', labels: { source: 'a', target: 'x' }, values: [[1000, 1]] },
        { name: 's2', labels: { source: 'a', target: 'y' }, values: [[1000, 0]] },
        { name: 's3', labels: { source: 'b', target: 'x' }, values: [[1000, 0]] },
        { name: 's4', labels: { source: 'b', target: 'y' }, values: [[1000, 1]] },
      ]),
    ];

    const { rows, columnKeys } = buildMatrixData(results, baseSpec());

    expect(columnKeys).toEqual(['x', 'y']);
    // Rows are keyed by the source label; each has both target columns.
    const bySource = Object.fromEntries(rows.map((r) => [r.source, r]));
    expect(bySource.a).toEqual({ source: 'a', x: 1, y: 0 });
    expect(bySource.b).toEqual({ source: 'b', x: 0, y: 1 });
  });

  it('sorts column keys regardless of series arrival order', () => {
    // Series deliberately arrive with columns out of alphabetical order.
    const results = [
      queryResult([
        { name: 's1', labels: { source: 'a', target: 'z' }, values: [[1000, 1]] },
        { name: 's2', labels: { source: 'a', target: 'm' }, values: [[1000, 2]] },
        { name: 's3', labels: { source: 'a', target: 'a' }, values: [[1000, 3]] },
      ]),
    ];

    const { columnKeys } = buildMatrixData(results, baseSpec());
    expect(columnKeys).toEqual(['a', 'm', 'z']);
  });

  it('skips series missing either configured label', () => {
    const results = [
      queryResult([
        { name: 's1', labels: { source: 'a', target: 'x' }, values: [[1000, 1]] },
        { name: 's2', labels: { source: 'a' }, values: [[1000, 9]] }, // no target
        { name: 's3', labels: { target: 'y' }, values: [[1000, 9]] }, // no source
        { name: 's4', values: [[1000, 9]] }, // no labels at all
      ]),
    ];

    const { rows, columnKeys } = buildMatrixData(results, baseSpec());

    expect(columnKeys).toEqual(['x']);
    expect(rows).toEqual([{ source: 'a', x: 1 }]);
  });
});
