'use client';
import { useState, useEffect, useRef, useMemo } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import Skeleton from '@mui/material/Skeleton';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import IconButton from '@mui/material/IconButton';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import LinearProgress from '@mui/material/LinearProgress';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import PersonIcon from '@mui/icons-material/Person';
import HomeIcon from '@mui/icons-material/Home';
import WifiIcon from '@mui/icons-material/Wifi';
import LinkIcon from '@mui/icons-material/Link';
import CameraAltIcon from '@mui/icons-material/CameraAlt';
import AddIcon from '@mui/icons-material/Add';

function parseBlocks(json) {
  if (!json) return [];
  try { const a = JSON.parse(json); return Array.isArray(a) ? a : []; } catch { return []; }
}

export default function SubscribersPage() {
  const [subscribers, setSubscribers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [importing, setImporting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [detailItem, setDetailItem] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [filesDialogOpen, setFilesDialogOpen] = useState(false);
  const [filesList, setFilesList] = useState([]);
  const [filesLoading, setFilesLoading] = useState(false);
  const fileInputRef = useRef(null);
  const icFileRef = useRef(null);
  const billFileRef = useRef(null);
  const [icFile, setIcFile] = useState(null);
  const [billFile, setBillFile] = useState(null);
  const [form, setForm] = useState({
    CustomerType: 'Open Access',
    ClientName: '',
    IC_PassportNumber: '',
    ContactNumber: '',
    EmailAddress: '',
    UnitNumber: '',
    FloorNumber: '',
    BlockNumber: '',
    BuildingID: '',
    PlanID: '',
    IC_Upload_Link: '',
    Bill_Upload_Link: '',
  });

  const selectedBuilding = useMemo(() => {
    if (!form.BuildingID) return null;
    return buildings.find((b) => b.BuildingID === parseInt(form.BuildingID)) || null;
  }, [form.BuildingID, buildings]);

  const buildingBlocks = useMemo(() => parseBlocks(selectedBuilding?.BlocksJSON), [selectedBuilding]);
  const blockOptions = useMemo(() => {
    const names = buildingBlocks.map((b) => b.name).filter(Boolean);
    return names.length > 0 ? names : [];
  }, [buildingBlocks]);

  const levelOptions = useMemo(() => {
    if (!form.BlockNumber || buildingBlocks.length === 0) return [];
    const block = buildingBlocks.find((b) => b.name === form.BlockNumber);
    if (block) return Array.from({ length: block.levels }, (_, i) => String(i + 1));
    return [];
  }, [form.BlockNumber, buildingBlocks]);

  const loadData = async () => {
    setLoading(true);
    const [subs, p, b] = await Promise.all([
      fetch('/api/subscribers').then((r) => r.json()),
      fetch('/api/plans').then((r) => r.json()),
      fetch('/api/buildings').then((r) => r.json()),
    ]);
    if ([subs, p, b].some((x) => x && x.error === 'Unauthorized')) { window.location.href = '/login'; return; }
    setSubscribers(Array.isArray(subs) ? subs : []); setPlans(Array.isArray(p) ? p : []); setBuildings(Array.isArray(b) ? b : []);
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const uploadFile = async (file, clientName) => {
    const fd = new FormData();
    fd.append('file', file); fd.append('clientName', clientName);
    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    return res.json();
  };

  const handleSave = async () => {
    setUploading(true);
    let icLink = form.IC_Upload_Link;
    let billLink = form.Bill_Upload_Link;
    const clientName = form.ClientName.trim();
    try {
      if (icFile) { const r = await uploadFile(icFile, clientName); icLink = r.url; }
      if (billFile) { const r = await uploadFile(billFile, clientName); billLink = r.url; }
    } catch (e) { alert('Upload failed: ' + e.message); setUploading(false); return; }
    const method = editItem ? 'PUT' : 'POST';
    const body = editItem
      ? { ...form, ID: editItem.ID, IC_Upload_Link: icLink, Bill_Upload_Link: billLink, BuildingID: form.BuildingID ? parseInt(form.BuildingID) : null, PlanID: parseInt(form.PlanID) }
      : { ...form, IC_Upload_Link: icLink, Bill_Upload_Link: billLink, BuildingID: form.BuildingID ? parseInt(form.BuildingID) : null, PlanID: parseInt(form.PlanID) };
    await fetch('/api/subscribers', { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    setDialogOpen(false); setEditItem(null); resetForm(); setUploading(false); loadData();
  };

  const resetForm = () => {
    setForm({ CustomerType: 'Open Access', ClientName: '', IC_PassportNumber: '', ContactNumber: '', EmailAddress: '', UnitNumber: '', FloorNumber: '', BlockNumber: '', BuildingID: '', PlanID: '', IC_Upload_Link: '', Bill_Upload_Link: '' });
    setIcFile(null); setBillFile(null);
    if (icFileRef.current) icFileRef.current.value = '';
    if (billFileRef.current) billFileRef.current.value = '';
  };

  const handleEdit = (s) => {
    setEditItem(s);
    setForm({ CustomerType: s.CustomerType, ClientName: s.ClientName, IC_PassportNumber: s.IC_PassportNumber, ContactNumber: s.ContactNumber, EmailAddress: s.EmailAddress || '', UnitNumber: s.UnitNumber || '', FloorNumber: s.FloorNumber || '', BlockNumber: s.BlockNumber || '', BuildingID: s.BuildingID ? String(s.BuildingID) : '', PlanID: String(s.PlanID), IC_Upload_Link: s.IC_Upload_Link || '', Bill_Upload_Link: s.Bill_Upload_Link || '' });
    setIcFile(null); setBillFile(null);
    setDialogOpen(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this subscriber? This will also remove their work orders.')) return;
    await fetch(`/api/subscribers?id=${id}`, { method: 'DELETE' });
    loadData();
  };

  const handleView = (s) => { setDetailItem(s); setDetailOpen(true); };

  const viewAllFiles = async (clientName) => {
    setFilesLoading(true); setFilesDialogOpen(true);
    try { const res = await fetch(`/api/subscriber-files?name=${encodeURIComponent(clientName)}`); const data = await res.json(); setFilesList(data.files || []); }
    catch { setFilesList([]); }
    setFilesLoading(false);
  };

  const openAdd = () => { setEditItem(null); resetForm(); setDialogOpen(true); };
  const handleExport = () => { window.open('/api/subscribers/export', '_blank'); };
  const handleDownloadTemplate = () => { window.open('/api/subscribers/template', '_blank'); };

  const handleImportFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImporting(true); setImportResult(null);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await fetch('/api/subscribers/import', { method: 'POST', body: formData });
      const result = await res.json();
      setImportResult(result);
      if (result.imported > 0) loadData();
    } catch (err) { setImportResult({ error: err.message }); }
    setImporting(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5 }}>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button variant="contained" startIcon={<AddIcon />} onClick={openAdd} sx={{ px: 3 }}>Register Subscriber</Button>
          <Button variant="outlined" startIcon={<FileDownloadIcon />} onClick={handleExport}>Export Excel</Button>
          <Button variant="outlined" startIcon={<FileUploadIcon />} onClick={() => setImportDialogOpen(true)}>Import Excel</Button>
        </Box>
      </Box>
      {loading ? (
        <Skeleton variant="rounded" height={400} sx={{ borderRadius: 3 }} />
      ) : (
        <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 3, overflow: 'hidden' }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Client Name</TableCell>
                <TableCell>IC/Passport</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Unit</TableCell>
                <TableCell>Building</TableCell>
                <TableCell>Package</TableCell>
                <TableCell>Type</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {subscribers.length === 0 ? (
                <TableRow><TableCell colSpan={8} align="center" sx={{ py: 4, color: 'text.secondary' }}>No subscribers found</TableCell></TableRow>
              ) : (
                subscribers.map((s) => (
                  <TableRow key={s.ID} sx={{ '&:hover': { bgcolor: 'action.hover' }, transition: 'background 0.2s' }}>
                    <TableCell><Typography fontWeight={600}>{s.ClientName}</Typography></TableCell>
                    <TableCell>{s.IC_PassportNumber}</TableCell>
                    <TableCell>{s.ContactNumber}</TableCell>
                    <TableCell>{s.UnitNumber || '-'}</TableCell>
                    <TableCell><Chip label={s.building?.BuildingName} size="small" variant="outlined" color="primary" /></TableCell>
                    <TableCell>{s.plan?.PlanName || '-'}</TableCell>
                    <TableCell>
                      <Chip label={s.CustomerType} size="small" color={s.CustomerType === 'Open Access' ? 'info' : 'secondary'} sx={{ fontWeight: 600 }} />
                    </TableCell>
                    <TableCell align="right">
                      <IconButton size="small" onClick={() => handleView(s)} sx={{ color: 'text.secondary', '&:hover': { color: 'primary.main' } }}><VisibilityIcon fontSize="small" /></IconButton>
                      <IconButton size="small" onClick={() => handleEdit(s)} sx={{ color: 'text.secondary', '&:hover': { color: 'primary.main' } }}><EditIcon fontSize="small" /></IconButton>
                      <IconButton size="small" onClick={() => handleDelete(s.ID)} sx={{ color: 'text.secondary', '&:hover': { color: 'error.main' } }}><DeleteIcon fontSize="small" /></IconButton>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>{editItem ? 'Edit Subscriber' : 'Register Subscriber'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 2 }}>
            <TextField label="Customer Type" select value={form.CustomerType} onChange={(e) => setForm({ ...form, CustomerType: e.target.value })} fullWidth>
              <MenuItem value="Open Access">Open Access</MenuItem>
              <MenuItem value="White Label">White Label</MenuItem>
            </TextField>
            <TextField label="Client Name" value={form.ClientName} onChange={(e) => setForm({ ...form, ClientName: e.target.value })} required fullWidth />
            <TextField label="IC/Passport Number" value={form.IC_PassportNumber} onChange={(e) => setForm({ ...form, IC_PassportNumber: e.target.value })} required fullWidth />
            <TextField label="Contact Number" value={form.ContactNumber} onChange={(e) => setForm({ ...form, ContactNumber: e.target.value })} required fullWidth />
            <TextField label="Email Address" value={form.EmailAddress} onChange={(e) => setForm({ ...form, EmailAddress: e.target.value })} fullWidth />
            <TextField label="Building" select value={form.BuildingID} onChange={(e) => setForm({ ...form, BuildingID: e.target.value, BlockNumber: '', FloorNumber: '', UnitNumber: '' })} fullWidth>
              <MenuItem value="">None</MenuItem>
              {buildings.map((b) => (
                <MenuItem key={b.BuildingID} value={String(b.BuildingID)}>{b.BuildingName}</MenuItem>
              ))}
            </TextField>
            {buildingBlocks.length > 0 ? (
              <>
                <TextField label="Block Name" select value={form.BlockNumber} onChange={(e) => setForm({ ...form, BlockNumber: e.target.value, FloorNumber: '' })} fullWidth>
                  <MenuItem value="">Select Block</MenuItem>
                  {blockOptions.map((name) => (<MenuItem key={name} value={name}>Block {name}</MenuItem>))}
                </TextField>
                {form.BlockNumber && levelOptions.length > 0 && (
                  <TextField label="Floor / Level" select value={form.FloorNumber} onChange={(e) => setForm({ ...form, FloorNumber: e.target.value })} fullWidth>
                    <MenuItem value="">Select Level</MenuItem>
                    {levelOptions.map((lvl) => (<MenuItem key={lvl} value={lvl}>Level {lvl}</MenuItem>))}
                  </TextField>
                )}
              </>
            ) : (
              <>
                <TextField label="Block Number" value={form.BlockNumber} onChange={(e) => setForm({ ...form, BlockNumber: e.target.value })} fullWidth />
                <TextField label="Floor Number" value={form.FloorNumber} onChange={(e) => setForm({ ...form, FloorNumber: e.target.value })} fullWidth />
              </>
            )}
            <TextField label="Unit Number (e.g. A-12-05)" value={form.UnitNumber} onChange={(e) => setForm({ ...form, UnitNumber: e.target.value })} fullWidth />
            <TextField label="Package Plan" select value={form.PlanID} onChange={(e) => setForm({ ...form, PlanID: e.target.value })} required fullWidth>
              {plans.map((p) => (<MenuItem key={p.PlanID} value={String(p.PlanID)}>{p.PlanName} - RM{p.PriceMonthly.toFixed(2)}</MenuItem>))}
            </TextField>
            <Typography variant="subtitle2">IC Upload</Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Button variant="outlined" component="label" size="small">
                {icFile ? icFile.name : 'Choose IC File'}
                <input ref={icFileRef} type="file" accept="image/*,.pdf" hidden onChange={(e) => setIcFile(e.target.files[0])} />
              </Button>
              {icFile && <Chip label={icFile.name} size="small" onDelete={() => { setIcFile(null); if (icFileRef.current) icFileRef.current.value = ''; }} />}
              {form.IC_Upload_Link && !icFile && <Typography variant="caption" color="text.secondary">Current: {form.IC_Upload_Link.split('/').pop()}</Typography>}
            </Box>
            <Typography variant="subtitle2">Bill Upload</Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Button variant="outlined" component="label" size="small">
                {billFile ? billFile.name : 'Choose Bill File'}
                <input ref={billFileRef} type="file" accept="image/*,.pdf" hidden onChange={(e) => setBillFile(e.target.files[0])} />
              </Button>
              {billFile && <Chip label={billFile.name} size="small" onDelete={() => { setBillFile(null); if (billFileRef.current) billFileRef.current.value = ''; }} />}
              {form.Bill_Upload_Link && !billFile && <Typography variant="caption" color="text.secondary">Current: {form.Bill_Upload_Link.split('/').pop()}</Typography>}
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0 }}>
          <Button onClick={() => { setDialogOpen(false); setEditItem(null); resetForm(); }} sx={{ color: 'text.secondary' }}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} disabled={uploading}>{uploading ? 'Uploading...' : 'Save'}</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={importDialogOpen} onClose={() => { setImportDialogOpen(false); setImportResult(null); }} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Import Subscribers</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Alert severity="info" sx={{ borderRadius: 2 }}>Download the template first, fill in your data, then upload.</Alert>
            <Button variant="outlined" startIcon={<FileDownloadIcon />} onClick={handleDownloadTemplate} sx={{ alignSelf: 'flex-start' }}>Download Template</Button>
            <Box sx={{ border: '2px dashed', borderColor: 'divider', borderRadius: 3, p: 3, textAlign: 'center', bgcolor: 'action.hover' }}>
              <input ref={fileInputRef} type="file" accept=".xlsx,.xls" onChange={handleImportFile} style={{ display: 'none' }} id="import-file-input" />
              <label htmlFor="import-file-input">
                <Button variant="contained" component="span" startIcon={<FileUploadIcon />}>Select Excel File</Button>
              </label>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>Supported: .xlsx, .xls</Typography>
            </Box>
            {importing && <LinearProgress sx={{ borderRadius: 2 }} />}
            {importResult && (
              importResult.error ? <Alert severity="error" sx={{ borderRadius: 2 }}>{importResult.error}</Alert>
              : <Alert severity={importResult.imported > 0 ? 'success' : 'warning'} sx={{ borderRadius: 2 }}>
                  Imported: <strong>{importResult.imported}</strong> subscriber(s)
                  {importResult.errors?.length > 0 && (
                    <Box sx={{ mt: 1 }}>{importResult.errors.map((err, i) => (<Typography key={i} variant="caption" display="block" color="error">{err}</Typography>))}</Box>
                  )}
                </Alert>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0 }}>
          <Button onClick={() => { setImportDialogOpen(false); setImportResult(null); }} sx={{ color: 'text.secondary' }}>Close</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={detailOpen} onClose={() => setDetailOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          Subscriber Details
          {detailItem && <Chip label={detailItem.CustomerType} size="small" color={detailItem.CustomerType === 'Open Access' ? 'info' : 'secondary'} sx={{ ml: 1, fontWeight: 600 }} />}
        </DialogTitle>
        <DialogContent>
          {detailItem && (
            <Box sx={{ pt: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Card sx={{ '&::before': { content: '""', position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: 'linear-gradient(90deg, #0F1E3B, #516087)', borderRadius: '16px 16px 0 0' } }}>
                <CardContent sx={{ '&:last-child': { pb: 2 } }}>
                  <Typography variant="subtitle2" sx={{ mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <PersonIcon fontSize="small" color="primary" /> Personal Info
                  </Typography>
                  <Grid container spacing={1.5}>
                    <Grid item xs={6}><Typography variant="caption" color="text.secondary">Name</Typography><Typography variant="body2" fontWeight={600}>{detailItem.ClientName}</Typography></Grid>
                    <Grid item xs={6}><Typography variant="caption" color="text.secondary">IC/Passport</Typography><Typography variant="body2">{detailItem.IC_PassportNumber}</Typography></Grid>
                    <Grid item xs={6}><Typography variant="caption" color="text.secondary">Phone</Typography><Typography variant="body2">{detailItem.ContactNumber}</Typography></Grid>
                    <Grid item xs={6}><Typography variant="caption" color="text.secondary">Email</Typography><Typography variant="body2">{detailItem.EmailAddress || '-'}</Typography></Grid>
                  </Grid>
                </CardContent>
              </Card>

              <Card>
                <CardContent sx={{ '&:last-child': { pb: 2 } }}>
                  <Typography variant="subtitle2" sx={{ mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <HomeIcon fontSize="small" color="primary" /> Address & Unit
                  </Typography>
                  <Grid container spacing={1.5}>
                    <Grid item xs={6}><Typography variant="caption" color="text.secondary">Building</Typography><Typography variant="body2" fontWeight={600}>{detailItem.building?.BuildingName || '-'}</Typography></Grid>
                    <Grid item xs={6}><Typography variant="caption" color="text.secondary">Address</Typography><Typography variant="body2">{detailItem.building?.Address || '-'}</Typography></Grid>
                    <Grid item xs={4}><Typography variant="caption" color="text.secondary">Unit</Typography><Typography variant="body2">{detailItem.UnitNumber || '-'}</Typography></Grid>
                    <Grid item xs={4}><Typography variant="caption" color="text.secondary">Floor</Typography><Typography variant="body2">{detailItem.FloorNumber || '-'}</Typography></Grid>
                    <Grid item xs={4}><Typography variant="caption" color="text.secondary">Block</Typography><Typography variant="body2">{detailItem.BlockNumber || '-'}</Typography></Grid>
                  </Grid>
                </CardContent>
              </Card>

              <Card>
                <CardContent sx={{ '&:last-child': { pb: 2 } }}>
                  <Typography variant="subtitle2" sx={{ mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <WifiIcon fontSize="small" color="primary" /> Package Details
                  </Typography>
                  <Grid container spacing={1.5}>
                    <Grid item xs={6}><Typography variant="caption" color="text.secondary">Plan</Typography><Typography variant="body2" fontWeight={600}>{detailItem.plan?.PlanName || '-'}</Typography></Grid>
                    <Grid item xs={6}><Typography variant="caption" color="text.secondary">Speed</Typography><Typography variant="body2"><Chip label={detailItem.plan?.SpeedUpDown} size="small" color="success" variant="outlined" /></Typography></Grid>
                    <Grid item xs={6}><Typography variant="caption" color="text.secondary">Price</Typography><Typography variant="body2" color="primary.main" fontWeight={700}>RM {detailItem.plan?.PriceMonthly?.toFixed(2) || '0.00'}/month</Typography></Grid>
                    <Grid item xs={6}><Typography variant="caption" color="text.secondary">Contract</Typography><Typography variant="body2">{detailItem.plan?.ContractDuration || 0} months</Typography></Grid>
                  </Grid>
                </CardContent>
              </Card>

              <Card>
                <CardContent sx={{ '&:last-child': { pb: 2 } }}>
                  <Typography variant="subtitle2" sx={{ mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <LinkIcon fontSize="small" color="primary" /> Uploaded Files
                  </Typography>
                  <Grid container spacing={1.5}>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary">IC Upload</Typography>
                      {detailItem.IC_Upload_Link ? (
                        <Box><Typography variant="body2">{detailItem.IC_Upload_Link.split('/').pop()}</Typography>
                          <Button size="small" href={detailItem.IC_Upload_Link} target="_blank" startIcon={<FileDownloadIcon />} sx={{ mt: 0.5 }}>View</Button></Box>
                      ) : <Typography variant="body2" color="text.secondary">No file</Typography>}
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary">Bill Upload</Typography>
                      {detailItem.Bill_Upload_Link ? (
                        <Box><Typography variant="body2">{detailItem.Bill_Upload_Link.split('/').pop()}</Typography>
                          <Button size="small" href={detailItem.Bill_Upload_Link} target="_blank" startIcon={<FileDownloadIcon />} sx={{ mt: 0.5 }}>View</Button></Box>
                      ) : <Typography variant="body2" color="text.secondary">No file</Typography>}
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>

              {detailItem.schedules?.length > 0 && (
                <Card>
                  <CardContent sx={{ '&:last-child': { pb: 2 } }}>
                    <Typography variant="subtitle2" sx={{ mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CameraAltIcon fontSize="small" color="primary" /> Installation Photos
                    </Typography>
                    {detailItem.schedules.map((sched) => {
                      const photos = [
                        { label: 'Fiber Drop', url: sched.FiberDropPhoto }, { label: 'ONU Behavior', url: sched.ONUBehaviorPhoto },
                        { label: 'ONU Serial', url: sched.ONUSerialPhoto }, { label: 'Broadband Setup', url: sched.BroadbandSetupPhoto },
                        { label: 'Router Serial', url: sched.RouterSerialPhoto },
                      ].filter((p) => p.url);
                      if (photos.length === 0) return null;
                      return (
                        <Box key={sched.InstallationID} sx={{ mb: 1.5, p: 1.5, bgcolor: 'action.hover', borderRadius: 2 }}>
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1, fontWeight: 600 }}>
                            WO-{sched.InstallationID} <Chip label={sched.InstallationStatus} size="small" sx={{ height: 16, fontSize: 9, ml: 0.5 }} />
                          </Typography>
                          <Grid container spacing={1}>
                            {photos.map((p) => (
                              <Grid item xs={6} key={p.label}>
                                <Button size="small" href={p.url} target="_blank" startIcon={<FileDownloadIcon />} variant="outlined" fullWidth sx={{ fontSize: 11 }}>{p.label}</Button>
                              </Grid>
                            ))}
                          </Grid>
                        </Box>
                      );
                    })}
                  </CardContent>
                </Card>
              )}

              <Box sx={{ textAlign: 'center', pt: 1 }}>
                <Button variant="outlined" startIcon={<CameraAltIcon />} onClick={() => viewAllFiles(detailItem.ClientName)} sx={{ px: 3 }}>
                  View All Uploaded Files
                </Button>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0 }}>
          <Button onClick={() => setDetailOpen(false)} sx={{ color: 'text.secondary' }}>Close</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={filesDialogOpen} onClose={() => { setFilesDialogOpen(false); setFilesList([]); }} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Uploaded Files</DialogTitle>
        <DialogContent>
          {filesLoading ? <LinearProgress sx={{ borderRadius: 2 }} />
          : filesList.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>No files uploaded for this subscriber.</Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, pt: 1 }}>
              {filesList.map((f, i) => (
                <Box key={i} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 1.2, border: 1, borderColor: 'divider', borderRadius: 2, '&:hover': { bgcolor: 'action.hover' } }}>
                  <Typography variant="body2" sx={{ mr: 1 }}>{f.name}</Typography>
                  <Button size="small" href={f.url} target="_blank" startIcon={<FileDownloadIcon />}>View</Button>
                </Box>
              ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0 }}>
          <Button onClick={() => { setFilesDialogOpen(false); setFilesList([]); }} sx={{ color: 'text.secondary' }}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
