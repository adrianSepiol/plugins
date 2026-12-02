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

import type { PivotByLabelTransform } from '@perses-dev/components';
import { transformData } from '@perses-dev/components';
import type { PanelData } from '@perses-dev/plugin-system';
import { getCalculation } from '@perses-dev/plugin-system';
import type { TimeSeriesData } from '@perses-dev/spec';

import type { MatrixChartOptions } from '../matrix-model';

/** Internal column name holding the reduced value before it is pivoted away. */
const VALUE_FIELD = 'value';

export interface MatrixData {
  /** Pivoted rows, one per distinct rowLabel value, keyed by column name. */
  rows: Array<Record<string, unknown>>;
  /** Name of the column that holds the row identity (equals spec.rowLabel). */
  rowColumnName: string;
  /** Distinct column keys (the pivoted columnLabel values), excluding the row column. */
  columnKeys: string[];
}

/**
 * Flattens query-result series into one row per series: `{ [rowLabel], [columnLabel],
 * value }`. Series without both configured labels are skipped — they can't be placed
 * in the grid. The value is reduced from the series' `[timestamp, value]` tuples.
 */
function buildFlatRows(
  queryResults: Array<PanelData<TimeSeriesData>>,
  spec: MatrixChartOptions,
): Array<Record<string, unknown>> {
  const { rowLabel, columnLabel, calculation } = spec;
  const flatRows: Array<Record<string, unknown>> = [];

  for (const { data } of queryResults) {
    for (const series of data?.series ?? []) {
      const rowValue = series.labels?.[rowLabel];
      const columnValue = series.labels?.[columnLabel];
      if (rowValue === undefined || columnValue === undefined) {
        continue;
      }

      const reduced = getCalculation(series.values, calculation);
      flatRows.push({
        [rowLabel]: rowValue,
        [columnLabel]: columnValue,
        [VALUE_FIELD]: reduced ?? null,
      });
    }
  }

  return flatRows;
}

/**
 * Collects the distinct column keys from the pivoted rows (every key except the
 * row-identity column), sorted ascending — matching PivotByLabel's own column sort —
 * so the layout is stable regardless of the order series arrive across query results.
 */
function collectColumnKeys(rows: Array<Record<string, unknown>>, rowLabel: string): string[] {
  const columnKeySet = new Set<string>();
  for (const row of rows) {
    for (const key of Object.keys(row)) {
      if (key !== rowLabel) {
        columnKeySet.add(key);
      }
    }
  }
  return [...columnKeySet].toSorted((a, b) => a.localeCompare(b));
}

/**
 * Builds the matrix grid data from query results.
 *
 * Reduction happens here, at the series level, where each series still exposes
 * its raw `[timestamp, value]` tuples — the native shape `getCalculation`
 * consumes. Each series becomes one flat row `{ [rowLabel], [columnLabel], value }`,
 * then the shared `PivotByLabel` transform turns distinct columnLabel values into
 * dynamic columns.
 */
export function buildMatrixData(
  queryResults: Array<PanelData<TimeSeriesData>>,
  spec: MatrixChartOptions,
): MatrixData {
  const { rowLabel, columnLabel } = spec;

  if (!rowLabel || !columnLabel) {
    return { rows: [], rowColumnName: rowLabel, columnKeys: [] };
  }

  const pivot: PivotByLabelTransform = {
    kind: 'PivotByLabel',
    spec: {
      columnLabel,
      rowField: rowLabel,
      valueField: VALUE_FIELD,
      rowColumnName: rowLabel,
    },
  };

  const rows = transformData(buildFlatRows(queryResults, spec), [pivot]);

  return { rows, rowColumnName: rowLabel, columnKeys: collectColumnKeys(rows, rowLabel) };
}
