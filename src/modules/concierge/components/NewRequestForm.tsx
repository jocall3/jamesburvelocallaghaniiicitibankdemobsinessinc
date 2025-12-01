```typescript
import React, { useState } from 'react';
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  Select,
  MenuItem,
  Typography,
  Grid,
  Alert,
  AlertTitle,
  AlertDescription,
  CircularProgress,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useMutation } from '@tanstack/react-query';
import { postNewConciergeRequest } from '../api/conciergeApi'; // Assuming API interaction
import { User } from '../types';

interface NewRequestFormProps {
  user: User | null;
  onSuccess?: () => void; // Optional callback for success
}

const NewRequestForm: React.FC<NewRequestFormProps> = ({ user, onSuccess }) => {
  const theme = useTheme();
  const [requestType, setRequestType] = useState('');
  const [requestDescription, setRequestDescription] = useState('');
  const [requestDetails, setRequestDetails] = useState('');
  const [showAlert, setShowAlert] = useState(false);
  const [alertSeverity, setAlertSeverity] = useState<'success' | 'error' | 'info' | 'warning'>('info');
  const [alertMessage, setAlertMessage] = useState('');

  const { mutate: submitRequest, isLoading, isError, error, isSuccess } = useMutation(postNewConciergeRequest);

  const handleRequestTypeChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setRequestType(event.target.value);
  };

  const handleDescriptionChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setRequestDescription(event.target.value);
  };

  const handleDetailsChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setRequestDetails(event.target.value);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!user) {
      setAlertSeverity('error');
      setAlertMessage('You must be logged in to submit a request.');
      setShowAlert(true);
      return;
    }

    const requestData = {
      requestType,
      requestDescription,
      requestDetails,
      requesterId: user.id,
    };

    submitRequest(requestData, {
      onSuccess: () => {
        setAlertSeverity('success');
        setAlertMessage('Your request has been submitted successfully!');
        setShowAlert(true);
        if (onSuccess) {
          onSuccess(); // Call the success callback if provided
        }
        // Optionally, reset the form
        setRequestType('');
        setRequestDescription('');
        setRequestDetails('');

      },
      onError: (error: any) => {
        setAlertSeverity('error');
        setAlertMessage(error?.response?.data?.message || 'An error occurred while submitting your request.');
        setShowAlert(true);
      },
    });
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{
        padding: theme.spacing(3),
        backgroundColor: theme.palette.background.paper,
        borderRadius: theme.shape.borderRadius,
        boxShadow: theme.shadows[3],
      }}
    >
      <Typography variant="h6" gutterBottom>
        New Service/Acquisition Request
      </Typography>

      {showAlert && (
        <Alert severity={alertSeverity} sx={{ mb: 2 }}>
          <AlertTitle>{alertSeverity === 'success' ? 'Success' : 'Error'}</AlertTitle>
          <AlertDescription>{alertMessage}</AlertDescription>
        </Alert>
      )}
       {isLoading && (
                <Box sx={{ display: 'flex', justifyContent: 'center', marginBottom: 2 }}>
                    <CircularProgress />
                </Box>
            )}


      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <FormControl fullWidth margin="normal">
            <FormLabel>Request Type</FormLabel>
            <Select
              value={requestType}
              onChange={handleRequestTypeChange}
              displayEmpty
              sx={{ mt: 1 }}
            >
              <MenuItem value="">
                <em>Select a type</em>
              </MenuItem>
              <MenuItem value="service">Service Request</MenuItem>
              <MenuItem value="acquisition">Acquisition Request</MenuItem>
              <MenuItem value="other">Other</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12} sm={6}>
          <FormControl fullWidth margin="normal">
            <FormLabel>Request Description</FormLabel>
            <Input
              value={requestDescription}
              onChange={handleDescriptionChange}
              placeholder="Briefly describe your request"
              sx={{ mt: 1 }}
            />
          </FormControl>
        </Grid>

        <Grid item xs={12}>
          <FormControl fullWidth margin="normal">
            <FormLabel>Request Details</FormLabel>
            <Textarea
              value={requestDetails}
              onChange={handleDetailsChange}
              placeholder="Provide detailed information about your request."
              minRows={4}
              sx={{ mt: 1, width: '100%' }}
            />
          </FormControl>
        </Grid>
      </Grid>

      <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
        <Button type="submit" variant="contained" color="primary" disabled={isLoading}>
          Submit Request
        </Button>
      </Box>
    </Box>
  );
};

export default NewRequestForm;
```