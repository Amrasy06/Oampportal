'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import {
  format, parseISO, startOfMonth, endOfMonth, startOfWeek, endOfWeek,
  addDays, addMonths, subMonths, isSameMonth, isSameDay, isToday,
} from 'date-fns';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Chip from '@mui/material/Chip';
import Skeleton from '@mui/material/Skeleton';
import TextField from '@mui/material/TextField';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import InputLabel from '@mui/material/InputLabel';
import FormControl from '@mui/material/FormControl';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import IconButton from '@mui/material/IconButton';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Divider from '@mui/material/Divider';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Alert from '@mui/material/Alert';
import LinearProgress from '@mui/material/LinearProgress';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import PersonIcon from '@mui/icons-material/Person';
import AssignmentIcon from '@mui/icons-material/Assignment';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';

const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const wizardSteps = ['Fiber Readiness', 'ONU Installation', 'Router Activation', 'Submit'];

const stepLegend = [
  { label: 'Drop Fiber Installation', key: 'fiber' },
  { label: 'ONU Installation', key: 'onu' },
  { label: 'Router Activation', key: 'router' },
  { label: 'Installation Done', key: 'done' },
];

function getStepStatus(wo, stepKey) {
  if (!wo) return 'pending';
  if (stepKey === 'fiber') {
    if (wo.FiberReady === 'No' && wo.Urgent) return 'urgent';
    if (wo.FiberReady) return 'completed';
    return 'pending';
  }
  if (stepKey === 'onu') {
    if (wo.ONUSerialNumber) return 'completed';
    return 'pending';
  }
  if (stepKey === 'router') {
    if (wo.RouterSerialNumber) return 'completed';
    return 'pending';
  }
  if (stepKey === 'done') {
    if (wo.InstallationStatus === 'Completed') return 'completed';
    return 'pending';
  }
  return 'pending';
}

function getCurrentStep(wo) {
  if (!wo || !wo.InstallationID) return 0;
  if (wo.InstallationStatus === 'Completed') return 4;
  if (!wo.FiberReady) return 0;
  if (wo.FiberReady === 'No' && wo.Urgent) return 0;
  if (!wo.ONUSerialNumber) return 1;
  if (!wo.RouterSerialNumber) return 2;
  return 3;
}

function isStepComplete(wo, stepIdx) {
  if (!wo) return false;
  if (stepIdx === 0) return wo.FiberReady === 'Yes' && !!wo.FiberDropPhoto;
  if (stepIdx === 1) return !!wo.ONUSerialNumber;
  if (stepIdx === 2) return !!wo.RouterSerialNumber;
  if (stepIdx === 3) return wo.InstallationStatus === 'Completed';
  return false;
}

export default function InstallationPage() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedWo, setSelectedWo] = useState(null);
  const [rightTab, setRightTab] = useState(0);
  const [selectedPending, setSelectedPending] = useState(null);
  const [activeStep, setActiveStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const [fiberReady, setFiberReady] = useState(null);
  const [fiberDropFile, setFiberDropFile] = useState(null);
  const fiberDropRef = useRef(null);

  const [onuSerial, setOnuSerial] = useState('');
  const [onuBehaviorFile, setOnuBehaviorFile] = useState(null);
  const [onuSerialFile, setOnuSerialFile] = useState(null);
  const onuBehaviorRef = useRef(null);
  const onuSerialPhotoRef = useRef(null);

  const [routerSerial, setRouterSerial] = useState('');
  const [broadbandSetupFile, setBroadbandSetupFile] = useState(null);
  const [routerSerialFile, setRouterSerialFile] = useState(null);
  const broadbandSetupRef = useRef(null);
  const routerSerialPhotoRef = useRef(null);

  const [technicians, setTechnicians] = useState([]);
  const [currentUserRole, setCurrentUserRole] = useState(null);

  const [assignForm, setAssignForm] = useState({
    ScheduledDate: '', ScheduledTime: '', PPPOE_Username: '', PPPOE_Password: '', VLAN_ID: '', assignedTo: '',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    const resp = await fetch('/api/schedules');
    if (resp.status === 401) { window.location.href = '/login'; return; }
    const res = await resp.json();
    setSchedules(Array.isArray(res) ? res : []);
    setLoading(false);
  }, []);

  useEffect(() => {
    // Load current user info
    fetch('/api/auth/me').then(r => r.json()).then(d => {
      if (d.user) {
        setCurrentUserRole(d.user.role);
      }
    });
    // Load available technicians
    fetch('/api/users').then(r => r.json()).then(d => {
      if (d.users) {
        setTechnicians(d.users.filter(u => u.role === 'installer'));
      }
    }).catch(() => {});
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  useEffect(() => {
    if (!loading && schedules.length > 0) {
      const dated = schedules.filter(s => s.ScheduledDate).sort((a, b) => new Date(a.ScheduledDate) - new Date(b.ScheduledDate));
      if (dated.length > 0 && !selectedDate) {
        setSelectedDate(parseISO(dated[0].ScheduledDate));
      }
    }
  }, [loading, schedules]);

  const getSchedulesForDate = (date) =>
    schedules.filter((s) => s.ScheduledDate && isSameDay(parseISO(s.ScheduledDate), date));

  const pendingOrders = schedules.filter((s) => s.InstallationStatus === 'Pending Installation');

  const handleSelectPending = (wo) => {
    setSelectedPending(wo);
    setSelectedWo(null);
    setAssignForm({ ScheduledDate: format(new Date(), 'yyyy-MM-dd'), ScheduledTime: '09:00', PPPOE_Username: '', PPPOE_Password: '', VLAN_ID: '' });
  };

  const handleAssign = async () => {
    if (!selectedPending) return;
    const scheduledDate = assignForm.ScheduledDate && assignForm.ScheduledTime
      ? new Date(`${assignForm.ScheduledDate}T${assignForm.ScheduledTime}`).toISOString() : null;
    const payload = {
      InstallationID: selectedPending.InstallationID, ScheduledDate: scheduledDate,
      PPPOE_Username: assignForm.PPPOE_Username || null, PPPOE_Password: assignForm.PPPOE_Password || null,
      VLAN_ID: assignForm.VLAN_ID ? parseInt(assignForm.VLAN_ID) : null, InstallationStatus: 'Assigned to Tech',
    };
    if (assignForm.assignedTo) payload.assignedTo = parseInt(assignForm.assignedTo);
    await fetch('/api/schedules', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    setSelectedPending(null);
    setAssignForm({ ScheduledDate: '', ScheduledTime: '', PPPOE_Username: '', PPPOE_Password: '', VLAN_ID: '', assignedTo: '' });
    loadData();
  };

  const resetWizardState = () => {
    setActiveStep(0); setFiberReady(null); setFiberDropFile(null); setOnuSerial('');
    setOnuBehaviorFile(null); setOnuSerialFile(null); setRouterSerial('');
    setBroadbandSetupFile(null); setRouterSerialFile(null); setSubmitError(null);
    [fiberDropRef, onuBehaviorRef, onuSerialPhotoRef, broadbandSetupRef, routerSerialPhotoRef]
      .forEach((ref) => { if (ref.current) ref.current.value = ''; });
  };

  const openWorkflow = (wo) => {
    setSelectedWo(wo); setRightTab(2); resetWizardState();
    const step = getCurrentStep(wo);
    setActiveStep(step);
    setFiberReady(wo.FiberReady || null);
    setOnuSerial(wo.ONUSerialNumber || '');
    setRouterSerial(wo.RouterSerialNumber || '');
  };

  const uploadFile = async (file, clientName) => {
    const fd = new FormData();
    fd.append('file', file); fd.append('clientName', clientName);
    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    return res.json();
  };

  const handleSaveStep = async (stepIndex, stay = false) => {
    if (!selectedWo) return;
    setSaving(true); setSubmitError(null);
    const clientName = selectedWo.registration?.ClientName || 'unknown';
    const payload = { InstallationID: selectedWo.InstallationID };

    try {
      if (stepIndex === 0) {
        if (!fiberReady) { setSubmitError('Please select fiber readiness'); setSaving(false); return; }
        if (fiberReady === 'Yes') {
          const hasPhoto = fiberDropFile || selectedWo?.FiberDropPhoto;
          if (!hasPhoto) { setSubmitError('Fiber drop photo is required'); setSaving(false); return; }
          payload.Urgent = false;
          payload.InstallationStatus = 'In Progress';
        } else {
          payload.Urgent = true;
        }
        payload.FiberReady = fiberReady;
        if (fiberDropFile) { const result = await uploadFile(fiberDropFile, clientName); payload.FiberDropPhoto = result.url; }
      } else if (stepIndex === 1) {
        if (!onuSerial.trim()) { setSubmitError('ONU Serial Number is required'); setSaving(false); return; }
        payload.ONUSerialNumber = onuSerial.trim();
        if (onuBehaviorFile) { const r = await uploadFile(onuBehaviorFile, clientName); payload.ONUBehaviorPhoto = r.url; }
        if (onuSerialFile) { const r = await uploadFile(onuSerialFile, clientName); payload.ONUSerialPhoto = r.url; }
      } else if (stepIndex === 2) {
        if (!routerSerial.trim()) { setSubmitError('Router Serial Number is required'); setSaving(false); return; }
        payload.RouterSerialNumber = routerSerial.trim();
        if (broadbandSetupFile) { const r = await uploadFile(broadbandSetupFile, clientName); payload.BroadbandSetupPhoto = r.url; }
        if (routerSerialFile) { const r = await uploadFile(routerSerialFile, clientName); payload.RouterSerialPhoto = r.url; }
      } else if (stepIndex === 3) {
        if (!onuSerial.trim() || !routerSerial.trim()) { setSubmitError('All serial numbers must be filled before submitting'); setSaving(false); return; }
        payload.InstallationStatus = 'Completed'; payload.Urgent = false;
      }

      const res = await fetch('/api/schedules', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Save failed');
      const updated = await res.json();
      setSelectedWo({ ...selectedWo, ...updated });
      if (stay) { setSubmitError(null); }
      else if (stepIndex === 3) { setActiveStep(4); }
      else { setActiveStep(stepIndex + 1); }
      loadData();
    } catch (e) { setSubmitError(e.message); }
    setSaving(false);
  };

  const handleWoClick = async (wo) => {
    const full = await fetch(`/api/schedules?InstallationID=${wo.InstallationID}`).then(r => r.json()).catch(() => wo);
    const woData = full.InstallationID ? full : wo;
    if (woData.InstallationStatus === 'Pending Installation') { setSelectedPending(woData); setRightTab(0); handleSelectPending(woData); }
    else { openWorkflow(woData); }
  };

  const handleStepClick = (stepIdx) => {
    if (selectedWo && isStepComplete(selectedWo, stepIdx)) {
      setActiveStep(stepIdx);
      setFiberReady(selectedWo.FiberReady || null);
      setOnuSerial(selectedWo.ONUSerialNumber || '');
      setRouterSerial(selectedWo.RouterSerialNumber || '');
      setSubmitError(null);
    }
  };

  const renderLegend = (wo) => {
    if (!wo) return null;
    return (
      <Card variant="outlined" sx={{ bgcolor: 'action.hover', border: 'none' }}>
        <CardContent sx={{ py: 1.5, '&:last-child': { pb: 1.5 } }}>
          <Typography variant="subtitle2" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
            <AssignmentIcon fontSize="small" /> Workflow Progress
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
            {stepLegend.map((s) => {
              const status = getStepStatus(wo, s.key);
              const color = status === 'completed' ? 'success.main' : status === 'urgent' ? 'error.main' : 'text.disabled';
              return (
                <Box key={s.key} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: color }} />
                  <Typography variant="caption" sx={{ flex: 1, color: status === 'pending' ? 'text.disabled' : 'text.primary', fontWeight: status !== 'pending' ? 600 : 400 }}>
                    {s.label}
                  </Typography>
                  {status === 'urgent' && <Chip label="URGENT" size="small" color="error" sx={{ height: 18, fontSize: 9, fontWeight: 700 }} />}
                  {status === 'completed' && <CheckCircleIcon sx={{ fontSize: 14, color: 'success.main' }} />}
                  {status === 'pending' && <RadioButtonUncheckedIcon sx={{ fontSize: 14, color: 'text.disabled' }} />}
                </Box>
              );
            })}
          </Box>
        </CardContent>
      </Card>
    );
  };

  const renderCalendarDays = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);
    const rows = [];
    let day = startDate;

    while (day <= endDate) {
      const days = [];
      for (let i = 0; i < 7; i++) {
        const daySchedules = getSchedulesForDate(day);
        const isCurrent = isSameMonth(day, currentMonth);
        const isSelected = selectedDate && isSameDay(day, selectedDate);
        const hasWOs = daySchedules.length > 0;

        days.push(
          <Box key={day.toISOString()} sx={{
            minHeight: 90, p: 0.5, border: 1, borderColor: 'divider',
            opacity: isCurrent ? 1 : 0.3,
            bgcolor: isSelected ? 'action.selected' : 'transparent',
            cursor: 'pointer', position: 'relative',
            transition: 'background 0.15s',
            '&:hover': { bgcolor: 'action.hover' },
            overflow: 'hidden',
          }}
            onClick={() => { setSelectedDate(day); setSelectedWo(null); }}
          >
            <Box sx={{
              width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center',
              borderRadius: '50%',
              bgcolor: isToday(day) ? 'primary.main' : hasWOs ? 'primary.light' : 'transparent',
              color: isToday(day) ? '#fff' : hasWOs ? '#fff' : 'text.primary',
              fontSize: 12, fontWeight: isToday(day) ? 700 : hasWOs ? 600 : 400,
              mb: 0.3, mx: 'auto',
              ...(hasWOs && !isToday(day) && { opacity: 0.8 }),
            }}>
              {format(day, 'd')}
            </Box>
            {daySchedules.slice(0, 2).map((s) => (
              <Chip key={s.InstallationID}
                label={`WO-${s.InstallationID}`}
                size="small"
                color={s.Urgent ? 'error' : s.InstallationStatus === 'Completed' ? 'success' : 'warning'}
                sx={{ height: 16, fontSize: 8, mb: 0.2, maxWidth: '100%', display: 'block', fontWeight: 700 }}
                onClick={(e) => { e.stopPropagation(); handleWoClick(s); }}
              />
            ))}
            {daySchedules.length > 2 && (
              <Typography variant="caption" sx={{ fontSize: 8, color: 'text.secondary', display: 'block', textAlign: 'center' }}>
                +{daySchedules.length - 2}
              </Typography>
            )}
          </Box>
        );
        day = addDays(day, 1);
      }
      rows.push(<Box key={day.toISOString()} sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>{days}</Box>);
    }
    return rows;
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', gap: 2 }}>
        <Skeleton variant="rounded" height={500} sx={{ flex: 1, borderRadius: 3 }} />
        <Skeleton variant="rounded" height={500} width={320} sx={{ borderRadius: 3 }} />
      </Box>
    );
  }

  const dayWOs = selectedDate ? getSchedulesForDate(selectedDate) : [];

  const renderWorkflowWizard = () => {
    if (!selectedWo) {
      return (
        <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 6 }}>
          Select a work order to start the workflow.
        </Typography>
      );
    }

    const isCompleted = selectedWo.InstallationStatus === 'Completed';
    const customerType = selectedWo.registration?.CustomerType || 'Open Access';
    const isOpenAccess = customerType === 'Open Access';
    const step = activeStep;

    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                WO-{selectedWo.InstallationID}: {selectedWo.registration?.ClientName}
              </Typography>
              {selectedWo.Urgent && <Chip label="URGENT" size="small" color="error" sx={{ fontWeight: 700 }} />}
            </Box>
            <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5 }}>
              <Chip label={isOpenAccess ? 'Open Access' : 'White Label'} size="small" color={isOpenAccess ? 'info' : 'secondary'} sx={{ fontWeight: 600, height: 20, fontSize: 10 }} />
              <Chip label={selectedWo.InstallationStatus} size="small" color={selectedWo.InstallationStatus === 'Completed' ? 'success' : 'warning'} sx={{ fontWeight: 600, height: 20, fontSize: 10 }} />
            </Box>
          </Box>
        </Box>

        {renderLegend(selectedWo)}

        <Card variant="outlined" sx={{ bgcolor: 'action.hover', border: 'none' }}>
          <CardContent sx={{ py: 1.5, '&:last-child': { pb: 1.5 } }}>
            <Typography variant="subtitle2" sx={{ mb: 1.5, color: 'text.secondary' }}>Customer Details</Typography>
            <Grid container spacing={1}>
              <Grid item xs={6}><Typography variant="caption" color="text.secondary">Name</Typography><Typography variant="body2" fontWeight={600}>{selectedWo.registration?.ClientName || '-'}</Typography></Grid>
              <Grid item xs={6}><Typography variant="caption" color="text.secondary">Contact</Typography><Typography variant="body2">{selectedWo.registration?.ContactNumber || '-'}</Typography></Grid>
              <Grid item xs={6}><Typography variant="caption" color="text.secondary">Address</Typography><Typography variant="body2">{[selectedWo.registration?.UnitNumber, selectedWo.registration?.building?.BuildingName, selectedWo.registration?.building?.Address].filter(Boolean).join(', ') || '-'}</Typography></Grid>
              <Grid item xs={6}><Typography variant="caption" color="text.secondary">Email</Typography><Typography variant="body2">{selectedWo.registration?.EmailAddress || '-'}</Typography></Grid>
              {(selectedWo.PPPOE_Username || selectedWo.PPPOE_Password || selectedWo.VLAN_ID) && (
                <>
                  <Grid item xs={12}><Divider /></Grid>
                  <Grid item xs={4}><Typography variant="caption" color="text.secondary">PPPoE</Typography><Typography variant="body2">{selectedWo.PPPOE_Username || '-'}</Typography></Grid>
                  <Grid item xs={4}><Typography variant="caption" color="text.secondary">Password</Typography><Typography variant="body2">{selectedWo.PPPOE_Password || '-'}</Typography></Grid>
                  <Grid item xs={4}><Typography variant="caption" color="text.secondary">VLAN</Typography><Typography variant="body2">{selectedWo.VLAN_ID || '-'}</Typography></Grid>
                </>
              )}
            </Grid>
          </CardContent>
        </Card>

        {!isCompleted && (
          <Stepper activeStep={step} nonLinear sx={{ mb: 0.5 }}>
            {wizardSteps.map((label, idx) => {
              const completed = isStepComplete(selectedWo, idx);
              const disabled = !completed && idx > getCurrentStep(selectedWo);
              return (
                <Step key={label} completed={completed} disabled={disabled}>
                  <StepLabel onClick={() => handleStepClick(idx)} sx={{ cursor: completed ? 'pointer' : 'default' }}>
                    {label}
                  </StepLabel>
                </Step>
              );
            })}
          </Stepper>
        )}

        {isCompleted ? (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <CheckCircleIcon color="success" sx={{ fontSize: 56, mb: 1.5 }} />
            <Typography variant="h6" color="success.main" fontWeight={700}>Installation Completed</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>All steps completed for this work order.</Typography>
            {selectedWo.ONUSerialNumber && <Typography variant="caption" display="block" sx={{ mt: 1 }}>ONU: {selectedWo.ONUSerialNumber}</Typography>}
            {selectedWo.RouterSerialNumber && <Typography variant="caption" display="block">Router: {selectedWo.RouterSerialNumber}</Typography>}
            <Button variant="outlined" sx={{ mt: 2 }} onClick={() => { setSelectedWo(null); setRightTab(1); }}>Back to Work Orders</Button>
          </Box>
        ) : (
          <>
            {isOpenAccess && step < 2 && <Alert severity="info" sx={{ mb: 1, borderRadius: 2 }}>Phase A — Infrastructure Installer</Alert>}
            {isOpenAccess && step >= 2 && <Alert severity="info" sx={{ mb: 1, borderRadius: 2 }}>Phase B — Open Access RSP Installer</Alert>}
            {submitError && <Alert severity="error" sx={{ mb: 1, borderRadius: 2 }} onClose={() => setSubmitError(null)}>{submitError}</Alert>}

            {step === 0 && (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Typography variant="subtitle2">Is fiber ready at the premise?</Typography>
                {selectedWo.FiberReady === 'Yes' && <Alert severity="success" sx={{ borderRadius: 2 }}>Fiber is marked as ready. Edit below if needed.</Alert>}
                {selectedWo.FiberReady === 'No' && <Alert severity="error" sx={{ borderRadius: 2 }}>Fiber was marked as not ready — urgent work order.</Alert>}
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button variant={fiberReady === 'Yes' ? 'contained' : 'outlined'} color={fiberReady === 'Yes' ? 'success' : 'inherit'}
                    onClick={() => setFiberReady('Yes')} startIcon={fiberReady === 'Yes' ? <CheckCircleIcon /> : <RadioButtonUncheckedIcon />}>
                    Yes, Fiber is Ready
                  </Button>
                  <Button variant={fiberReady === 'No' ? 'contained' : 'outlined'} color={fiberReady === 'No' ? 'error' : 'inherit'}
                    onClick={() => setFiberReady('No')} startIcon={fiberReady === 'No' ? <WarningAmberIcon /> : <RadioButtonUncheckedIcon />}>
                    No, Fiber Not Ready
                  </Button>
                </Box>
                {fiberReady && (
                  <Box sx={{ pl: 2, borderLeft: 3, borderColor: fiberReady === 'No' ? 'error.main' : 'success.main' }}>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      {fiberReady === 'No' ? 'Upload fiber drop photo (optional for now, required later):' : 'Upload fiber drop photo as proof:'}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Button variant="outlined" component="label" size="small" color={fiberReady === 'No' ? 'error' : 'success'}>
                        {fiberDropFile ? fiberDropFile.name : 'Choose Photo'}
                        <input ref={fiberDropRef} type="file" accept="image/*" hidden onChange={(e) => setFiberDropFile(e.target.files[0])} />
                      </Button>
                      {fiberDropFile && <Chip label={fiberDropFile.name} size="small" onDelete={() => { setFiberDropFile(null); if (fiberDropRef.current) fiberDropRef.current.value = ''; }} />}
                      {selectedWo.FiberDropPhoto && !fiberDropFile && <Chip label="Photo uploaded" size="small" color="success" />}
                    </Box>
                  </Box>
                )}
                {fiberReady === 'Yes' ? (
                  <Button variant="contained" color="success" onClick={() => handleSaveStep(0)} disabled={saving || (!fiberDropFile && !selectedWo?.FiberDropPhoto)}>
                    {saving ? <LinearProgress sx={{ width: 100 }} /> : 'Save & Continue'}
                  </Button>
                ) : fiberReady === 'No' ? (
                  <Button variant="contained" color="error" onClick={() => handleSaveStep(0, true)} disabled={saving} startIcon={<WarningAmberIcon />}>
                    {saving ? <LinearProgress sx={{ width: 100 }} /> : 'Update Urgent'}
                  </Button>
                ) : null}
                {selectedWo.FiberReady === 'Yes' && isStepComplete(selectedWo, 0) && (
                  <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center' }}>Click ONU Installation above to proceed.</Typography>
                )}
                {selectedWo.Urgent && (
                  <Typography variant="caption" color="error" sx={{ textAlign: 'center', fontWeight: 600 }}>Urgent — cannot advance until fiber is ready.</Typography>
                )}
              </Box>
            )}

            {step === 1 && (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Typography variant="subtitle2">ONU Installation</Typography>
                <TextField label="ONU Serial Number" size="small" value={onuSerial} onChange={(e) => setOnuSerial(e.target.value)} fullWidth placeholder="Type or scan ONU serial" required />
                {selectedWo.ONUSerialNumber && <Typography variant="caption" color="text.secondary">Saved: {selectedWo.ONUSerialNumber}</Typography>}
                <Typography variant="body2" color="text.secondary">ONU Behavior Photo (lights/status):</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Button variant="outlined" component="label" size="small">{onuBehaviorFile ? onuBehaviorFile.name : 'Choose Photo'}
                    <input ref={onuBehaviorRef} type="file" accept="image/*" hidden onChange={(e) => setOnuBehaviorFile(e.target.files[0])} /></Button>
                  {onuBehaviorFile && <Chip label={onuBehaviorFile.name} size="small" onDelete={() => { setOnuBehaviorFile(null); if (onuBehaviorRef.current) onuBehaviorRef.current.value = ''; }} />}
                  {selectedWo.ONUBehaviorPhoto && !onuBehaviorFile && <Chip label="Uploaded" size="small" color="success" />}
                </Box>
                <Typography variant="body2" color="text.secondary">ONU Serial Photo (sticker):</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Button variant="outlined" component="label" size="small">{onuSerialFile ? onuSerialFile.name : 'Choose Photo'}
                    <input ref={onuSerialPhotoRef} type="file" accept="image/*" hidden onChange={(e) => setOnuSerialFile(e.target.files[0])} /></Button>
                  {onuSerialFile && <Chip label={onuSerialFile.name} size="small" onDelete={() => { setOnuSerialFile(null); if (onuSerialPhotoRef.current) onuSerialPhotoRef.current.value = ''; }} />}
                  {selectedWo.ONUSerialPhoto && !onuSerialFile && <Chip label="Uploaded" size="small" color="success" />}
                </Box>
                <Button variant="contained" onClick={() => handleSaveStep(1)} disabled={saving || !onuSerial.trim()}>
                  {saving ? <LinearProgress sx={{ width: 100 }} /> : 'Save & Continue'}
                </Button>
              </Box>
            )}

            {step === 2 && (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Typography variant="subtitle2">{isOpenAccess ? 'Phase B: Router / RG Activation' : 'Router / RG Activation'}</Typography>
                <TextField label="Router Serial Number" size="small" value={routerSerial} onChange={(e) => setRouterSerial(e.target.value)} fullWidth placeholder="Type or scan router serial" required />
                {selectedWo.RouterSerialNumber && <Typography variant="caption" color="text.secondary">Saved: {selectedWo.RouterSerialNumber}</Typography>}
                <Typography variant="body2" color="text.secondary">Broadband Setup Photo:</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Button variant="outlined" component="label" size="small">{broadbandSetupFile ? broadbandSetupFile.name : 'Choose Photo'}
                    <input ref={broadbandSetupRef} type="file" accept="image/*" hidden onChange={(e) => setBroadbandSetupFile(e.target.files[0])} /></Button>
                  {broadbandSetupFile && <Chip label={broadbandSetupFile.name} size="small" onDelete={() => { setBroadbandSetupFile(null); if (broadbandSetupRef.current) broadbandSetupRef.current.value = ''; }} />}
                  {selectedWo.BroadbandSetupPhoto && !broadbandSetupFile && <Chip label="Uploaded" size="small" color="success" />}
                </Box>
                <Typography variant="body2" color="text.secondary">Router Serial Photo (sticker):</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Button variant="outlined" component="label" size="small">{routerSerialFile ? routerSerialFile.name : 'Choose Photo'}
                    <input ref={routerSerialPhotoRef} type="file" accept="image/*" hidden onChange={(e) => setRouterSerialFile(e.target.files[0])} /></Button>
                  {routerSerialFile && <Chip label={routerSerialFile.name} size="small" onDelete={() => { setRouterSerialFile(null); if (routerSerialPhotoRef.current) routerSerialPhotoRef.current.value = ''; }} />}
                  {selectedWo.RouterSerialPhoto && !routerSerialFile && <Chip label="Uploaded" size="small" color="success" />}
                </Box>
                <Button variant="contained" onClick={() => handleSaveStep(2)} disabled={saving || !routerSerial.trim()}>
                  {saving ? <LinearProgress sx={{ width: 100 }} /> : 'Save & Continue'}
                </Button>
              </Box>
            )}

            {step === 3 && (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Alert severity="warning" sx={{ borderRadius: 2 }}>
                  <Typography variant="body2" fontWeight={600}>Review before submitting</Typography>
                  <Typography variant="caption">The portal will block submission if required fields are missing.</Typography>
                </Alert>
                <Card variant="outlined">
                  <CardContent sx={{ py: 1.5, '&:last-child': { pb: 1.5 } }}>
                    <Grid container spacing={1}>
                      <Grid item xs={6}><Typography variant="caption" color="text.secondary">Fiber Ready</Typography><Typography variant="body2">{selectedWo.FiberReady || fiberReady || '-'}</Typography></Grid>
                      {selectedWo.FiberDropPhoto && <Grid item xs={6}><Typography variant="caption" color="text.secondary">Fiber Drop Proof</Typography><Button size="small" href={selectedWo.FiberDropPhoto} target="_blank">View</Button></Grid>}
                      <Grid item xs={6}><Typography variant="caption" color="text.secondary">ONU Serial</Typography><Typography variant="body2">{onuSerial || selectedWo.ONUSerialNumber || '-'}</Typography></Grid>
                      <Grid item xs={6}><Typography variant="caption" color="text.secondary">Router Serial</Typography><Typography variant="body2">{routerSerial || selectedWo.RouterSerialNumber || '-'}</Typography></Grid>
                    </Grid>
                  </CardContent>
                </Card>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {[
                    { label: 'ONU Behavior Photo', done: !!(selectedWo.ONUBehaviorPhoto || onuBehaviorFile) },
                    { label: 'ONU Serial Photo', done: !!(selectedWo.ONUSerialPhoto || onuSerialFile) },
                    { label: 'Broadband Setup Photo', done: !!(selectedWo.BroadbandSetupPhoto || broadbandSetupFile) },
                    { label: 'Router Serial Photo', done: !!(selectedWo.RouterSerialPhoto || routerSerialFile) },
                  ].map((item) => (
                    <Box key={item.label} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {item.done ? <CheckCircleIcon color="success" fontSize="small" /> : <RadioButtonUncheckedIcon color="error" fontSize="small" />}
                      <Typography variant="body2">{item.label}</Typography>
                    </Box>
                  ))}
                </Box>
                <Button variant="contained" color="success" onClick={() => handleSaveStep(3)} disabled={saving} size="large">
                  {saving ? <LinearProgress sx={{ width: 150 }} /> : 'Submit Form'}
                </Button>
              </Box>
            )}
          </>
        )}
      </Box>
    );
  };

  return (
    <Grid container spacing={3}>
      <Grid item xs={12} md={8}>
        <Paper variant="outlined" sx={{ p: 2, borderRadius: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <IconButton onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} sx={{ bgcolor: 'action.hover', '&:hover': { bgcolor: 'action.selected' } }}>
                <ChevronLeftIcon />
              </IconButton>
              <Typography variant="h6" sx={{ fontWeight: 700, minWidth: 180, textAlign: 'center' }}>{format(currentMonth, 'MMMM yyyy')}</Typography>
              <IconButton onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} sx={{ bgcolor: 'action.hover', '&:hover': { bgcolor: 'action.selected' } }}>
                <ChevronRightIcon />
              </IconButton>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', gap: 1.5, mb: 1.5, justifyContent: 'center' }}>
            <Chip label="In Progress" size="small" color="warning" sx={{ height: 18, fontSize: 9, fontWeight: 700 }} />
            <Chip label="Urgent" size="small" color="error" sx={{ height: 18, fontSize: 9, fontWeight: 700 }} />
            <Chip label="Completed" size="small" color="success" sx={{ height: 18, fontSize: 9, fontWeight: 700 }} />
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', mb: 0.3 }}>
            {weekDays.map((d) => (
              <Typography key={d} variant="caption" align="center" sx={{ fontWeight: 700, color: 'text.secondary', fontSize: 10 }}>
                {d}
              </Typography>
            ))}
          </Box>
          {renderCalendarDays()}
        </Paper>
      </Grid>

      <Grid item xs={12} md={4}>
        <Paper variant="outlined" sx={{ borderRadius: 3, minHeight: 500, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <Tabs value={rightTab} onChange={(_, v) => { setRightTab(v); if (v !== 2) setSelectedWo(null); }} sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
            <Tab label={`Assign (${pendingOrders.length})`} icon={<AssignmentIcon />} iconPosition="start" sx={{ minHeight: 48, fontWeight: 600 }} />
            <Tab label="Work Orders" icon={<PersonIcon />} iconPosition="start" sx={{ minHeight: 48, fontWeight: 600 }} />
            {selectedWo && <Tab label="Workflow" icon={<AssignmentIcon />} iconPosition="start" sx={{ minHeight: 48, fontWeight: 600 }} />}
          </Tabs>

          {rightTab === 0 && (
            <Box sx={{ p: 2, flex: 1, display: 'flex', flexDirection: 'column', gap: 2, overflow: 'auto' }}>
              {pendingOrders.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>No pending work orders</Typography>
              ) : (
                <>
                  <Typography variant="subtitle2" color="text.secondary">Select pending customer to assign:</Typography>
                  <List dense sx={{ maxHeight: 200, overflow: 'auto', border: 1, borderColor: 'divider', borderRadius: 2 }}>
                    {pendingOrders.map((wo) => (
                      <Box key={wo.InstallationID}>
                        <ListItemButton selected={selectedPending?.InstallationID === wo.InstallationID} onClick={() => handleSelectPending(wo)}
                          sx={{ borderRadius: 1, '&.Mui-selected': { bgcolor: 'action.selected' } }}>
                          <ListItemText primary={wo.registration?.ClientName || `WO-${wo.InstallationID}`}
                            secondary={`WO-${wo.InstallationID} | ${wo.InstallationStatus}${wo.registration?.ContactNumber ? ' | ' + wo.registration.ContactNumber : ''}`}
                            primaryTypographyProps={{ variant: 'body2', fontWeight: selectedPending?.InstallationID === wo.InstallationID ? 700 : 500 }} />
                        </ListItemButton>
                        <Divider component="li" />
                      </Box>
                    ))}
                  </List>
                  {selectedPending && (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
                      <Typography variant="subtitle2">Assign: <Chip label={selectedPending.registration?.ClientName} size="small" color="primary" sx={{ ml: 0.5, fontWeight: 600 }} /></Typography>
                      <Grid container spacing={1.5}>
                        <Grid item xs={6}><TextField label="Date" type="date" size="small" value={assignForm.ScheduledDate} onChange={(e) => setAssignForm({ ...assignForm, ScheduledDate: e.target.value })} fullWidth slotProps={{ inputLabel: { shrink: true } }} /></Grid>
                        <Grid item xs={6}><TextField label="Time" type="time" size="small" value={assignForm.ScheduledTime} onChange={(e) => setAssignForm({ ...assignForm, ScheduledTime: e.target.value })} fullWidth slotProps={{ inputLabel: { shrink: true } }} /></Grid>
                      </Grid>
                      <TextField label="PPPOE Username" size="small" value={assignForm.PPPOE_Username} onChange={(e) => setAssignForm({ ...assignForm, PPPOE_Username: e.target.value })} fullWidth placeholder="e.g. AHMAD881012" />
                      <TextField label="PPPOE Password" size="small" value={assignForm.PPPOE_Password} onChange={(e) => setAssignForm({ ...assignForm, PPPOE_Password: e.target.value })} fullWidth placeholder="Auto-generated or custom" />
                      <TextField label="VLAN ID" type="number" size="small" value={assignForm.VLAN_ID} onChange={(e) => setAssignForm({ ...assignForm, VLAN_ID: e.target.value })} fullWidth placeholder="e.g. 101" />
                      {currentUserRole !== 'installer' && technicians.length > 0 && (
                        <FormControl fullWidth size="small">
                          <InputLabel>Technician</InputLabel>
                          <Select value={assignForm.assignedTo} label="Technician" onChange={(e) => setAssignForm({ ...assignForm, assignedTo: e.target.value })}>
                            {technicians.map((t) => (
                              <MenuItem key={t.id} value={t.id.toString()}>{t.name} ({t.email})</MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      )}
                      <Button variant="contained" onClick={handleAssign} sx={{ mt: 0.5 }}>Assign to Tech</Button>
                    </Box>
                  )}
                </>
              )}
            </Box>
          )}

          {rightTab === 1 && (
            <Box sx={{ p: 2, flex: 1, overflow: 'auto' }}>
              <Typography variant="caption" sx={{ color: 'text.secondary', mb: 1.5, display: 'block' }}>
                Click a date on the calendar to view scheduled work orders. Dates with work orders are highlighted.
              </Typography>
              <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>
                {selectedDate ? (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <span>{format(selectedDate, 'd MMM yyyy')}</span>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 400 }}>
                      ({dayWOs.length} work order{dayWOs.length !== 1 ? 's' : ''})
                    </Typography>
                  </Box>
                ) : 'Select a Date on Calendar'}
              </Typography>
              {!selectedDate ? (
                <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>Click a date to view work orders.</Typography>
              ) : dayWOs.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}><Typography variant="body2" color="text.secondary">No work orders for this date</Typography></Box>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {dayWOs.map((wo) => (
                    <Card key={wo.InstallationID} variant="outlined"
                      sx={{
                        cursor: 'pointer', transition: 'transform 0.15s, border-color 0.15s',
                        '&:hover': { transform: 'translateX(3px)', borderColor: 'primary.main' },
                        borderColor: selectedWo?.InstallationID === wo.InstallationID ? 'primary.main' : undefined,
                      }}
                      onClick={() => handleWoClick(wo)}>
                      <CardContent sx={{ py: 1.5, '&:last-child': { pb: 1.5 } }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="subtitle2" fontWeight={700}>WO-{wo.InstallationID}</Typography>
                            {wo.Urgent && <Chip label="URGENT" size="small" color="error" sx={{ height: 16, fontSize: 8, fontWeight: 700 }} />}
                          </Box>
                          <Chip label={wo.InstallationStatus} size="small" color={wo.Urgent ? 'error' : wo.InstallationStatus === 'Completed' ? 'success' : 'warning'} sx={{ height: 20, fontSize: 10, fontWeight: 600 }} />
                        </Box>
                        <Typography variant="body2" fontWeight={600}>{wo.registration?.ClientName}</Typography>
                        {wo.PPPOE_Username && <Typography variant="caption" color="text.secondary">PPPoE: {wo.PPPOE_Username} | VLAN: {wo.VLAN_ID || '-'}</Typography>}
                      </CardContent>
                    </Card>
                  ))}
                </Box>
              )}
            </Box>
          )}

          {rightTab === 2 && (
            <Box sx={{ p: 2, flex: 1, overflow: 'auto' }}>
              {renderWorkflowWizard()}
            </Box>
          )}
        </Paper>
      </Grid>
    </Grid>
  );
}
