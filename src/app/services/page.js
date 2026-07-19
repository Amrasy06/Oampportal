'use client';
import { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Skeleton from '@mui/material/Skeleton';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import IconButton from '@mui/material/IconButton';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import SpeedIcon from '@mui/icons-material/Speed';

export default function ServicesPage() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({
    PlanName: '', PriceMonthly: '', ContractDuration: 12, SpeedUpDown: '', Description: '',
  });

  const loadPlans = () => {
    setLoading(true);
    fetch('/api/plans').then((r) => r.json()).then((d) => { setPlans(d); setLoading(false); });
  };

  useEffect(() => { loadPlans(); }, []);

  const handleSave = async () => {
    const method = editItem ? 'PUT' : 'POST';
    const body = editItem
      ? { ...form, PriceMonthly: parseFloat(form.PriceMonthly), PlanID: editItem.PlanID }
      : { ...form, PriceMonthly: parseFloat(form.PriceMonthly) };
    await fetch('/api/plans', { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    setDialogOpen(false); setEditItem(null);
    setForm({ PlanName: '', PriceMonthly: '', ContractDuration: 12, SpeedUpDown: '', Description: '' });
    loadPlans();
  };

  const handleEdit = (p) => {
    setEditItem(p);
    setForm({ PlanName: p.PlanName, PriceMonthly: String(p.PriceMonthly), ContractDuration: p.ContractDuration, SpeedUpDown: p.SpeedUpDown, Description: p.Description || '' });
    setDialogOpen(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this plan?')) return;
    await fetch(`/api/plans?id=${id}`, { method: 'DELETE' });
    loadPlans();
  };

  const openAdd = () => {
    setEditItem(null);
    setForm({ PlanName: '', PriceMonthly: '', ContractDuration: 12, SpeedUpDown: '', Description: '' });
    setDialogOpen(true);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2.5 }}>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openAdd} sx={{ px: 3 }}>Add Plan</Button>
      </Box>
      {loading ? (
        <Skeleton variant="rounded" height={400} sx={{ borderRadius: 2 }} />
      ) : (
        <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Plan Name</TableCell>
                <TableCell>Price</TableCell>
                <TableCell>Contract</TableCell>
                <TableCell>Speed</TableCell>
                <TableCell>Description</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {plans.length === 0 ? (
                <TableRow><TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>No plans found</TableCell></TableRow>
              ) : (
                plans.map((p) => (
                  <TableRow key={p.PlanID} sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <SpeedIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                        <Typography sx={{ fontWeight: 600 }}>{p.PlanName}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography sx={{ fontWeight: 700, color: 'text.primary' }}>
                        RM {Number(p.PriceMonthly).toFixed(2)}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>/month</Typography>
                    </TableCell>
                    <TableCell>
                      <Chip label={`${p.ContractDuration}mo`} size="small" variant="outlined" sx={{ borderColor: p.ContractDuration >= 24 ? 'primary.main' : 'text.secondary', color: p.ContractDuration >= 24 ? 'primary.main' : 'text.secondary' }} />
                    </TableCell>
                    <TableCell>
                      <Chip label={p.SpeedUpDown} size="small" icon={<SpeedIcon sx={{ fontSize: 14 }} />} sx={{ bgcolor: 'action.selected', color: 'success.main', fontWeight: 600 }} />
                    </TableCell>
                    <TableCell sx={{ maxWidth: 200 }}>
                      <Typography variant="body2" sx={{ color: 'text.secondary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {p.Description || '-'}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <IconButton size="small" onClick={() => handleEdit(p)} sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary' } }}><EditIcon fontSize="small" /></IconButton>
                      <IconButton size="small" onClick={() => handleDelete(p.PlanID)} sx={{ color: 'text.secondary', '&:hover': { color: 'error.main' } }}><DeleteIcon fontSize="small" /></IconButton>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>{editItem ? 'Edit Plan' : 'Add Plan'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 2 }}>
            <TextField label="Plan Name" value={form.PlanName} onChange={(e) => setForm({ ...form, PlanName: e.target.value })} required fullWidth />
            <TextField label="Monthly Price (RM)" type="number" value={form.PriceMonthly} onChange={(e) => setForm({ ...form, PriceMonthly: e.target.value })} required fullWidth slotProps={{ htmlInput: { step: 0.5 } }} />
            <TextField label="Contract Duration" select value={form.ContractDuration} onChange={(e) => setForm({ ...form, ContractDuration: parseInt(e.target.value) })} fullWidth>
              <MenuItem value={0}>No Contract</MenuItem>
              <MenuItem value={12}>12 Months</MenuItem>
              <MenuItem value={24}>24 Months</MenuItem>
            </TextField>
            <TextField label="Speed Profile (e.g. 100/100 Mbps)" value={form.SpeedUpDown} onChange={(e) => setForm({ ...form, SpeedUpDown: e.target.value })} required fullWidth />
            <TextField label="Description" value={form.Description} onChange={(e) => setForm({ ...form, Description: e.target.value })} multiline rows={3} fullWidth />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0 }}>
          <Button onClick={() => setDialogOpen(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
          <Button variant="contained" onClick={handleSave}>Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
