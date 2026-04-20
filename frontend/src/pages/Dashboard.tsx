import React from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import {
  People as PeopleIcon,
  AttachMoney as MoneyIcon,
  Description as InvoiceIcon,
  TrendingUp as TrendIcon,
} from '@mui/icons-material';
import StatsCard from '../components/StatsCard';
import StatusChip from '../components/StatusChip';
import type { Invoice } from '../types';
import api from '../lib/api';

const formatCurrency = (amount: number): string => {
  if (amount >= 1000000) {
    return `UGX ${(amount / 1000000).toFixed(1)}M`;
  }
  return `UGX ${amount.toLocaleString()}`;
};

const Dashboard: React.FC = () => {
  const [stats, setStats] = React.useState<any>(null);
  const [invoices, setInvoices] = React.useState<Invoice[]>([]);

  const fetchData = React.useCallback(async () => {
    try {
      const [statsRes, invRes] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/invoices')
      ]);
      setStats(statsRes.data);
      setInvoices(invRes.data);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    }
  }, []);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);
  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
          Dashboard
        </Typography>
        <Typography variant="subtitle1">
          Welcome to MediCare Hospital Billing System
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Total Patients"
            value={stats ? stats.totalPatients.toLocaleString() : '...'}
            trend={stats?.patientTrend || '0%'}
            icon={<PeopleIcon />}
            color="#4361EE"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Revenue (Total)"
            value={stats ? formatCurrency(stats.totalRevenue) : '...'}
            trend={stats?.revenueTrend || '0%'}
            icon={<MoneyIcon />}
            color="#2DC653"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Pending Invoices"
            value={stats ? stats.pendingInvoices.toString() : '...'}
            trend={stats?.invoiceTrend || '0%'}
            icon={<InvoiceIcon />}
            color="#F77F00"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Appointments Today"
            value={stats ? stats.appointmentsToday.toString() : '...'}
            trend={stats?.appointmentTrend || '0%'}
            icon={<TrendIcon />}
            color="#7209B7"
          />
        </Grid>
      </Grid>

      {/* Recent Invoices */}
      <Card>
        <CardContent>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
            Recent Invoices
          </Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Invoice ID</TableCell>
                  <TableCell>Patient</TableCell>
                  <TableCell>Amount</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Date</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {Array.isArray(invoices) && invoices.slice(0, 5).map((invoice) => (
                  <TableRow key={invoice.id} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{invoice.invoiceId}</TableCell>
                    <TableCell>
                      {invoice.patient ? `${invoice.patient.firstName} ${invoice.patient.lastName}` : (invoice.patientName || 'N/A')}
                    </TableCell>
                    <TableCell>UGX {Number(invoice.amount).toLocaleString()}</TableCell>
                    <TableCell>
                      <StatusChip status={invoice.status} />
                    </TableCell>
                    <TableCell sx={{ color: 'text.secondary' }}>
                      {invoice.date ? new Date(invoice.date).toLocaleDateString() : 'N/A'}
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

export default Dashboard;
