'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import dynamic from 'next/dynamic';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Skeleton from '@mui/material/Skeleton';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Tooltip from '@mui/material/Tooltip';
import Chip from '@mui/material/Chip';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import RemoveCircleIcon from '@mui/icons-material/RemoveCircle';
import ApartmentIcon from '@mui/icons-material/Apartment';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import LayersIcon from '@mui/icons-material/Layers';
import MyLocationIcon from '@mui/icons-material/MyLocation';

const MapView = dynamic(() => import('./MapView'), { ssr: false, loading: () => <Skeleton variant="rounded" height={480} sx={{ borderRadius: 3 }} /> });

function parseBlocks(json) {
  if (!json) return [{ name: '', levels: 1 }];
  try {
    const arr = JSON.parse(json);
    return Array.isArray(arr) && arr.length > 0 ? arr : [{ name: '', levels: 1 }];
  } catch { return [{ name: '', levels: 1 }]; }
}

function blocksToJSON(blocks) {
  const filtered = blocks.filter((b) => b.name || b.levels);
  return filtered.length > 0 ? JSON.stringify(filtered) : null;
}

export default function BuildingsPage() {
  const [buildings, setBuildings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ BuildingName: '', Address: '', GeneralNameLayout: '', noBlocks: false, Latitude: '', Longitude: '' });
  const [blocks, setBlocks] = useState([{ name: '', levels: 1 }]);
  const [viewMode, setViewMode] = useState('cards');
  const [selectedBuilding, setSelectedBuilding] = useState(null);

  const loadBuildings = () => {
    setLoading(true);
    fetch('/api/buildings').then((r) => {
      if (r.status === 401) { window.location.href = '/login'; return []; }
      return r.json();
    }).then((d) => { setBuildings(Array.isArray(d) ? d : []); setLoading(false); });
  };

  useEffect(() => { loadBuildings(); }, []);

  const addBlock = () => setBlocks([...blocks, { name: '', levels: 1 }]);
  const removeBlock = (i) => setBlocks(blocks.filter((_, idx) => idx !== i));
  const updateBlock = (i, field, val) => {
    const copy = [...blocks];
    copy[i] = { ...copy[i], [field]: field === 'levels' ? (parseInt(val) || 1) : val };
    setBlocks(copy);
  };

  const handleSave = async () => {
    const payload = {
      BuildingName: form.BuildingName,
      Address: form.Address,
      GeneralNameLayout: form.GeneralNameLayout,
      BlocksJSON: form.noBlocks ? null : blocksToJSON(blocks),
      Latitude: form.Latitude ? parseFloat(form.Latitude) : null,
      Longitude: form.Longitude ? parseFloat(form.Longitude) : null,
    };
    const method = editItem ? 'PUT' : 'POST';
    const url = editItem ? `/api/buildings?id=${editItem.BuildingID}` : '/api/buildings';
    await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    setDialogOpen(false); setEditItem(null);
    setForm({ BuildingName: '', Address: '', GeneralNameLayout: '', noBlocks: false, Latitude: '', Longitude: '' });
    setBlocks([{ name: '', levels: 1 }]);
    loadBuildings();
  };

  const handleEdit = (b) => {
    setEditItem(b);
    setForm({
      BuildingName: b.BuildingName, Address: b.Address || '',
      GeneralNameLayout: b.GeneralNameLayout || '', noBlocks: !b.BlocksJSON,
      Latitude: b.Latitude != null ? String(b.Latitude) : '',
      Longitude: b.Longitude != null ? String(b.Longitude) : '',
    });
    setBlocks(parseBlocks(b.BlocksJSON));
    setDialogOpen(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this building?')) return;
    await fetch(`/api/buildings?id=${id}`, { method: 'DELETE' });
    loadBuildings();
  };

  const openAdd = () => {
    setEditItem(null);
    setForm({ BuildingName: '', Address: '', GeneralNameLayout: '', noBlocks: false, Latitude: '', Longitude: '' });
    setBlocks([{ name: '', levels: 1 }]);
    setDialogOpen(true);
  };

  const handleMapClick = useCallback((lat, lng) => {
    setForm((prev) => ({ ...prev, Latitude: String(lat), Longitude: String(lng) }));
  }, []);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', mb: 2.5 }}>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openAdd} sx={{ px: 3 }}>Add Building</Button>
      </Box>

      <Box sx={{ display: 'flex', gap: 2.5, flexDirection: { xs: 'column', md: 'row' } }}>
        <Box sx={{ width: { xs: '100%', md: '45%' }, position: { md: 'sticky' }, top: { md: 16 }, height: { md: 'fit-content' }, alignSelf: { md: 'flex-start' } }}>
          <MapView
            buildings={buildings}
            onSelect={setSelectedBuilding}
            selectedId={selectedBuilding?.BuildingID}
          />
        </Box>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>
            {buildings.length} Building{buildings.length !== 1 ? 's' : ''}
          </Typography>

          {loading ? (
            <Grid container spacing={2.5}>
              {[...Array(6)].map((_, i) => (
                <Grid item xs={12} sm={6} lg={6} key={i}>
                  <Skeleton variant="rounded" height={200} sx={{ borderRadius: 2 }} />
                </Grid>
              ))}
            </Grid>
          ) : (
            <Grid container spacing={2.5}>
              {buildings.map((b) => {
            const parsed = parseBlocks(b.BlocksJSON);
            const totalLevels = parsed.reduce((sum, blk) => sum + (blk.levels || 1), 0);
            return (
              <Grid item xs={12} sm={6} lg={4} key={b.BuildingID}>
                <Card sx={{
                  transition: 'transform 0.15s, box-shadow 0.15s',
                  '&:hover': { transform: 'translateY(-2px)' },
                  height: '100%',
                }}>
                  <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                      <Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <ApartmentIcon sx={{ color: 'text.secondary' }} />
                          <Typography variant="h6" sx={{ fontWeight: 700 }}>{b.BuildingName}</Typography>
                        </Box>
                        {b.Address && (
                          <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 0.3, mt: 0.5, color: 'text.secondary' }}>
                            <LocationOnIcon sx={{ fontSize: 12, color: 'text.secondary' }} /> {b.Address}
                          </Typography>
                        )}
                      </Box>
                      <Box>
                        <IconButton size="small" onClick={() => handleEdit(b)} sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary' } }}><EditIcon fontSize="small" /></IconButton>
                        <IconButton size="small" onClick={() => handleDelete(b.BuildingID)} sx={{ color: 'text.secondary', '&:hover': { color: 'error.main' } }}><DeleteIcon fontSize="small" /></IconButton>
                      </Box>
                    </Box>
                    <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                      {parsed.length > 0 ? parsed.map((blk, i) => (
                        <Box key={i} sx={{
                          px: 1.2, py: 0.4, borderRadius: 1.5,
                          bgcolor: 'action.selected',
                          display: 'flex', alignItems: 'center', gap: 0.5,
                        }}>
                          <LayersIcon sx={{ fontSize: 12, color: 'text.secondary' }} />
                          <Typography variant="caption" sx={{ fontWeight: 600 }}>
                            {blk.name ? `Blk ${blk.name}` : 'Single'}: {blk.levels} fl
                          </Typography>
                        </Box>
                      )) : (
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>No blocks defined</Typography>
                      )}
                    </Box>
                    <Box sx={{ mt: 2, pt: 1.5, borderTop: '1px solid', borderColor: 'divider', display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        <Box component="span" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '0.9rem' }}>{parsed.length}</Box> Block{parsed.length !== 1 ? 's' : ''}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        <Box component="span" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '0.9rem' }}>{totalLevels}</Box> Level{totalLevels !== 1 ? 's' : ''}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        <Box component="span" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '0.9rem' }}>{b._count?.registrations || 0}</Box> Subs
                      </Typography>
                      {b.Latitude && b.Longitude && (
                        <Tooltip title={`${b.Latitude}, ${b.Longitude}`}>
                          <Chip icon={<MyLocationIcon />} label="Located" size="small" variant="outlined" sx={{ height: 22, fontSize: 10 }} />
                        </Tooltip>
                      )}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}
        </Box>
      </Box>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>{editItem ? 'Edit Building' : 'Add Building'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 2 }}>
            <TextField label="Building Name" value={form.BuildingName} onChange={(e) => setForm({ ...form, BuildingName: e.target.value })} required fullWidth />
            <TextField label="Address" value={form.Address} onChange={(e) => setForm({ ...form, Address: e.target.value })} fullWidth multiline rows={2} />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField label="Latitude" type="number" value={form.Latitude} onChange={(e) => setForm({ ...form, Latitude: e.target.value })} fullWidth slotProps={{ htmlInput: { step: 0.0001 } }} />
              <TextField label="Longitude" type="number" value={form.Longitude} onChange={(e) => setForm({ ...form, Longitude: e.target.value })} fullWidth slotProps={{ htmlInput: { step: 0.0001 } }} />
            </Box>
            <FormControlLabel
              control={<Checkbox checked={form.noBlocks} onChange={(e) => setForm({ ...form, noBlocks: e.target.checked })} />}
              label="N/A — No blocks / levels"
              sx={{ '& .MuiFormControlLabel-label': { fontSize: '0.875rem' } }}
            />
            {!form.noBlocks && (
              <>
                <Typography variant="subtitle2">Blocks</Typography>
                {blocks.map((blk, i) => (
                  <Box key={i} sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                    <TextField label={`Block ${i + 1} Name`} size="small" value={blk.name} onChange={(e) => updateBlock(i, 'name', e.target.value)} placeholder="e.g. A" sx={{ flex: 1 }} />
                    <TextField label="Levels" type="number" size="small" value={blk.levels} onChange={(e) => updateBlock(i, 'levels', e.target.value)} sx={{ width: 100 }} slotProps={{ htmlInput: { min: 1 } }} />
                    {blocks.length > 1 && (
                      <IconButton size="small" onClick={() => removeBlock(i)} color="error"><RemoveCircleIcon /></IconButton>
                    )}
                  </Box>
                ))}
                <Button startIcon={<AddIcon />} size="small" onClick={addBlock} sx={{ alignSelf: 'flex-start' }}>
                  Add Block
                </Button>
              </>
            )}
            <TextField label="General Name Layout" value={form.GeneralNameLayout} onChange={(e) => setForm({ ...form, GeneralNameLayout: e.target.value })} fullWidth helperText="Pattern e.g. A-{Block}-{Floor:02d}-{Unit:02d}" />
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
