import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  CircularProgress,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Button,
  Grid,
} from '@mui/material';

// --- Mock Data and Types (Simulating a self-contained environment) ---

interface ComplianceCheckResult {
  id: string;
  ruleName: string;
  status: 'PASS' | 'FAIL' | 'WARN' | 'PENDING';
  details: string;
  timestamp: number;
}

interface OracleStatus {
  lastRun: number;
  totalChecks: number;
  passCount: number;
  failCount: number;
  warningCount: number;
}

const MOCK_RULES = [
  'Data Encryption Standard Check',
  'Access Control Policy Adherence',
  'GDPR Data Residency Verification',
  'Logging and Auditing Integrity',
  'Vulnerability Scan Status',
];

const generateMockResults = (): ComplianceCheckResult[] => {
  return MOCK_RULES.map((rule, index) => {
    const statusOptions: ('PASS' | 'FAIL' | 'WARN')[] = ['PASS', 'FAIL', 'WARN'];
    const status = statusOptions[Math.floor(Math.random() * statusOptions.length)];
    return {
      id: `chk-${Date.now()}-${index}`,
      ruleName: rule,
      status: status,
      details: status === 'PASS' ? 'All parameters conform to policy.' : `Violation found in configuration ${Math.floor(Math.random() * 100)}`,
      timestamp: Date.now() - Math.floor(Math.random() * 3600000), // Last hour
    };
  });
};

const getInitialStatus = (): OracleStatus => ({
  lastRun: Date.now() - 60000,
  totalChecks: MOCK_RULES.length,
  passCount: 0,
  failCount: 0,
  warningCount: 0,
});

// --- Utility Functions ---

const formatTimeAgo = (timestamp: number): string => {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + " years ago";
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + " months ago";
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + " days ago";
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + " hours ago";
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + " minutes ago";
  return Math.floor(seconds) + " seconds ago";
};

const getStatusColor = (status: ComplianceCheckResult['status']) => {
  switch (status) {
    case 'PASS':
      return { color: 'success', label: 'Pass' };
    case 'FAIL':
      return { color: 'error', label: 'Fail' };
    case 'WARN':
      return { color: 'warning', label: 'Warning' };
    case 'PENDING':
      return { color: 'info', label: 'Pending' };
    default:
      return { color: 'default', label: 'Unknown' };
  }
};

// --- Components ---

interface StatusCardProps {
  title: string;
  value: number | string;
  color: 'primary' | 'success' | 'error' | 'warning';
}

const StatusCard: React.FC<StatusCardProps> = ({ title, value, color }) => (
  <Paper sx={{ p: 2, textAlign: 'center', borderLeft: `5px solid`, borderColor: `${color}.main` }}>
    <Typography variant="h5" component="div">
      {value}
    </Typography>
    <Typography variant="body2" color="text.secondary">
      {title}
    </Typography>
  </Paper>
);

const ComplianceOracleView: React.FC = () => {
  const [results, setResults] = useState<ComplianceCheckResult[]>([]);
  const [status, setStatus] = useState<OracleStatus>(getInitialStatus);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runComplianceCheck = useCallback(async () => {
    setLoading(true);
    setError(null);
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    try {
      const newResults = generateMockResults();
      setResults(newResults);

      const newStatus: OracleStatus = {
        lastRun: Date.now(),
        totalChecks: newResults.length,
        passCount: newResults.filter(r => r.status === 'PASS').length,
        failCount: newResults.filter(r => r.status === 'FAIL').length,
        warningCount: newResults.filter(r => r.status === 'WARN').length,
      };
      setStatus(newStatus);
    } catch (e) {
      setError("Failed to fetch compliance data. Check connectivity.");
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    runComplianceCheck();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRerun = () => {
    runComplianceCheck();
  };

  const overallStatusColor = status.failCount > 0 ? 'error' : status.warningCount > 0 ? 'warning' : 'success';

  return (
    <Box sx={{ p: 4, maxWidth: 1400, mx: 'auto' }}>
      <Typography variant="h3" gutterBottom color="primary">
        Compliance Oracle Dashboard
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 3 }}>
        Real-time monitoring and validation against established governance policies.
      </Typography>

      {/* Header Controls and Summary */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={9}>
          <Paper sx={{ p: 2, display: 'flex', alignItems: 'center', height: '100%' }}>
            <Typography variant="h6" sx={{ mr: 2 }}>
              Overall Compliance:
            </Typography>
            <Chip
              label={status.failCount > 0 ? "Non-Compliant" : status.warningCount > 0 ? "Needs Review" : "Fully Compliant"}
              color={overallStatusColor}
              variant="outlined"
              size="large"
            />
            <Typography variant="body1" sx={{ ml: 3 }}>
              Last Checked: {formatTimeAgo(status.lastRun)}
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={3} sx={{ display: 'flex', alignItems: 'stretch' }}>
          <Button
            variant="contained"
            color="primary"
            onClick={handleRerun}
            disabled={loading}
            fullWidth
            sx={{ height: '100%', minHeight: 56 }}
          >
            {loading ? (
              <CircularProgress size={24} sx={{ color: 'white' }} />
            ) : (
              'Rerun Checks Now'
            )}
          </Button>
        </Grid>
      </Grid>

      {/* Status Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatusCard title="Total Rules Scanned" value={status.totalChecks} color="primary" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatusCard title="Passing Checks" value={status.passCount} color="success" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatusCard title="Warning Findings" value={status.warningCount} color="warning" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatusCard title="Failing Checks" value={status.failCount} color="error" />
        </Grid>
      </Grid>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Detailed Results Table */}
      <Paper sx={{ width: '100%', overflow: 'hidden' }}>
        <Typography variant="h5" sx={{ p: 2 }}>
          Detailed Compliance Findings
        </Typography>
        {loading && results.length === 0 ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <CircularProgress sx={{ mb: 2 }} />
            <Typography>Running {MOCK_RULES.length} compliance checks...</Typography>
          </Box>
        ) : (
          <TableContainer>
            <Table stickyHeader aria-label="compliance results table">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>Rule Name</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Details</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }} align="right">Last Checked</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {results.map((row) => {
                  const { color, label } = getStatusColor(row.status);
                  return (
                    <TableRow
                      key={row.id}
                      hover
                      sx={{ '&:last-child td': { border: 0 } }}
                    >
                      <TableCell component="th" scope="row">
                        {row.ruleName}
                      </TableCell>
                      <TableCell>
                        <Chip label={label} color={color} variant="outlined" size="small" />
                      </TableCell>
                      <TableCell>{row.details}</TableCell>
                      <TableCell align="right">
                        {formatTimeAgo(row.timestamp)}
                      </TableCell>
                    </TableRow>
                  );
                })}
                {results.length === 0 && !loading && (
                    <TableRow>
                        <TableCell colSpan={4} align="center">
                            No checks have been run yet. Click 'Rerun Checks Now'.
                        </TableCell>
                    </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>
    </Box>
  );
};

export default ComplianceOracleView;