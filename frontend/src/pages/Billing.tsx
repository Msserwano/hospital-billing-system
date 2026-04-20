import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  TextField,
  MenuItem,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Tooltip,
  Divider,
  Chip,
} from '@mui/material';
import {
  Medication as PharmacyIcon,
  MedicalServices as ServicesIcon,
  Delete as DeleteIcon,
  Receipt as ReceiptIcon,
} from '@mui/icons-material';
import type { Patient, Service, PharmacyItem } from '../types';
import api from '../lib/api';

const Billing: React.FC = () => {
  const [selectedPatient, setSelectedPatient] = useState('');
  const [selectedService, setSelectedService] = useState('');
  const [selectedPharmacyItem, setSelectedPharmacyItem] = useState('');
  const [billItems, setBillItems] = useState<any[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [pharmacyItems, setPharmacyItems] = useState<PharmacyItem[]>([]);

  const fetchData = React.useCallback(async () => {
    try {
      const [pRes, sRes, phRes] = await Promise.all([
        api.get('/patients'),
        api.get('/services'),
        api.get('/pharmacy')
      ]);
      setPatients(pRes.data);
      setServices(sRes.data);
      setPharmacyItems(phRes.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    }
  }, []);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  const subtotal = billItems.reduce((sum, item) => sum + item.total, 0);
  const tax = subtotal * 0.18;
  const total = subtotal + tax;

  const handleAddService = () => {
    const service = services.find((s) => s.id === selectedService);
    if (!service) return;

    const existingIndex = billItems.findIndex((item) => item.serviceId === service.id);
    if (existingIndex !== -1) {
      const updated = [...billItems];
      updated[existingIndex].quantity += 1;
      updated[existingIndex].total = updated[existingIndex].quantity * updated[existingIndex].price;
      setBillItems(updated);
    } else {
      const newItem = {
        id: `srv-${Date.now()}`,
        serviceId: service.id,
        name: service.name,
        type: 'service',
        quantity: 1,
        price: service.price,
        total: service.price,
      };
      setBillItems([...billItems, newItem]);
    }
    setSelectedService('');
  };

  const handleAddPharmacyItem = () => {
    const item = pharmacyItems.find((p) => p.id === selectedPharmacyItem);
    if (!item || item.stock <= 0) return;

    const existingIndex = billItems.findIndex((bi) => bi.pharmacyId === item.id);
    if (existingIndex !== -1) {
      const updated = [...billItems];
      if (updated[existingIndex].quantity < item.stock) {
        updated[existingIndex].quantity += 1;
        updated[existingIndex].total = updated[existingIndex].quantity * updated[existingIndex].price;
        setBillItems(updated);
      } else {
        alert('Insufficient stock!');
      }
    } else {
      const newItem = {
        id: `phm-${Date.now()}`,
        pharmacyId: item.id,
        name: item.name,
        type: 'pharmacy',
        quantity: 1,
        price: item.price,
        total: item.price,
      };
      setBillItems([...billItems, newItem]);
    }
    setSelectedPharmacyItem('');
  };

  const handleRemoveItem = (id: string) => {
    setBillItems(billItems.filter((item) => item.id !== id));
  };

  const handleGenerateInvoice = async () => {
    try {
      if (!selectedPatient || billItems.length === 0) return;
      
      const payload = {
        patientId: selectedPatient,
        subtotal,
        tax,
        total,
        items: billItems.map((item) => ({
          serviceId: item.serviceId || null,
          pharmacyId: item.pharmacyId || null,
          quantity: item.quantity,
          price: item.price,
          total: item.total
        }))
      };
      
      await api.post('/bills', payload);
      alert(`Success! Invoice generated for ${patients.find((p) => p.id === selectedPatient)?.firstName || 'the patient'}.\n\nYou can view and manage it in the "Invoices" section.`);
      setBillItems([]);
      setSelectedPatient('');
    } catch (error) {
      console.error('Failed to generate bill:', error);
      alert('Error generating bill. Check console for details.');
    }
  };

  const formatCurrency = (amount: number) => `UGX ${amount.toLocaleString()}`;

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>Create Bill</Typography>
        <Typography variant="subtitle1">Generate invoices for patient services</Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Left Column - Form */}
        <Grid size={{ xs: 12, md: 8 }}>
          {/* Patient Selection */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>Patient Information</Typography>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Select Patient</Typography>
              <TextField
                fullWidth
                select
                value={selectedPatient}
                onChange={(e) => setSelectedPatient(e.target.value)}
                placeholder="Choose a patient..."
              >
                <MenuItem value="">Choose a patient...</MenuItem>
                {patients.map((p) => (
                  <MenuItem key={p.id} value={p.id}>
                    {p.firstName} {p.lastName} ({p.patientId})
                  </MenuItem>
                ))}
              </TextField>
            </CardContent>
          </Card>

          {/* Add Items (Services or Pharmacy) */}
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <ServicesIcon fontSize="small" color="primary" /> Add Services
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <TextField
                      fullWidth
                      select
                      size="small"
                      value={selectedService}
                      onChange={(e) => setSelectedService(e.target.value)}
                    >
                      <MenuItem value="">Choose service...</MenuItem>
                      {services.map((s) => (
                        <MenuItem key={s.id} value={s.id}>
                          {s.name} - {formatCurrency(s.price)}
                        </MenuItem>
                      ))}
                    </TextField>
                    <Button
                      variant="contained"
                      onClick={handleAddService}
                      disabled={!selectedService}
                    >
                      Add
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <PharmacyIcon fontSize="small" color="secondary" /> Add Medicine
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <TextField
                      fullWidth
                      select
                      size="small"
                      value={selectedPharmacyItem}
                      onChange={(e) => setSelectedPharmacyItem(e.target.value)}
                    >
                      <MenuItem value="">Choose drug...</MenuItem>
                      {pharmacyItems.map((p) => (
                        <MenuItem key={p.id} value={p.id} disabled={p.stock <= 0}>
                          {p.name} ({p.stock} left) - {formatCurrency(p.price)}
                        </MenuItem>
                      ))}
                    </TextField>
                    <Button
                      variant="contained"
                      color="secondary"
                      onClick={handleAddPharmacyItem}
                      disabled={!selectedPharmacyItem}
                    >
                      Add
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Bill Items */}
          {billItems.length > 0 && (
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>Bill Items</Typography>
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Item Description</TableCell>
                        <TableCell align="center">Type</TableCell>
                        <TableCell align="center">Qty</TableCell>
                        <TableCell align="right">Price</TableCell>
                        <TableCell align="right">Total</TableCell>
                        <TableCell align="center">Action</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {billItems.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell sx={{ fontWeight: 500 }}>{item.name}</TableCell>
                          <TableCell align="center">
                            <Chip 
                              label={item.type === 'service' ? 'Service' : 'Drug'} 
                              size="small" 
                              color={item.type === 'service' ? 'primary' : 'secondary'} 
                              variant="outlined" 
                            />
                          </TableCell>
                          <TableCell align="center">{item.quantity}</TableCell>
                          <TableCell align="right">{item.price.toLocaleString()}</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 600 }}>{item.total.toLocaleString()}</TableCell>
                          <TableCell align="center">
                            <Tooltip title="Remove">
                              <IconButton size="small" sx={{ color: 'error.main' }} onClick={() => handleRemoveItem(item.id)}>
                                <DeleteIcon fontSize="small" />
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
          )}
        </Grid>

        {/* Right Column - Summary */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ position: { md: 'sticky' }, top: { md: 24 } }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>Bill Summary</Typography>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>Subtotal:</Typography>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>{formatCurrency(subtotal)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>Tax (18%):</Typography>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>{formatCurrency(tax)}</Typography>
              </Box>
              <Divider sx={{ mb: 2 }} />
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                <Typography variant="body1" sx={{ fontWeight: 600 }}>Total:</Typography>
                <Typography variant="h6" sx={{ fontWeight: 700, color: 'primary.main' }}>
                  {formatCurrency(total)}
                </Typography>
              </Box>
              <Button
                fullWidth
                variant="contained"
                startIcon={<ReceiptIcon />}
                onClick={handleGenerateInvoice}
                disabled={!selectedPatient || billItems.length === 0}
                sx={{ py: 1.2 }}
              >
                Generate Invoice
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Billing;
