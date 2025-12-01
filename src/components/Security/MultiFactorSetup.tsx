```typescript
import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Typography,
  TextField,
  CircularProgress,
  Alert,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { verifyMfa, disableMfa, enableMfa, getMfaStatus } from '../../api/authentication';
import { useAuth } from '../../context/AuthContext';

const MultiFactorSetup = () => {
  const theme = useTheme();
  const { user, logout } = useAuth();
  const [isMfaEnabled, setIsMfaEnabled] = useState<boolean | null>(null);
  const [otp, setOtp] = useState('');
  const [verificationLoading, setVerificationLoading] = useState(false);
  const [verificationError, setVerificationError] = useState<string | null>(null);
  const [isEnablingMfa, setIsEnablingMfa] = useState(false);
  const [enablingMfaError, setEnablingMfaError] = useState<string | null>(null);
  const [isDisablingMfa, setIsDisablingMfa] = useState(false);
  const [disablingMfaError, setDisablingMfaError] = useState<string | null>(null);
  const [disableConfirmationOpen, setDisableConfirmationOpen] = useState(false);

  useEffect(() => {
    const fetchMfaStatus = async () => {
      try {
        const status = await getMfaStatus();
        setIsMfaEnabled(status);
      } catch (error: any) {
        console.error("Failed to fetch MFA status:", error);
        // Handle error appropriately, maybe set a state to show an error message
        setIsMfaEnabled(false); // Assume not enabled if we can't determine
      }
    };

    if (user) {
      fetchMfaStatus();
    } else {
      setIsMfaEnabled(null);
    }
  }, [user]);

  const handleOtpChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setOtp(event.target.value);
  };

  const handleVerifyOtp = async () => {
    if (!otp) {
      setVerificationError('Please enter the OTP.');
      return;
    }

    setVerificationLoading(true);
    setVerificationError(null);
    try {
      await verifyMfa(otp);
      setIsMfaEnabled(true);
      setOtp('');
    } catch (error: any) {
      console.error("Failed to verify MFA:", error);
      setVerificationError(error.message || 'Failed to verify OTP. Please try again.');
    } finally {
      setVerificationLoading(false);
    }
  };

  const handleEnableMfa = async () => {
    setIsEnablingMfa(true);
    setEnablingMfaError(null);
    try {
      await enableMfa();
      // Ideally, refresh the MFA status after enabling
      const status = await getMfaStatus();
      setIsMfaEnabled(status);
    } catch (error: any) {
      console.error("Failed to enable MFA:", error);
      setEnablingMfaError(error.message || 'Failed to enable MFA. Please try again.');
    } finally {
      setIsEnablingMfa(false);
    }
  };

  const handleDisableMfa = async () => {
    setIsDisablingMfa(true);
    setDisablingMfaError(null);
    try {
        await disableMfa();
        setIsMfaEnabled(false);
    } catch (error: any) {
        console.error("Failed to disable MFA:", error);
        setDisablingMfaError(error.message || 'Failed to disable MFA. Please try again.');
    } finally {
      setIsDisablingMfa(false);
      handleCloseConfirmation();
    }
  };


  const handleOpenConfirmation = () => {
    setDisableConfirmationOpen(true);
  };

  const handleCloseConfirmation = () => {
    setDisableConfirmationOpen(false);
  };

  if (isMfaEnabled === null) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        Multi-Factor Authentication
      </Typography>

      {isMfaEnabled ? (
        <>
          <Alert severity="success" sx={{ mb: 2 }}>
            MFA is enabled.
          </Alert>
            <Button
                variant="outlined"
                color="error"
                onClick={handleOpenConfirmation}
                disabled={isDisablingMfa}
                sx={{ mt: 2 }}
            >
                {isDisablingMfa ? <CircularProgress size={24} /> : 'Disable MFA'}
            </Button>

            <Dialog open={disableConfirmationOpen} onClose={handleCloseConfirmation}>
                <DialogTitle>Confirm Disable MFA</DialogTitle>
                <DialogContent>
                    <Typography>
                        Are you sure you want to disable Multi-Factor Authentication?
                        This will reduce the security of your account.
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseConfirmation} color="primary">
                        Cancel
                    </Button>
                    <Button onClick={handleDisableMfa} color="error" disabled={isDisablingMfa}>
                        {isDisablingMfa ? <CircularProgress size={24} /> : 'Disable'}
                    </Button>
                </DialogActions>
            </Dialog>

          {disablingMfaError && (
              <Alert severity="error" sx={{ mt: 2 }}>
                  {disablingMfaError}
              </Alert>
          )}
        </>
      ) : (
        <>
          <Alert severity="info" sx={{ mb: 2 }}>
            MFA is not enabled. Please enter the OTP to enable it.
          </Alert>
          <TextField
            label="OTP"
            variant="outlined"
            value={otp}
            onChange={handleOtpChange}
            type="text"
            sx={{ mb: 2 }}
          />
          <Button
            variant="contained"
            color="primary"
            onClick={handleVerifyOtp}
            disabled={verificationLoading}
            sx={{ mr: 2 }}
          >
            {verificationLoading ? <CircularProgress size={24} /> : 'Verify OTP'}
          </Button>

          {verificationError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {verificationError}
            </Alert>
          )}

            <Button
                variant="contained"
                color="success"
                onClick={handleEnableMfa}
                disabled={isEnablingMfa}
                sx={{ mt: 2 }}
            >
                {isEnablingMfa ? <CircularProgress size={24} /> : 'Enable MFA'}
            </Button>
            {enablingMfaError && (
                <Alert severity="error" sx={{ mt: 2 }}>
                    {enablingMfaError}
                </Alert>
            )}
        </>
      )}
    </Box>
  );
};

export default MultiFactorSetup;
```