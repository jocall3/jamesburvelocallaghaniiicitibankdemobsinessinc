```typescript
import React, { useState, useCallback } from 'react';
import {
  Container,
  Typography,
  Box,
  Paper,
  Grid,
  TextField,
  Button,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  IconButton,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  FormHelperText,
  Alert,
  SelectChangeEvent,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';

// --- Type Definitions based on Plaid API ---

type LoanApplicationDecision = {
  decision_type: 'APPROVED' | 'DECLINED' | 'OTHER';
  denial_reason?: string;
};

type LoanApplication = {
  application_id: string;
  application_type: 'BUSINESS_PURPOSE' | 'PERSONAL_PURPOSE' | 'OTHER';
  is_business_purpose: boolean;
  decision: LoanApplicationDecision;
  decision_date: string; // YYYY-MM-DD
};

type LoanRegistration = {
  user_token: string;
  loan_id: string;
  loan_type: 'COMMERCIAL' | 'CONSUMER';
  initial_loan_balance: number;
  origination_date: string; // YYYY-MM-DD
  term_in_months: number;
};

type LoanUpdate = {
  loan_id: string;
  current_loan_balance: number;
  statement_payment_amount: number;
  statement_date: string; // YYYY-MM-DD
  days_past_due: number;
};

type LoanUnregistration = {
  loan_id: string;
  closed_reason: 'PAID_OFF' | 'CHARGED_OFF' | 'REFINANCED' | 'TRANSFERRED' | 'OTHER';
};

type ApiStatus = {
  message: string;
  severity: 'success' | 'error';
} | null;

const newApplication: LoanApplication = {
  application_id: '',
  application_type: 'PERSONAL_PURPOSE',
  is_business_purpose: false,
  decision: { decision_type: 'APPROVED', denial_reason: '' },
  decision_date: '',
};

const newRegistration: LoanRegistration = {
  user_token: '',
  loan_id: '',
  loan_type: 'CONSUMER',
  initial_loan_balance: 0,
  origination_date: '',
  term_in_months: 0,
};

const newUpdate: LoanUpdate = {
  loan_id: '',
  current_loan_balance: 0,
  statement_payment_amount: 0,
  statement_date: '',
  days_past_due: 0,
};

const newUnregistration: LoanUnregistration = {
  loan_id: '',
  closed_reason: 'PAID_OFF',
};


const PlaidCRALoansView: React.FC = () => {
  const [apiStatus, setApiStatus] = useState<ApiStatus>(null);

  // State for Register Loan Applications form
  const [appUserToken, setAppUserToken] = useState('');
  const [applications, setApplications] = useState<LoanApplication[]>([newApplication]);

  // State for Register Originated Loans form
  const [registrations, setRegistrations] = useState<LoanRegistration[]>([newRegistration]);

  // State for Update Loan Data form
  const [updates, setUpdates] = useState<LoanUpdate[]>([newUpdate]);

  // State for Unregister Closed Loans form
  const [unregistrations, setUnregistrations] = useState<LoanUnregistration[]>([newUnregistration]);

  const callPlaidApi = useCallback(async (endpoint: string, body: object) => {
    setApiStatus(null);
    console.log(`Calling ${endpoint} with body:`, JSON.stringify(body, null, 2));
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // In a real application, you would use fetch or axios to call your backend
    // which would then securely call the Plaid API.
    // This is a mock success response.
    setApiStatus({ message: `Mock call to ${endpoint} successful. Check console for request body.`, severity: 'success' });
  }, []);

  // --- Dynamic Form Handlers ---
  const handleArrayChange = <T,>(
    index: number,
    field: string,
    value: any,
    setter: React.Dispatch<React.SetStateAction<T[]>>
  ) => {
    setter(prev => {
      const newArray = JSON.parse(JSON.stringify(prev)); // Deep copy for safe nested updates
      if (field.includes('.')) {
        const [parent, child] = field.split('.');
        newArray[index][parent][child] = value;
      } else {
        newArray[index][field] = value;
      }
      return newArray;
    });
  };

  const addArrayItem = <T,>(newItem: T, setter: React.Dispatch<React.SetStateAction<T[]>>) => {
    setter(prev => [...prev, newItem]);
  };

  const removeArrayItem = <T,>(index: number, setter: React.Dispatch<React.SetStateAction<T[]>>) => {
    setter(prev => prev.filter((_, i) => i !== index));
  };

  // --- Form Submission Handlers ---
  const handleRegisterApplications = (e: React.FormEvent) => {
    e.preventDefault();
    const body = {
      user_token: appUserToken,
      applications: applications.map(app => ({
        ...app,
        decision: {
          ...app.decision,
          denial_reason: app.decision.decision_type === 'DECLINED' ? app.decision.denial_reason : undefined,
        }
      })),
    };
    callPlaidApi('/cra/loans/applications/register', body);
  };

  const handleRegisterLoans = (e: React.FormEvent) => {
    e.preventDefault();
    const body = { loans: registrations };
    callPlaidApi('/cra/loans/register', body);
  };

  const handleUpdateLoans = (e: React.FormEvent) => {
    e.preventDefault();
    const body = { loans: updates };
    callPlaidApi('/cra/loans/update', body);
  };

  const handleUnregisterLoans = (e: React.FormEvent) => {
    e.preventDefault();
    const body = { loans: unregistrations };
    callPlaidApi('/cra/loans/unregister', body);
  };

  return (
    <Container maxWidth="md" sx={{ my: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Plaid CRA Loans Dashboard
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Use these forms to interact with Plaid's CRA loan reporting endpoints. All submissions are mocked and will be logged to the browser console.
      </Typography>

      {apiStatus && (
        <Alert severity={apiStatus.severity} sx={{ mb: 2 }} onClose={() => setApiStatus(null)}>
          {apiStatus.message}
        </Alert>
      )}

      {/* Form 1: Register Loan Applications */}
      <Accordion defaultExpanded>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}><Typography variant="h6">1. Register Loan Applications</Typography></AccordionSummary>
        <AccordionDetails>
          <Box component="form" onSubmit={handleRegisterApplications}>
            <TextField label="User Token" value={appUserToken} onChange={(e) => setAppUserToken(e.target.value)} fullWidth required sx={{ mb: 2 }} />
            {applications.map((app, index) => (
              <Paper variant="outlined" sx={{ p: 2, mb: 2, position: 'relative' }} key={index}>
                <Typography variant="subtitle1" gutterBottom>Application #{index + 1}</Typography>
                {applications.length > 1 && <IconButton onClick={() => removeArrayItem(index, setApplications)} sx={{ position: 'absolute', top: 8, right: 8 }} color="error"><RemoveCircleOutlineIcon /></IconButton>}
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}><TextField label="Application ID" value={app.application_id} onChange={(e) => handleArrayChange(index, 'application_id', e.target.value, setApplications)} fullWidth required /></Grid>
                  <Grid item xs={12} sm={6}><FormControl fullWidth><InputLabel>Application Type</InputLabel><Select value={app.application_type} label="Application Type" onChange={(e) => handleArrayChange(index, 'application_type', e.target.value, setApplications)}>{['BUSINESS_PURPOSE', 'PERSONAL_PURPOSE', 'OTHER'].map(v => <MenuItem key={v} value={v}>{v}</MenuItem>)}</Select></FormControl></Grid>
                  <Grid item xs={12} sm={6}><FormControl fullWidth><InputLabel>Is Business Purpose</InputLabel><Select value={String(app.is_business_purpose)} label="Is Business Purpose" onChange={(e) => handleArrayChange(index, 'is_business_purpose', e.target.value === 'true', setApplications)}><MenuItem value="true">True</MenuItem><MenuItem value="false">False</MenuItem></Select></FormControl></Grid>
                  <Grid item xs={12} sm={6}><TextField label="Decision Date" type="date" value={app.decision_date} onChange={(e) => handleArrayChange(index, 'decision_date', e.target.value, setApplications)} fullWidth required InputLabelProps={{ shrink: true }} /></Grid>
                  <Grid item xs={12} sm={6}><FormControl fullWidth><InputLabel>Decision Type</InputLabel><Select value={app.decision.decision_type} label="Decision Type" onChange={(e) => handleArrayChange(index, 'decision.decision_type', e.target.value, setApplications)}>{['APPROVED', 'DECLINED', 'OTHER'].map(v => <MenuItem key={v} value={v}>{v}</MenuItem>)}</Select></FormControl></Grid>
                  {app.decision.decision_type === 'DECLINED' && <Grid item xs={12} sm={6}><TextField label="Denial Reason" value={app.decision.denial_reason} onChange={(e) => handleArrayChange(index, 'decision.denial_reason', e.target.value, setApplications)} fullWidth /></Grid>}
                </Grid>
              </Paper>
            ))}
            <Button startIcon={<AddCircleOutlineIcon />} onClick={() => addArrayItem(newApplication, setApplications)}>Add Application</Button>
            <Button type="submit" variant="contained" fullWidth sx={{ mt: 2 }}>Register Applications</Button>
          </Box>
        </AccordionDetails>
      </Accordion>

      {/* Form 2: Register Originated Loans */}
      <Accordion>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}><Typography variant="h6">2. Register Originated Loans</Typography></AccordionSummary>
        <AccordionDetails>
          <Box component="form" onSubmit={handleRegisterLoans}>
            {registrations.map((loan, index) => (
              <Paper variant="outlined" sx={{ p: 2, mb: 2, position: 'relative' }} key={index}>
                <Typography variant="subtitle1" gutterBottom>Loan #{index + 1}</Typography>
                {registrations.length > 1 && <IconButton onClick={() => removeArrayItem(index, setRegistrations)} sx={{ position: 'absolute', top: 8, right: 8 }} color="error"><RemoveCircleOutlineIcon /></IconButton>}
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}><TextField label="User Token" value={loan.user_token} onChange={(e) => handleArrayChange(index, 'user_token', e.target.value, setRegistrations)} fullWidth required /></Grid>
                  <Grid item xs={12} sm={6}><TextField label="Loan ID" value={loan.loan_id} onChange={(e) => handleArrayChange(index, 'loan_id', e.target.value, setRegistrations)} fullWidth required /></Grid>
                  <Grid item xs={12} sm={6}><FormControl fullWidth><InputLabel>Loan Type</InputLabel><Select value={loan.loan_type} label="Loan Type" onChange={(e) => handleArrayChange(index, 'loan_type', e.target.value, setRegistrations)}>{['COMMERCIAL', 'CONSUMER'].map(v => <MenuItem key={v} value={v}>{v}</MenuItem>)}</Select></FormControl></Grid>
                  <Grid item xs={12} sm={6}><TextField label="Initial Loan Balance" type="number" value={loan.initial_loan_balance} onChange={(e) => handleArrayChange(index, 'initial_loan_balance', parseFloat(e.target.value) || 0, setRegistrations)} fullWidth required /></Grid>
                  <Grid item xs={12} sm={6}><TextField label="Origination Date" type="date" value={loan.origination_date} onChange={(e) => handleArrayChange(index, 'origination_date', e.target.value, setRegistrations)} fullWidth required InputLabelProps={{ shrink: true }} /></Grid>
                  <Grid item xs={12} sm={6}><TextField label="Term (in months)" type="number" value={loan.term_in_months} onChange={(e) => handleArrayChange(index, 'term_in_months', parseInt(e.target.value) || 0, setRegistrations)} fullWidth required /></Grid>
                </Grid>
              </Paper>
            ))}
            <Button startIcon={<AddCircleOutlineIcon />} onClick={() => addArrayItem(newRegistration, setRegistrations)}>Add Loan</Button>
            <Button type="submit" variant="contained" fullWidth sx={{ mt: 2 }}>Register Loans</Button>
          </Box>
        </AccordionDetails>
      </Accordion>

      {/* Form 3: Update Loan Data */}
      <Accordion>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}><Typography variant="h6">3. Submit Periodic Loan Updates</Typography></AccordionSummary>
        <AccordionDetails>
          <Box component="form" onSubmit={handleUpdateLoans}>
            {updates.map((loan, index) => (
              <Paper variant="outlined" sx={{ p: 2, mb: 2, position: 'relative' }} key={index}>
                <Typography variant="subtitle1" gutterBottom>Update #{index + 1}</Typography>
                {updates.length > 1 && <IconButton onClick={() => removeArrayItem(index, setUpdates)} sx={{ position: 'absolute', top: 8, right: 8 }} color="error"><RemoveCircleOutlineIcon /></IconButton>}
                <Grid container spacing={2}>
                  <Grid item xs={12}><TextField label="Loan ID" value={loan.loan_id} onChange={(e) => handleArrayChange(index, 'loan_id', e.target.value, setUpdates)} fullWidth required /></Grid>
                  <Grid item xs={12} sm={6}><TextField label="Current Loan Balance" type="number" value={loan.current_loan_balance} onChange={(e) => handleArrayChange(index, 'current_loan_balance', parseFloat(e.target.value) || 0, setUpdates)} fullWidth required /></Grid>
                  <Grid item xs={12} sm={6}><TextField label="Statement Payment Amount" type="number" value={loan.statement_payment_amount} onChange={(e) => handleArrayChange(index, 'statement_payment_amount', parseFloat(e.target.value) || 0, setUpdates)} fullWidth required /></Grid>
                  <Grid item xs={12} sm={6}><TextField label="Statement Date" type="date" value={loan.statement_date} onChange={(e) => handleArrayChange(index, 'statement_date', e.target.value, setUpdates)} fullWidth required InputLabelProps={{ shrink: true }} /></Grid>
                  <Grid item xs={12} sm={6}><TextField label="Days Past Due" type="number" value={loan.days_past_due} onChange={(e) => handleArrayChange(index, 'days_past_due', parseInt(e.target.value) || 0, setUpdates)} fullWidth required /></Grid>
                </Grid>
              </Paper>
            ))}
            <Button startIcon={<AddCircleOutlineIcon />} onClick={() => addArrayItem(newUpdate, setUpdates)}>Add Update</Button>
            <Button type="submit" variant="contained" fullWidth sx={{ mt: 2 }}>Update Loans</Button>
          </Box>
        </AccordionDetails>
      </Accordion>

      {/* Form 4: Unregister Closed Loans */}
      <Accordion>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}><Typography variant="h6">4. Unregister Closed Loans</Typography></AccordionSummary>
        <AccordionDetails>
          <Box component="form" onSubmit={handleUnregisterLoans}>
            {unregistrations.map((loan, index) => (
              <Paper variant="outlined" sx={{ p: 2, mb: 2, position: 'relative' }} key={index}>
                <Typography variant="subtitle1" gutterBottom>Loan to Unregister #{index + 1}</Typography>
                {unregistrations.length > 1 && <IconButton onClick={() => removeArrayItem(index, setUnregistrations)} sx={{ position: 'absolute', top: 8, right: 8 }} color="error"><RemoveCircleOutlineIcon /></IconButton>}
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}><TextField label="Loan ID" value={loan.loan_id} onChange={(e) => handleArrayChange(index, 'loan_id', e.target.value, setUnregistrations)} fullWidth required /></Grid>
                  <Grid item xs={12} sm={6}><FormControl fullWidth><InputLabel>Closed Reason</InputLabel><Select value={loan.closed_reason} label="Closed Reason" onChange={(e) => handleArrayChange(index, 'closed_reason', e.target.value, setUnregistrations)}>{['PAID_OFF', 'CHARGED_OFF', 'REFINANCED', 'TRANSFERRED', 'OTHER'].map(v => <MenuItem key={v} value={v}>{v}</MenuItem>)}</Select></FormControl></Grid>
                </Grid>
              </Paper>
            ))}
            <Button startIcon={<AddCircleOutlineIcon />} onClick={() => addArrayItem(newUnregistration, setUnregistrations)}>Add Loan to Unregister</Button>
            <Button type="submit" variant="contained" fullWidth sx={{ mt: 2 }}>Unregister Loans</Button>
          </Box>
        </AccordionDetails>
      </Accordion>
    </Container>
  );
};

export default PlaidCRALoansView;
```