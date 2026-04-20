import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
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
  TextField,
  MenuItem,
  IconButton,
  Tooltip,
  Grid,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  MedicalServices as CategoryIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import ConfirmDialog from '../components/ConfirmDialog';
import type { Service } from '../types';
import api from '../lib/api';

const Services: React.FC = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [formData, setFormData] = useState<Partial<Service>>({
    name: '',
    description: '',
    category: '',
    price: 0,
  });
  const [deleteOpen, setDeleteOpen] = useState(false);

  const categories = [...new Set(services.map((s) => s.category))];

  const fetchServices = React.useCallback(async () => {
    try {
      const res = await api.get('/services');
      setServices(res.data);
    } catch (error) {
      console.error('Failed to fetch services:', error);
    }
  }, []);

  React.useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const handleOpenForm = (service?: Service) => {
    if (service) {
      setSelectedService(service);
      setFormData(service);
    } else {
      setSelectedService(null);
      setFormData({ name: '', description: '', category: '', price: 0 });
    }
    setFormOpen(true);
  };

  const handleSave = async () => {
    try {
      const payload = {
        name: formData.name,
        description: formData.description,
        category: formData.category,
        price: formData.price,
      };

      if (selectedService) {
        const res = await api.put(`/services/${selectedService.id}`, payload);
        setServices(services.map((s) => (s.id === selectedService.id ? res.data : s)));
      } else {
        const res = await api.post('/services', payload);
        setServices([...services, res.data]);
      }
      setFormOpen(false);
    } catch (error) {
      console.error('Failed to save service:', error);
      alert('Error saving service.');
    }
  };

  const handleDelete = async () => {
    try {
      if (selectedService) {
        await api.delete(`/services/${selectedService.id}`);
        setServices(services.filter((s) => s.id !== selectedService.id));
      }
      setDeleteOpen(false);
      setSelectedService(null);
    } catch (error) {
      console.error('Failed to delete service:', error);
      alert('Failed to delete service.');
    }
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>Medical Services</Typography>
          <Typography variant="subtitle1">Manage hospital services and pricing</Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenForm()}>
          Add Service
        </Button>
      </Box>

      {/* Services by Category */}
      {categories.map((category) => (
        <Card key={category} sx={{ mb: 3 }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <CategoryIcon sx={{ color: 'primary.main' }} />
              <Typography variant="h6" sx={{ fontWeight: 600 }}>{category}</Typography>
            </Box>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Service ID</TableCell>
                    <TableCell>Service Name</TableCell>
                    <TableCell>Description</TableCell>
                    <TableCell align="right">Price (UGX)</TableCell>
                    <TableCell align="center">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {services
                    .filter((s) => s.category === category)
                    .map((service) => (
                      <TableRow key={service.id} hover>
                        <TableCell sx={{ fontWeight: 600 }}>{service.serviceId}</TableCell>
                        <TableCell>{service.name}</TableCell>
                        <TableCell sx={{ color: 'text.secondary' }}>{service.description}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600 }}>
                          {service.price.toLocaleString()}
                        </TableCell>
                        <TableCell align="center">
                          <Tooltip title="Edit">
                            <IconButton size="small" onClick={() => handleOpenForm(service)}>
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete">
                            <IconButton size="small" sx={{ color: 'error.main' }} onClick={() => { setSelectedService(service); setDeleteOpen(true); }}>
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
      ))}

      {/* Add/Edit Dialog */}
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>
          {selectedService ? 'Edit Service' : 'Add New Service'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid size={{ xs: 12 }}>
              <TextField fullWidth label="Service Name" value={formData.name || ''} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField fullWidth label="Description" multiline rows={2} value={formData.description || ''} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField fullWidth select label="Category" value={formData.category || ''} onChange={(e) => setFormData({ ...formData, category: e.target.value })}>
                <MenuItem value="Consultation">Consultation</MenuItem>
                <MenuItem value="Laboratory">Laboratory</MenuItem>
                <MenuItem value="Radiology">Radiology</MenuItem>
                <MenuItem value="Cardiology">Cardiology</MenuItem>
                <MenuItem value="Surgery">Surgery</MenuItem>
                <MenuItem value="Pharmacy">Pharmacy</MenuItem>
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField fullWidth label="Price (UGX)" type="number" value={formData.price || ''} onChange={(e) => setFormData({ ...formData, price: parseInt(e.target.value) })} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setFormOpen(false)} variant="outlined" color="inherit">Cancel</Button>
          <Button onClick={handleSave} variant="contained">{selectedService ? 'Update' : 'Add Service'}</Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog 
        open={deleteOpen} 
        onClose={() => setDeleteOpen(false)} 
        onConfirm={handleDelete} 
        title="Delete Service" 
        message={`Are you sure you want to delete the service "${selectedService?.name}"?`} 
      />
    </Box>
  );
};

export default Services;
