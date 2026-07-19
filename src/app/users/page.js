'use client';
import { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import InputLabel from '@mui/material/InputLabel';
import FormControl from '@mui/material/FormControl';
import IconButton from '@mui/material/IconButton';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import Skeleton from '@mui/material/Skeleton';

const roleLabels = {
  nais: 'Superadmin',
  infra_admin: 'Infra Admin',
  rsp_admin: 'RSP Admin',
  installer: 'Technician',
};

const roleColors = {
  nais: '#E65100',
  infra_admin: '#1A237E',
  rsp_admin: '#00A19C',
  installer: '#6A1B9A',
};

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [providers, setProviders] = useState([]);
  const [rsps, setRsps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    email: '', password: '', name: '', role: 'installer', providerId: '', rspId: '',
  });

  useEffect(() => {
    fetch('/api/auth/me')
      .then(r => r.json())
      .then(d => setCurrentUser(d.user));
    loadUsers();
  }, []);

  async function loadUsers() {
    setLoading(true);
    const r = await fetch('/api/users');
    if (r.ok) {
      const d = await r.json();
      setUsers(d.users);
      setProviders(d.providers);
      setRsps(d.rsps);
    }
    setLoading(false);
  }

  function openCreate() {
    setEditUser(null);
    setForm({
      email: '', password: '', name: '', role: 'installer',
      providerId: currentUser?.providerId?.toString() || '',
      rspId: currentUser?.rspId?.toString() || '',
    });
    setError('');
    setDialogOpen(true);
  }

  function openEdit(user) {
    setEditUser(user);
    setForm({
      email: user.email,
      password: '',
      name: user.name,
      role: user.role,
      providerId: user.providerId?.toString() || '',
      rspId: user.rspId?.toString() || '',
    });
    setError('');
    setDialogOpen(true);
  }

  async function handleSubmit() {
    setError('');
    setSuccess('');

    const body = {
      email: form.email,
      name: form.name,
      role: form.role,
      providerId: form.providerId ? parseInt(form.providerId) : null,
      rspId: form.rspId ? parseInt(form.rspId) : null,
    };
    if (form.password) body.password = form.password;

    let r;
    if (editUser) {
      r = await fetch(`/api/users/${editUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
    } else {
      if (!body.password) { setError('Password required'); return; }
      r = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
    }

    const data = await r.json();
    if (!r.ok) {
      setError(data.error || 'Operation failed');
      return;
    }

    setSuccess(editUser ? 'User updated' : 'User created');
    setDialogOpen(false);
    loadUsers();
  }

  async function handleDelete(userId, userName) {
    if (!confirm(`Delete user "${userName}"?`)) return;
    const r = await fetch(`/api/users/${userId}`, { method: 'DELETE' });
    if (r.ok) {
      setSuccess('User deleted');
      loadUsers();
    } else {
      const d = await r.json();
      setError(d.error || 'Delete failed');
    }
  }

  function getProviderName(id) {
    return providers.find(p => p.id === id)?.name || '-';
  }

  function getRspName(id) {
    return rsps.find(r => r.id === id)?.name || '-';
  }

  function getFilteredRsps() {
    const pid = parseInt(form.providerId);
    return rsps.filter(r => r.providerId === pid);
  }

  const canEdit = (u) => {
    if (!currentUser) return false;
    if (currentUser.role === 'nais') return true;
    if (currentUser.role === 'infra_admin') {
      return u.providerId === currentUser.providerId && u.role !== 'nais' && u.role !== 'infra_admin';
    }
    if (currentUser.role === 'rsp_admin') {
      return u.rspId === currentUser.rspId && u.role === 'installer';
    }
    return false;
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>User Management</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
          Add User
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}

      {loading ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {[...Array(5)].map((_, i) => <Skeleton key={i} variant="rounded" height={48} />)}
        </Box>
      ) : (
        <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Provider</TableCell>
                <TableCell>RSP</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.length === 0 ? (
                <TableRow><TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>No users found</TableCell></TableRow>
              ) : (
                users.map((u) => (
                  <TableRow key={u.id} sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                    <TableCell><Typography sx={{ fontWeight: 600 }}>{u.name}</Typography></TableCell>
                    <TableCell sx={{ color: 'text.secondary' }}>{u.email}</TableCell>
                    <TableCell>
                      <Chip label={roleLabels[u.role] || u.role} size="small" sx={{ bgcolor: roleColors[u.role], color: '#fff', fontWeight: 600 }} />
                    </TableCell>
                    <TableCell sx={{ color: 'text.secondary' }}>{u.providerId ? getProviderName(u.providerId) : '-'}</TableCell>
                    <TableCell sx={{ color: 'text.secondary' }}>{u.rspId ? getRspName(u.rspId) : '-'}</TableCell>
                    <TableCell align="right">
                      {canEdit(u) && (
                        <>
                          <IconButton size="small" onClick={() => openEdit(u)} sx={{ color: 'text.secondary' }}>
                            <EditIcon fontSize="small" />
                          </IconButton>
                          {currentUser?.id !== u.id && (
                            <IconButton size="small" onClick={() => handleDelete(u.id, u.name)} sx={{ color: 'error.main' }}>
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          )}
                        </>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editUser ? 'Edit User' : 'Create User'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 2 }}>
            <TextField label="Name" fullWidth value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            <TextField label="Email" fullWidth type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            <TextField label={editUser ? 'New Password (leave blank to keep)' : 'Password'} fullWidth type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />

            <FormControl fullWidth>
              <InputLabel>Role</InputLabel>
              <Select value={form.role} label="Role" onChange={e => setForm({ ...form, role: e.target.value, rspId: '' })}>
                <MenuItem value="installer">Technician</MenuItem>
                {currentUser?.role === 'nais' && <MenuItem value="rsp_admin">RSP Admin</MenuItem>}
                {currentUser?.role === 'nais' && <MenuItem value="infra_admin">Infra Admin</MenuItem>}
                {currentUser?.role === 'nais' && <MenuItem value="nais">Superadmin</MenuItem>}
                {currentUser?.role === 'infra_admin' && <MenuItem value="rsp_admin">RSP Admin</MenuItem>}
              </Select>
            </FormControl>

            {form.role !== 'nais' && (
              <FormControl fullWidth>
                <InputLabel>Provider</InputLabel>
                <Select value={form.providerId} label="Provider" onChange={e => setForm({ ...form, providerId: e.target.value, rspId: '' })}>
                  {providers.filter(p => currentUser?.role === 'nais' ? true : p.id === currentUser?.providerId).map(p => (
                    <MenuItem key={p.id} value={p.id.toString()}>{p.name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}

            {form.role === 'rsp_admin' && (
              <FormControl fullWidth>
                <InputLabel>RSP</InputLabel>
                <Select value={form.rspId} label="RSP" onChange={e => setForm({ ...form, rspId: e.target.value })}>
                  {getFilteredRsps().map(r => (
                    <MenuItem key={r.id} value={r.id.toString()}>{r.name} {r.isWhiteLabel ? '(White Label)' : ''}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit}>{editUser ? 'Save' : 'Create'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
