import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  TextField,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import StatusChip from '../components/StatusChip';
import type { Payment, Invoice } from '../types';
import api from '../lib/api';

const Payments: React.FC = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<Payment>>({
    invoiceId: '',
    amount: 0,
    method: 'Cash',
    reference: '',
  });

  const fetchData = React.useCallback(async () => {
    try {
      const [pRes, iRes] = await Promise.all([
        api.get('/payments'),
        api.get('/invoices')
      ]);
      setPayments(pRes.data);
      setInvoices(iRes.data);
    } catch (error) {
      console.error('Failed to fetch payment data:', error);
    }
  }, []);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredPayments = Array.isArray(payments) ? payments.filter(
    (p) =>
      (p.paymentId && p.paymentId.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (p.patientName && p.patientName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (p.invoiceId && p.invoiceId.toLowerCase().includes(searchQuery.toLowerCase()))
  ) : [];

  const totalReceived = Array.isArray(payments) ? payments
    .filter((p) => p.status === 'Completed')
    .reduce((sum, p) => sum + p.amount, 0) : 0;
  const totalPending = Array.isArray(payments) ? payments
    .filter((p) => p.status === 'Pending')
    .reduce((sum, p) => sum + p.amount, 0) : 0;

  const handleSave = async () => {
    try {
      const res = await api.post('/payments', formData);
      setPayments([...payments, res.data]);
      setFormOpen(false);
      setFormData({ invoiceId: '', amount: 0, method: 'Cash', reference: '' });
      // Refresh invoices so the one we paid drops off the pending list
      const iRes = await api.get('/invoices');
      setInvoices(iRes.data);
    } catch (error) {
      console.error('Failed to save payment:', error);
      alert('Error recording payment. Check console for details.');
    }
  };

  const formatCurrency = (amount: number) => `UGX ${amount.toLocaleString()}`;

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>Payments</Typography>
          <Typography variant="subtitle1">Track and manage payments</Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setFormOpen(true)}>
          Record Payment
        </Button>
      </Box>

      {/* Stats */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Card>
            <CardContent sx={{ py: 2 }}>
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 0.5 }}>Total Received</Typography>
              <Typography variant="h5" sx={{ fontWeight: 700, color: 'success.main' }}>{formatCurrency(totalReceived)}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Card>
            <CardContent sx={{ py: 2 }}>
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 0.5 }}>Pending Payments</Typography>
              <Typography variant="h5" sx={{ fontWeight: 700, color: 'warning.main' }}>{formatCurrency(totalPending)}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Search */}
      <TextField
        fullWidth
        placeholder="Search payments by ID, patient name, or invoice..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        sx={{ mb: 3 }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon sx={{ color: 'text.secondary' }} />
            </InputAdornment>
          ),
        }}
      />

      {/* Payments Table */}
      <Card>
        <CardContent sx={{ p: 0 }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Payment ID</TableCell>
                  <TableCell>Invoice</TableCell>
                  <TableCell>Patient</TableCell>
                  <TableCell align="right">Amount</TableCell>
                  <TableCell>Method</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Reference</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredPayments.map((payment) => (
                  <TableRow key={payment.id} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{payment.paymentId}</TableCell>
                    <TableCell>{payment.invoiceId}</TableCell>
                    <TableCell>{payment.patientName}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>{formatCurrency(payment.amount)}</TableCell>
                    <TableCell>{payment.method}</TableCell>
                    <TableCell>{payment.date}</TableCell>
                    <TableCell sx={{ color: 'text.secondary', fontFamily: 'monospace', fontSize: '0.85rem' }}>{payment.reference}</TableCell>
                    <TableCell><StatusChip status={payment.status} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Record Payment Dialog */}
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>Record Payment</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid size={{ xs: 12 }}>
              <TextField fullWidth select label="Invoice" value={formData.invoiceId || ''} onChange={(e) => {
                const inv = invoices.find((i) => i.id === e.target.value);
                setFormData({ ...formData, invoiceId: e.target.value, amount: inv?.amount || 0 });
              }}>
                {invoices.filter((i) => i.status !== 'Paid').map((inv) => (
                  <MenuItem key={inv.id} value={inv.id}>
                    {inv.invoiceId} - {inv.patientName} ({formatCurrency(inv.amount)})
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField fullWidth label="Amount (UGX)" type="number" value={formData.amount || ''} onChange={(e) => setFormData({ ...formData, amount: parseInt(e.target.value) })} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField fullWidth select label="Payment Method" value={formData.method || 'Cash'} onChange={(e) => setFormData({ ...formData, method: e.target.value as Payment['method'] })}>
                <MenuItem value="Cash">Cash</MenuItem>
                <MenuItem value="Mobile Money">Mobile Money</MenuItem>
                <MenuItem value="Bank Transfer">Bank Transfer</MenuItem>
                <MenuItem value="Card">Card</MenuItem>
                <MenuItem value="Insurance">Insurance</MenuItem>
              </TextField>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField fullWidth label="Reference Number" value={formData.reference || ''} onChange={(e) => setFormData({ ...formData, reference: e.target.value })} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setFormOpen(false)} variant="outlined" color="inherit">Cancel</Button>
          <Button onClick={handleSave} variant="contained">Record Payment</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Payments;
