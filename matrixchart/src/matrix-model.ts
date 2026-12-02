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

import type { ValueMapping } from '@perses-dev/components';
import type { CalculationType, OptionsEditorProps } from '@perses-dev/plugin-system';
import { DEFAULT_CALCULATION } from '@perses-dev/plugin-system';

/**
 * The Options object type supported by the MatrixChart panel plugin.
 */
export interface MatrixChartOptions {
  // Series label whose distinct values become the matrix rows.
  rowLabel: string;
  // Series label whose distinct values become the matrix columns.
  columnLabel: string;
  // How multiple data points of a series are reduced to a single cell value.
  calculation: CalculationType;
  // When true, the reduced numeric value is rendered inside each cell.
  showValues?: boolean;
  // Maps cell values to a display value and color.
  mappings?: ValueMapping[];
}

/**
 * Creates the initial/empty options for a MatrixChart panel.
 */
export function createInitialMatrixChartOptions(): MatrixChartOptions {
  return {
    rowLabel: '',
    columnLabel: '',
    calculation: DEFAULT_CALCULATION,
    showValues: true,
    mappings: [],
  };
}

export type MatrixChartEditorProps = OptionsEditorProps<MatrixChartOptions>;
