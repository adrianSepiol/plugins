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

import { Box, useTheme } from '@mui/material';
import { applyValueMapping } from '@perses-dev/components';
import type { PanelProps } from '@perses-dev/plugin-system';
import type { TimeSeriesData } from '@perses-dev/spec';
import type { ReactElement } from 'react';
import { useMemo } from 'react';

import type { MatrixChartOptions } from './matrix-model';
import { buildMatrixData } from './utils/build-matrix-data';

export type MatrixChartPanelProps = PanelProps<MatrixChartOptions, TimeSeriesData>;

/** Fallback cell background when no value mapping provides a color. */
const FALLBACK_CELL_COLOR = 'transparent';

export function MatrixPanel(props: MatrixChartPanelProps): ReactElement | null {
  const { spec, contentDimensions, queryResults } = props;
  const theme = useTheme();

  const { rows, rowColumnName, columnKeys } = useMemo(
    () => buildMatrixData(queryResults, spec),
    [queryResults, spec],
  );

  if (!spec.rowLabel || !spec.columnLabel) {
    return (
      <Box sx={{ p: 2, color: theme.palette.text.secondary }}>
        Configure the row and column labels in the panel settings to render the matrix.
      </Box>
    );
  }

  if (rows.length === 0) {
    return <Box sx={{ p: 2, color: theme.palette.text.secondary }}>No data.</Box>;
  }

  // One header column for the row label, then one column per distinct columnLabel value.
  const gridTemplateColumns = `minmax(80px, max-content) repeat(${columnKeys.length}, minmax(60px, 1fr))`;

  return (
    <Box
      sx={{
        width: contentDimensions?.width,
        height: contentDimensions?.height,
        overflow: 'auto',
        display: 'grid',
        gridTemplateColumns,
        fontSize: theme.typography.body2.fontSize,
      }}
    >
      {/* Top-left corner cell */}
      <HeaderCell>{rowColumnName}</HeaderCell>
      {/* Column headers */}
      {columnKeys.map((col) => (
        <HeaderCell key={`col-${col}`}>{col}</HeaderCell>
      ))}

      {/* Body rows */}
      {rows.map((row, rowIndex) => {
        const rowIdentity = row[rowColumnName];
        // Row identity comes from a series label (a string) or the pivot's numeric
        // sort value; fall back to the index for anything non-primitive so we never
        // coerce an object to "[object Object]".
        const rowKey = isPrimitive(rowIdentity) ? String(rowIdentity) : String(rowIndex);
        return (
          <Box key={`row-${rowKey}`} sx={{ display: 'contents' }}>
            <HeaderCell>{rowKey}</HeaderCell>
            {columnKeys.map((col) => {
              const rawValue = row[col];
              return (
                <ValueCell
                  key={`cell-${rowKey}-${col}`}
                  rawValue={rawValue}
                  mappings={spec.mappings}
                  showValues={spec.showValues ?? true}
                  borderColor={theme.palette.divider}
                />
              );
            })}
          </Box>
        );
      })}
    </Box>
  );
}

function HeaderCell({ children }: { children: React.ReactNode }): ReactElement {
  const theme = useTheme();
  return (
    <Box
      sx={{
        padding: '4px 8px',
        fontWeight: theme.typography.fontWeightMedium,
        borderBottom: `1px solid ${theme.palette.divider}`,
        borderRight: `1px solid ${theme.palette.divider}`,
        backgroundColor: theme.palette.background.default,
        whiteSpace: 'nowrap',
        position: 'sticky',
        top: 0,
      }}
    >
      {children}
    </Box>
  );
}

interface ValueCellProps {
  rawValue: unknown;
  mappings: MatrixChartOptions['mappings'];
  showValues: boolean;
  borderColor: string;
}

function ValueCell({ rawValue, mappings, showValues, borderColor }: ValueCellProps): ReactElement {
  // Empty cell when the (row, column) pair had no series.
  if (rawValue === undefined || rawValue === null) {
    return (
      <Box
        sx={{
          padding: '4px 8px',
          borderBottom: `1px solid ${borderColor}`,
          borderRight: `1px solid ${borderColor}`,
        }}
      />
    );
  }

  // The pivoted cell value is a reduced number (or a label-derived primitive).
  // Coerce only primitives; skip anything else rather than risk "[object Object]".
  if (!isPrimitive(rawValue)) {
    return (
      <Box
        sx={{
          padding: '4px 8px',
          borderBottom: `1px solid ${borderColor}`,
          borderRight: `1px solid ${borderColor}`,
        }}
      />
    );
  }

  const value: number | string = typeof rawValue === 'boolean' ? String(rawValue) : rawValue;
  const mapped = applyValueMapping(value, mappings ?? []);

  return (
    <Box
      sx={{
        padding: '4px 8px',
        textAlign: 'center',
        borderBottom: `1px solid ${borderColor}`,
        borderRight: `1px solid ${borderColor}`,
        backgroundColor: mapped.color ?? FALLBACK_CELL_COLOR,
      }}
    >
      {showValues ? String(mapped.value) : ''}
    </Box>
  );
}

/** Narrows an unknown pivot value to a string/number/boolean we can safely coerce. */
function isPrimitive(value: unknown): value is string | number | boolean {
  return typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean';
}
