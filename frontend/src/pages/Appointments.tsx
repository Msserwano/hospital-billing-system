import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Grid,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import StatusChip from '../components/StatusChip';
import ConfirmDialog from '../components/ConfirmDialog';
import type { Appointment, Patient, Doctor } from '../types';
import api from '../lib/api';

const Appointments: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [formData, setFormData] = useState<Partial<Appointment>>({
    patientId: '',
    doctorId: '',
    date: '',
    time: '',
    status: 'Scheduled',
    notes: '',
  });

  const filteredAppointments = Array.isArray(appointments) ? appointments.filter(
    (a) =>
      (a.patientName && a.patientName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (a.doctorName && a.doctorName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (a.appointmentId && a.appointmentId.toLowerCase().includes(searchQuery.toLowerCase()))
  ) : [];

  const fetchData = React.useCallback(async () => {
    try {
      const [aptRes, pRes, dRes] = await Promise.all([
        api.get('/appointments'),
        api.get('/patients'),
        api.get('/doctors')
      ]);
      setAppointments(aptRes.data);
      setPatients(pRes.data);
      setDoctors(dRes.data);
    } catch (error) {
      console.error('Failed to fetch appointment data:', error);
    }
  }, []);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleOpenForm = (appointment?: Appointment) => {
    if (appointment) {
      setSelectedAppointment(appointment);
      // Ensure date is formatted as YYYY-MM-DD for the input[type="date"] field
      const formattedDate = appointment.date ? new Date(appointment.date).toISOString().split('T')[0] : '';
      setFormData({ ...appointment, date: formattedDate });
    } else {
      setSelectedAppointment(null);
      setFormData({ patientId: '', doctorId: '', date: '', time: '', status: 'Scheduled', notes: '' });
    }
    setFormOpen(true);
  };

  const handleSave = async () => {
    try {
      const payload = {
        patientId: formData.patientId,
        doctorId: formData.doctorId,
        date: formData.date,
        time: formData.time,
        status: formData.status,
        notes: formData.notes,
      };

      if (selectedAppointment) {
        await api.put(`/appointments/${selectedAppointment.id}`, payload);
        // We might want to re-fetch to get the nested patient/doctor names back properly
        await fetchData();
      } else {
        await api.post('/appointments', payload);
        await fetchData();
      }
      setFormOpen(false);
    } catch (error) {
      console.error('Failed to save appointment:', error);
      alert('Error saving appointment. Check console for details.');
    }
  };

  const handleDelete = async () => {
    try {
      if (selectedAppointment) {
        await api.delete(`/appointments/${selectedAppointment.id}`);
        setAppointments(appointments.filter((a) => a.id !== selectedAppointment.id));
      }
      setDeleteOpen(false);
      setSelectedAppointment(null);
    } catch (error) {
      console.error('Failed to delete appointment:', error);
      alert('Failed to delete appointment.');
    }
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>Appointments</Typography>
          <Typography variant="subtitle1">Manage appointment schedules</Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenForm()}>
          Schedule Appointment
        </Button>
      </Box>

      {/* Search */}
      <TextField
        fullWidth
        placeholder="Search by patient, doctor, or appointment ID..."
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

      {/* Table */}
      <Card>
        <CardContent sx={{ p: 0 }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Apt ID</TableCell>
                  <TableCell>Patient</TableCell>
                  <TableCell>Doctor</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Time</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Notes</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredAppointments.map((apt) => (
                  <TableRow key={apt.id} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{apt.appointmentId}</TableCell>
                    <TableCell>{apt.patient ? `${apt.patient.firstName} ${apt.patient.lastName}` : apt.patientName}</TableCell>
                    <TableCell>{apt.doctor ? `${apt.doctor.firstName} ${apt.doctor.lastName}` : apt.doctorName}</TableCell>
                    <TableCell>{apt.date ? new Date(apt.date).toLocaleDateString() : ''}</TableCell>
                    <TableCell>{apt.time}</TableCell>
                    <TableCell><StatusChip status={apt.status} /></TableCell>
                    <TableCell sx={{ color: 'text.secondary', maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{apt.notes}</TableCell>
                    <TableCell align="center">
                      <Tooltip title="Edit">
                        <IconButton size="small" onClick={() => handleOpenForm(apt)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton size="small" sx={{ color: 'error.main' }} onClick={() => { setSelectedAppointment(apt); setDeleteOpen(true); }}>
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

      {/* Form Dialog */}
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>
          {selectedAppointment ? 'Edit Appointment' : 'Schedule Appointment'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid size={{ xs: 12 }}>
              <TextField fullWidth select label="Patient" value={formData.patientId || ''} onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}>
                {patients.map((p) => (
                  <MenuItem key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.patientId})</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField fullWidth select label="Doctor" value={formData.doctorId || ''} onChange={(e) => setFormData({ ...formData, doctorId: e.target.value })}>
                {doctors.map((d) => (
                  <MenuItem key={d.id} value={d.id}>{d.firstName} {d.lastName} - {d.specialization}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField fullWidth label="Date" type="date" value={formData.date || ''} onChange={(e) => setFormData({ ...formData, date: e.target.value })} InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField fullWidth label="Time" type="time" value={formData.time || ''} onChange={(e) => setFormData({ ...formData, time: e.target.value })} InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField fullWidth select label="Status" value={formData.status || 'Scheduled'} onChange={(e) => setFormData({ ...formData, status: e.target.value as Appointment['status'] })}>
                <MenuItem value="Scheduled">Scheduled</MenuItem>
                <MenuItem value="Completed">Completed</MenuItem>
                <MenuItem value="Cancelled">Cancelled</MenuItem>
                <MenuItem value="No Show">No Show</MenuItem>
              </TextField>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField fullWidth label="Notes" multiline rows={3} value={formData.notes || ''} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setFormOpen(false)} variant="outlined" color="inherit">Cancel</Button>
          <Button onClick={handleSave} variant="contained">{selectedAppointment ? 'Update' : 'Schedule'}</Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog open={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={handleDelete} title="Delete Appointment" message="Are you sure you want to delete this appointment?" />
    </Box>
  );
};

export default Appointments;
