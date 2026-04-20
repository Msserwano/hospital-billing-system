import React, { useState, useEffect, useCallback } from 'react';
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
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Grid,
  Chip,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import api from '../lib/api';

interface PharmacyItem {
  id: number;
  itemId: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  unit: string;
}

const Pharmacy: React.FC = () => {
  const [items, setItems] = useState<PharmacyItem[]>([]);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [formData, setFormData] = useState<Partial<PharmacyItem>>({
    name: '',
    category: 'Analgesics',
    price: 0,
    stock: 0,
    unit: 'Tablets',
  });
  const [editingId, setEditingId] = useState<number | null>(null);

  const fetchItems = useCallback(async () => {
    try {
      const res = await api.get('/pharmacy');
      setItems(res.data);
    } catch (error) {
      console.error('Failed to fetch items:', error);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const handleOpen = (item?: PharmacyItem) => {
    if (item) {
      setFormData(item);
      setEditingId(item.id);
    } else {
      setFormData({
        name: '',
        category: 'Analgesics',
        price: 0,
        stock: 0,
        unit: 'Tablets',
      });
      setEditingId(null);
    }
    setOpen(true);
  };

  const handleClose = () => setOpen(false);

  const handleSave = async () => {
    try {
      if (editingId) {
        await api.put(`/pharmacy/${editingId}`, formData);
      } else {
        await api.post('/pharmacy', formData);
      }
      fetchItems();
      handleClose();
    } catch (error) {
      console.error('Failed to save item:', error);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await api.delete(`/pharmacy/${id}`);
        fetchItems();
      } catch (error) {
        console.error('Failed to delete item:', error);
      }
    }
  };

  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(search.toLowerCase()) ||
    item.itemId.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
            Pharmacy Inventory
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Manage hospital medicine and drug stock
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpen()}
          sx={{ borderRadius: 2, px: 3, py: 1 }}
        >
          Add Medicine
        </Button>
      </Box>

      <Card sx={{ mb: 4 }}>
        <CardContent>
          <TextField
            fullWidth
            placeholder="Search medicine by name or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: <SearchIcon sx={{ color: 'text.secondary', mr: 1 }} />,
            }}
            sx={{ mb: 0 }}
          />
        </CardContent>
      </Card>

      <TableContainer component={Paper} sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
        <Table>
          <TableHead sx={{ bgcolor: 'rgba(67, 97, 238, 0.03)' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 700 }}>Item ID</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Medicine Name</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Category</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>In Stock</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Price (UGX)</TableCell>
              <TableCell sx={{ fontWeight: 700 }} align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredItems.map((item) => (
              <TableRow key={item.id} hover>
                <TableCell sx={{ fontWeight: 600 }}>{item.itemId}</TableCell>
                <TableCell>{item.name}</TableCell>
                <TableCell>
                  <Chip label={item.category} size="small" variant="outlined" color="primary" />
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography 
                      sx={{ 
                        fontWeight: 600, 
                        color: item.stock <= 10 ? 'error.main' : 'text.primary' 
                      }}
                    >
                      {item.stock}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">{item.unit}</Typography>
                    {item.stock <= 10 && (
                      <Chip label="Low Stock" size="small" color="error" sx={{ height: 20, fontSize: '0.65rem' }} />
                    )}
                  </Box>
                </TableCell>
                <TableCell>{item.price.toLocaleString()}</TableCell>
                <TableCell align="right">
                  <IconButton onClick={() => handleOpen(item)} size="small" color="primary">
                    <EditIcon fontSize="small" />
                  </IconButton>
                  <IconButton onClick={() => handleDelete(item.id)} size="small" color="error">
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>{editingId ? 'Edit Medicine' : 'Add New Medicine'}</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={3} sx={{ mt: 0.5 }}>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="Medicine Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <TextField
                fullWidth
                select
                label="Category"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                {['Analgesics', 'Antibiotics', 'Antivirals', 'Hypertension', 'Diabetes', 'Supplements'].map(cat => (
                  <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 6 }}>
              <TextField
                fullWidth
                label="Unit (e.g., Tablets, Bottles)"
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <TextField
                fullWidth
                type="number"
                label="Price (UGX)"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
              />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <TextField
                fullWidth
                type="number"
                label="Initial Stock"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={handleClose} color="inherit">Cancel</Button>
          <Button onClick={handleSave} variant="contained" sx={{ px: 3 }}>Save Item</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Pharmacy;
