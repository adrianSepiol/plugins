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

import { FormControlLabel, Switch, TextField } from '@mui/material';
import { OptionsEditorColumn, OptionsEditorGrid, OptionsEditorGroup } from '@perses-dev/components';
import type { CalculationSelectorProps } from '@perses-dev/plugin-system';
import { CalculationSelector } from '@perses-dev/plugin-system';
import { produce } from 'immer';
import type { ChangeEvent, ReactElement } from 'react';

import type { MatrixChartEditorProps, MatrixChartOptions } from './matrix-model';

export function MatrixChartOptionsEditorSettings(props: MatrixChartEditorProps): ReactElement {
  const { onChange, value } = props;

  const handleRowLabelChange = (e: ChangeEvent<HTMLInputElement>): void => {
    onChange(
      produce(value, (draft: MatrixChartOptions) => {
        draft.rowLabel = e.target.value;
      }),
    );
  };

  const handleColumnLabelChange = (e: ChangeEvent<HTMLInputElement>): void => {
    onChange(
      produce(value, (draft: MatrixChartOptions) => {
        draft.columnLabel = e.target.value;
      }),
    );
  };

  const handleCalculationChange: CalculationSelectorProps['onChange'] = (newCalculation) => {
    onChange(
      produce(value, (draft: MatrixChartOptions) => {
        draft.calculation = newCalculation;
      }),
    );
  };

  const handleShowValuesChange = (e: ChangeEvent<HTMLInputElement>): void => {
    onChange(
      produce(value, (draft: MatrixChartOptions) => {
        draft.showValues = e.target.checked;
      }),
    );
  };

  return (
    <OptionsEditorGrid>
      <OptionsEditorColumn>
        <OptionsEditorGroup title="Matrix">
          <TextField
            label="Row label"
            value={value.rowLabel}
            onChange={handleRowLabelChange}
            placeholder="e.g. source_cluster"
            fullWidth
          />
          <TextField
            label="Column label"
            value={value.columnLabel}
            onChange={handleColumnLabelChange}
            placeholder="e.g. target_cluster"
            fullWidth
          />
          <CalculationSelector value={value.calculation} onChange={handleCalculationChange} />
        </OptionsEditorGroup>
      </OptionsEditorColumn>
      <OptionsEditorColumn>
        <OptionsEditorGroup title="Visual">
          <FormControlLabel
            label="Show values"
            control={<Switch checked={value.showValues ?? true} onChange={handleShowValuesChange} />}
          />
        </OptionsEditorGroup>
      </OptionsEditorColumn>
    </OptionsEditorGrid>
  );
}
