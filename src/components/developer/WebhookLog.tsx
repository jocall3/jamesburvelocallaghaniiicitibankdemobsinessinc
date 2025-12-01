```tsx
import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Accordion, AccordionSummary, AccordionDetails, IconButton } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import { styled } from '@mui/system';
import { fetchWebhookLogs } from '../../api/webhookLogs'; // Assuming this path

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  backgroundColor: theme.palette.grey[200],
  fontWeight: 'bold',
}));

interface WebhookLogEntry {
  id: number;
  timestamp: string;
  endpoint: string;
  httpStatus: number;
  requestBody: string;
  responseBody: string;
  headers: string;
  payloadType: string;
  iso20022Message: any; // Changed to any as the structure varies
}

const WebhookLog: React.FC = () => {
  const [logs, setLogs] = useState<WebhookLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [showRequest, setShowRequest] = useState<boolean>(false);
  const [showResponse, setShowResponse] = useState<boolean>(false);

  useEffect(() => {
    const loadLogs = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchWebhookLogs();
        setLogs(data);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch logs');
      } finally {
        setLoading(false);
      }
    };

    loadLogs();
  }, []);

  const handleExpandClick = (id: number) => {
    setExpandedId(expandedId === id ? null : id);
  };


  if (loading) {
    return <Typography>Loading webhook logs...</Typography>;
  }

  if (error) {
    return <Typography color="error">Error loading logs: {error}</Typography>;
  }

  return (
    <Box sx={{ width: '100%' }}>
      <Typography variant="h5" gutterBottom>
        Webhook Logs
      </Typography>
      <TableContainer component={Paper}>
        <Table sx={{ minWidth: 650 }} aria-label="webhook logs table">
          <TableHead>
            <TableRow>
              <StyledTableCell>Timestamp</StyledTableCell>
              <StyledTableCell>Endpoint</StyledTableCell>
              <StyledTableCell>Status</StyledTableCell>
              <StyledTableCell>Payload Type</StyledTableCell>
              <StyledTableCell align="center">Details</StyledTableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {logs.map((log) => (
              <TableRow key={log.id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                <TableCell component="th" scope="row">
                  {format(new Date(log.timestamp), 'yyyy-MM-dd HH:mm:ss')}
                </TableCell>
                <TableCell>{log.endpoint}</TableCell>
                <TableCell>{log.httpStatus}</TableCell>
                <TableCell>{log.payloadType}</TableCell>
                <TableCell align="center">
                  <IconButton
                    aria-label="expand row"
                    size="small"
                    onClick={() => handleExpandClick(log.id)}
                  >
                    <ExpandMoreIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      {logs.map((log) => (
        <Accordion key={`accordion-${log.id}`} expanded={expandedId === log.id} onChange={() => handleExpandClick(log.id)}>
          <AccordionSummary
            expandIcon={<ExpandMoreIcon />}
            aria-controls={`panel-${log.id}-content`}
            id={`panel-${log.id}-header`}
          >
            <Typography sx={{ width: '33%', flexShrink: 0 }}>Details for Log ID: {log.id}</Typography>
            <Typography sx={{ color: 'text.secondary' }}>{format(new Date(log.timestamp), 'yyyy-MM-dd HH:mm:ss')}</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Typography variant="subtitle2">Headers:</Typography>
            <pre style={{backgroundColor: '#f0f0f0', padding: '10px', overflowX: 'auto'}}>{JSON.stringify(JSON.parse(log.headers || "{}"), null, 2)}</pre>

            <Typography variant="subtitle2">Request Body:</Typography>
            <pre style={{backgroundColor: '#f0f0f0', padding: '10px', overflowX: 'auto'}}>{JSON.stringify(JSON.parse(log.requestBody || "{}"), null, 2)}</pre>

            <Typography variant="subtitle2">Response Body:</Typography>
            <pre style={{backgroundColor: '#f0f0f0', padding: '10px', overflowX: 'auto'}}>{JSON.stringify(JSON.parse(log.responseBody || "{}"), null, 2)}</pre>

            <Typography variant="subtitle2">ISO 20022 Message (Parsed):</Typography>
            <pre style={{backgroundColor: '#f0f0f0', padding: '10px', overflowX: 'auto'}}>{JSON.stringify(log.iso20022Message, null, 2)}</pre>

          </AccordionDetails>
        </Accordion>
      ))}
    </Box>
  );
};

export default WebhookLog;
```