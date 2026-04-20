import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  TextField,
  MenuItem,
} from '@mui/material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  BarChart,
  Bar,
} from 'recharts';
import { revenueData as mockRevenueData, departmentRevenueData as mockDeptData } from '../data/mockData';
import api from '../lib/api';


const COLORS = ['#4361EE', '#2DC653', '#F77F00', '#7209B7', '#EF233C'];

const Reports: React.FC = () => {
  const [reportData, setReportData] = useState<any>(null);
  const [period, setPeriod] = useState('monthly');

  const fetchReportData = React.useCallback(async () => {
    try {
      const res = await api.get(`/reports?period=${period}`);
      setReportData(res.data);
    } catch (error) {
      console.error('Failed to fetch reports:', error);
    }
  }, [period]);

  React.useEffect(() => {
    fetchReportData();
  }, [fetchReportData]);

  const totalRevenue = reportData?.totalRevenue || 0;
  const totalCollected = reportData?.totalCollected || 0;
  const collectionRate = reportData?.collectionRate || '0';

  const invoiceStatusData = [
    { name: 'Paid', value: reportData?.invoiceStatus?.paid || 0 },
    { name: 'Pending', value: reportData?.invoiceStatus?.pending || 0 },
    { name: 'Overdue', value: reportData?.invoiceStatus?.overdue || 0 },
  ];

  const formatYAxis = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(0)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
    return value.toString();
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>Reports</Typography>
          <Typography variant="subtitle1">Financial reports and analytics</Typography>
        </Box>
        <TextField
          select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          size="small"
          sx={{ minWidth: 150 }}
        >
          <MenuItem value="weekly">Weekly</MenuItem>
          <MenuItem value="monthly">Monthly</MenuItem>
          <MenuItem value="yearly">Yearly</MenuItem>
        </TextField>
      </Box>

      {/* Summary Stats */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card>
            <CardContent sx={{ py: 2 }}>
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 0.5 }}>Total Revenue</Typography>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>UGX {totalRevenue.toLocaleString()}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card>
            <CardContent sx={{ py: 2 }}>
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 0.5 }}>Total Collected</Typography>
              <Typography variant="h5" sx={{ fontWeight: 700, color: 'success.main' }}>UGX {totalCollected.toLocaleString()}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card>
            <CardContent sx={{ py: 2 }}>
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 0.5 }}>Collection Rate</Typography>
              <Typography variant="h5" sx={{ fontWeight: 700, color: 'primary.main' }}>{collectionRate}%</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Revenue Trend Chart */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>Revenue Trend</Typography>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={reportData?.revenueData?.length > 0 ? reportData.revenueData : mockRevenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tickFormatter={formatYAxis} tick={{ fontSize: 12 }} />
              <Tooltip
                formatter={(value) => [`UGX ${Number(value).toLocaleString()}`, '']}
                contentStyle={{ borderRadius: 8, border: '1px solid #E5E7EB' }}
              />
              <Line type="monotone" dataKey="revenue" stroke="#4361EE" strokeWidth={3} dot={{ r: 5 }} name="Revenue" />
              <Line type="monotone" dataKey="expenses" stroke="#EF233C" strokeWidth={3} dot={{ r: 5 }} name="Expenses" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Grid container spacing={3}>
        {/* Department Revenue */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>Revenue by Department</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={reportData?.departmentRevenueData?.length > 0 ? reportData.departmentRevenueData : mockDeptData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {(reportData?.departmentRevenueData?.length > 0 ? reportData.departmentRevenueData : mockDeptData).map((_entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend />
                  <Tooltip formatter={(value) => [`UGX ${Number(value).toLocaleString()}`, '']} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Invoice Status */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>Invoice Status</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={invoiceStatusData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E5E7EB' }} />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {invoiceStatusData.map((_entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Reports;
