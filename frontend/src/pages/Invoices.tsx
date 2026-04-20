import React, { useState } from 'react';
import {
  Box,
  Typography,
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
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Search as SearchIcon,
  Visibility as ViewIcon,
  Download as DownloadIcon,
  Print as PrintIcon,
  Receipt as InvoiceIconLg,
  CheckCircle as CheckIcon,
  AccessTime as PendingIcon,
} from '@mui/icons-material';
import StatusChip from '../components/StatusChip';
import type { Invoice } from '../types';
import api from '../lib/api';
import jsPDF from 'jspdf';

const Invoices: React.FC = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchInvoices = React.useCallback(async () => {
    try {
      const res = await api.get('/invoices');
      setInvoices(res.data);
    } catch (error) {
      console.error('Failed to fetch invoices:', error);
    }
  }, []);

  React.useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  const filteredInvoices = Array.isArray(invoices) ? invoices.filter((inv) => {
    const pName = inv.patient ? `${inv.patient.firstName} ${inv.patient.lastName}`.toLowerCase() : '';
    const pId = inv.patient?.patientId?.toLowerCase() || '';
    const invId = inv.invoiceId.toLowerCase();
    const query = searchQuery.toLowerCase();
    
    return invId.includes(query) || pName.includes(query) || pId.includes(query);
  }) : [];

  const totalAmount = Array.isArray(invoices) ? invoices.reduce((sum, inv) => sum + Number(inv.amount), 0) : 0;
  const pendingAmount = Array.isArray(invoices) ? invoices
    .filter((inv) => inv.status !== 'Paid')
    .reduce((sum, inv) => sum + Number(inv.amount), 0) : 0;

  const formatCurrency = (amount: number) => `UGX ${amount.toLocaleString()}`;

  const generateInvoiceDoc = (invoice: Invoice) => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(22);
    doc.setTextColor(40, 40, 40);
    doc.text('MediCare Hospital', 14, 22);
    
    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text('Invoice # ' + invoice.invoiceId, 14, 32);
    doc.text('Issue Date: ' + (invoice.date ? new Date(invoice.date).toLocaleDateString() : new Date().toLocaleDateString()), 14, 38);
    doc.text('Status: ' + invoice.status, 14, 44);
    
    // Patient Info
    doc.setFontSize(14);
    doc.setTextColor(40, 40, 40);
    doc.text('Billed To:', 14, 58);
    
    const pName = invoice.patient ? `${invoice.patient.firstName} ${invoice.patient.lastName}` : 'N/A';
    const pId = invoice.patient?.patientId || 'N/A';

    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text(pName, 14, 65);
    doc.text('Patient ID: ' + pId, 14, 71);
    doc.text('Due Date: ' + (invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : 'N/A'), 14, 77);
    
    // Total Amount
    doc.setDrawColor(200, 200, 200);
    doc.line(14, 85, 196, 85);

    doc.setFontSize(14);
    doc.setTextColor(40, 40, 40);
    doc.text(`Total Amount Due: ${formatCurrency(invoice.amount)}`, 14, 95);
    
    // Footer
    doc.setFontSize(10);
    doc.setTextColor(150, 150, 150);
    doc.text('Thank you for choosing MediCare Hospital.', 14, 280);

    return doc;
  };

  const handleDownloadInvoice = (invoice: Invoice) => {
    const doc = generateInvoiceDoc(invoice);
    doc.save(`Invoice_${invoice.invoiceId}.pdf`);
  };

  const handlePrintInvoice = (invoice: Invoice) => {
    const doc = generateInvoiceDoc(invoice);
    doc.autoPrint();
    window.open(doc.output('bloburl').toString(), '_blank');
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>Invoices</Typography>
        <Typography variant="subtitle1">View and manage all invoices</Typography>
      </Box>

      {/* Stats Row */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card>
            <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 2 }}>
              <Box>
                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 0.5 }}>Total Invoices</Typography>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>{invoices.length}</Typography>
              </Box>
              <InvoiceIconLg sx={{ fontSize: 32, color: 'primary.main' }} />
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card>
            <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 2 }}>
              <Box>
                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 0.5 }}>Total Revenue</Typography>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>{formatCurrency(totalAmount)}</Typography>
              </Box>
              <CheckIcon sx={{ fontSize: 32, color: 'success.main' }} />
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card>
            <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 2 }}>
              <Box>
                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 0.5 }}>Pending Amount</Typography>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>{formatCurrency(pendingAmount)}</Typography>
              </Box>
              <PendingIcon sx={{ fontSize: 32, color: 'warning.main' }} />
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Search */}
      <TextField
        fullWidth
        placeholder="Search invoices by ID, patient name, or patient ID..."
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

      {/* Invoices Table */}
      <Card>
        <CardContent sx={{ p: 0 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, p: 2, pb: 1 }}>All Invoices</Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Invoice ID</TableCell>
                  <TableCell>Patient</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Due Date</TableCell>
                  <TableCell align="right">Amount</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredInvoices.map((invoice) => (
                  <TableRow key={invoice.id} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{invoice.invoiceId}</TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {invoice.patient ? `${invoice.patient.firstName} ${invoice.patient.lastName}` : 'N/A'}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          {invoice.patient?.patientId || 'N/A'}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>{invoice.date ? new Date(invoice.date).toLocaleDateString() : 'N/A'}</TableCell>
                    <TableCell>{invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : 'N/A'}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>{formatCurrency(invoice.amount)}</TableCell>
                    <TableCell><StatusChip status={invoice.status} /></TableCell>
                    <TableCell align="center">
                      <Tooltip title="View">
                        <IconButton size="small"><ViewIcon fontSize="small" /></IconButton>
                      </Tooltip>
                      <Tooltip title="Print Invoice">
                        <IconButton size="small" onClick={() => handlePrintInvoice(invoice)}>
                          <PrintIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Download Invoice">
                        <IconButton size="small" onClick={() => handleDownloadInvoice(invoice)}>
                          <DownloadIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Invoices;
