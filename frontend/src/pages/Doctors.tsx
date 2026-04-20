import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  TextField,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  IconButton,
  Tooltip,
  Chip,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  AccessTime as TimeIcon,
} from '@mui/icons-material';
import ConfirmDialog from '../components/ConfirmDialog';
import type { Doctor } from '../types';
import api from '../lib/api';

const Doctors: React.FC = () => {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [formData, setFormData] = useState<Partial<Doctor>>({
    firstName: '',
    lastName: '',
    specialization: '',
    department: '',
    phone: '',
    email: '',
    availability: '',
  });

  const filteredDoctors = Array.isArray(doctors) ? doctors.filter(
    (d) =>
      `${d.firstName} ${d.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (d.doctorId && d.doctorId.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (d.specialization && d.specialization.toLowerCase().includes(searchQuery.toLowerCase()))
  ) : [];

  const fetchDoctors = React.useCallback(async () => {
    try {
      const res = await api.get('/doctors');
      setDoctors(res.data);
    } catch (error) {
      console.error('Failed to fetch doctors:', error);
    }
  }, []);

  React.useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors]);

  const handleOpenForm = (doctor?: Doctor) => {
    if (doctor) {
      setSelectedDoctor(doctor);
      setFormData(doctor);
    } else {
      setSelectedDoctor(null);
      setFormData({
        firstName: '',
        lastName: '',
        specialization: '',
        department: '',
        phone: '',
        email: '',
        availability: '',
      });
    }
    setFormOpen(true);
  };

  const handleSave = async () => {
    try {
      if (selectedDoctor) {
        // Update
        const res = await api.put(`/doctors/${selectedDoctor.id}`, formData);
        setDoctors(doctors.map((d) => (d.id === selectedDoctor.id ? res.data : d)));
      } else {
        // Create
        const res = await api.post('/doctors', formData);
        setDoctors([...doctors, res.data]);
      }
      setFormOpen(false);
    } catch (error) {
      console.error('Failed to save doctor:', error);
      alert('Error saving doctor. Check console for details.');
    }
  };

  const handleDelete = async () => {
    try {
      if (selectedDoctor) {
        await api.delete(`/doctors/${selectedDoctor.id}`);
        setDoctors(doctors.filter((d) => d.id !== selectedDoctor.id));
      }
      setDeleteOpen(false);
      setSelectedDoctor(null);
    } catch (error) {
      console.error('Failed to delete doctor:', error);
      alert('Failed to delete doctor. Ensure there are no related records locking it.');
    }
  };

  const getSpecializationColor = (spec: string) => {
    const colors: Record<string, string> = {
      'General Medicine': '#4361EE',
      'Pediatrics': '#2DC653',
      'Surgery': '#EF233C',
      'Obstetrics & Gynecology': '#7209B7',
    };
    return colors[spec] || '#6B7280';
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
            Doctors
          </Typography>
          <Typography variant="subtitle1">Manage doctor records</Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenForm()}>
          Add Doctor
        </Button>
      </Box>

      {/* Search */}
      <TextField
        fullWidth
        placeholder="Search doctors by name, ID, or specialization..."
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

      {/* Doctor Cards */}
      <Grid container spacing={3}>
        {filteredDoctors.map((doctor) => (
          <Grid size={{ xs: 12, sm: 6, md: 4 }} key={doctor.id}>
            <Card
              sx={{
                height: '100%',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' },
              }}
            >
              <CardContent sx={{ p: 2.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1.05rem' }}>
                      {doctor.firstName} {doctor.lastName}
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      ID: {doctor.doctorId}
                    </Typography>
                  </Box>
                  <Chip
                    label={doctor.specialization}
                    size="small"
                    sx={{
                      backgroundColor: `${getSpecializationColor(doctor.specialization)}15`,
                      color: getSpecializationColor(doctor.specialization),
                      fontWeight: 600,
                      fontSize: '0.7rem',
                    }}
                  />
                </Box>

                <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <PhoneIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                    <Typography variant="body2">{doctor.phone}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <EmailIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                    <Typography variant="body2">{doctor.email}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <TimeIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                    <Typography variant="body2">Available: {doctor.availability}</Typography>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2, pt: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Dept: {doctor.department}
                  </Typography>
                  <Box>
                    <Tooltip title="Edit">
                      <IconButton size="small" onClick={() => handleOpenForm(doctor)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton size="small" sx={{ color: 'error.main' }} onClick={() => { setSelectedDoctor(doctor); setDeleteOpen(true); }}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Add/Edit Dialog */}
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>
          {selectedDoctor ? 'Edit Doctor' : 'Add New Doctor'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField fullWidth label="First Name" value={formData.firstName || ''} onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField fullWidth label="Last Name" value={formData.lastName || ''} onChange={(e) => setFormData({ ...formData, lastName: e.target.value })} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField fullWidth select label="Specialization" value={formData.specialization || ''} onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}>
                <MenuItem value="General Medicine">General Medicine</MenuItem>
                <MenuItem value="Pediatrics">Pediatrics</MenuItem>
                <MenuItem value="Surgery">Surgery</MenuItem>
                <MenuItem value="Obstetrics & Gynecology">Obstetrics & Gynecology</MenuItem>
                <MenuItem value="Cardiology">Cardiology</MenuItem>
                <MenuItem value="Dermatology">Dermatology</MenuItem>
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField fullWidth label="Department" value={formData.department || ''} onChange={(e) => setFormData({ ...formData, department: e.target.value })} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField fullWidth label="Phone" value={formData.phone || ''} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField fullWidth label="Email" value={formData.email || ''} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField fullWidth label="Availability" value={formData.availability || ''} onChange={(e) => setFormData({ ...formData, availability: e.target.value })} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setFormOpen(false)} variant="outlined" color="inherit">Cancel</Button>
          <Button onClick={handleSave} variant="contained">{selectedDoctor ? 'Update' : 'Add Doctor'}</Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete Doctor"
        message={`Are you sure you want to delete ${selectedDoctor?.firstName} ${selectedDoctor?.lastName}?`}
      />
    </Box>
  );
};

export default Doctors;
