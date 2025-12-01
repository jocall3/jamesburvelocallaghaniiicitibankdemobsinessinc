```tsx
import React, { useState } from 'react';
import {
  TextField,
  Button,
  Grid,
  Typography,
  Slider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';

interface PolicyControlPanelProps {
  onSimulate: (policyParams: any) => void;
}

const PolicyControlPanel: React.FC<PolicyControlPanelProps> = ({ onSimulate }) => {
  const [policyParams, setPolicyParams] = useState({
    interestRate: 0.05,
    taxRate: 0.20,
    governmentSpending: 0.25,
    sovereignWealthAllocation: 0.10,
    investmentFocus: 'infrastructure',
  });

  const handleChange = (event: any) => {
    const { name, value } = event.target;
    setPolicyParams((prevParams: any) => ({
      ...prevParams,
      [name]: value,
    }));
  };

  const handleSliderChange = (name: string) => (event: Event, newValue: number | number[]) => {
    setPolicyParams((prevParams: any) => ({
      ...prevParams,
      [name]: newValue,
    }));
  };


  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onSimulate(policyParams);
  };

  return (
    <form onSubmit={handleSubmit}>
      <Grid container spacing={2} padding={3}>
        <Grid item xs={12}>
          <Typography variant="h6">Policy Controls</Typography>
        </Grid>

        <Grid item xs={12} sm={6}>
          <Typography id="interest-rate-slider" gutterBottom>
            Interest Rate (%)
          </Typography>
          <Slider
            name="interestRate"
            defaultValue={policyParams.interestRate * 100}
            aria-labelledby="interest-rate-slider"
            valueLabelDisplay="auto"
            step={1}
            marks
            min={0}
            max={10}
            onChange={handleSliderChange('interestRate')}
            onChangeCommitted={(event: Event, value: number | number[]) => {
              setPolicyParams((prevParams: any) => ({
                ...prevParams,
                interestRate: (value as number) / 100,
              }));
            }}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <Typography id="tax-rate-slider" gutterBottom>
            Tax Rate (%)
          </Typography>
          <Slider
            name="taxRate"
            defaultValue={policyParams.taxRate * 100}
            aria-labelledby="tax-rate-slider"
            valueLabelDisplay="auto"
            step={1}
            marks
            min={0}
            max={50}
            onChange={handleSliderChange('taxRate')}
            onChangeCommitted={(event: Event, value: number | number[]) => {
              setPolicyParams((prevParams: any) => ({
                ...prevParams,
                taxRate: (value as number) / 100,
              }));
            }}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <Typography id="government-spending-slider" gutterBottom>
            Government Spending (% of GDP)
          </Typography>
          <Slider
            name="governmentSpending"
            defaultValue={policyParams.governmentSpending * 100}
            aria-labelledby="government-spending-slider"
            valueLabelDisplay="auto"
            step={1}
            marks
            min={0}
            max={50}
            onChange={handleSliderChange('governmentSpending')}
            onChangeCommitted={(event: Event, value: number | number[]) => {
              setPolicyParams((prevParams: any) => ({
                ...prevParams,
                governmentSpending: (value as number) / 100,
              }));
            }}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <Typography id="swf-allocation-slider" gutterBottom>
            Sovereign Wealth Allocation (% of Revenue)
          </Typography>
          <Slider
            name="sovereignWealthAllocation"
            defaultValue={policyParams.sovereignWealthAllocation * 100}
            aria-labelledby="swf-allocation-slider"
            valueLabelDisplay="auto"
            step={1}
            marks
            min={0}
            max={30}
            onChange={handleSliderChange('sovereignWealthAllocation')}
            onChangeCommitted={(event: Event, value: number | number[]) => {
              setPolicyParams((prevParams: any) => ({
                ...prevParams,
                sovereignWealthAllocation: (value as number) / 100,
              }));
            }}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <FormControl fullWidth>
            <InputLabel id="investment-focus-label">Investment Focus</InputLabel>
            <Select
              labelId="investment-focus-label"
              name="investmentFocus"
              value={policyParams.investmentFocus}
              label="Investment Focus"
              onChange={handleChange}
            >
              <MenuItem value="infrastructure">Infrastructure</MenuItem>
              <MenuItem value="education">Education</MenuItem>
              <MenuItem value="technology">Technology</MenuItem>
              <MenuItem value="healthcare">Healthcare</MenuItem>
              <MenuItem value="renewableEnergy">Renewable Energy</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12}>
          <Button variant="contained" color="primary" type="submit">
            Simulate
          </Button>
        </Grid>
      </Grid>
    </form>
  );
};

export default PolicyControlPanel;
```