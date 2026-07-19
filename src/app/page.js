'use client';
import { useState, useEffect } from 'react';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Chip from '@mui/material/Chip';
import PeopleIcon from '@mui/icons-material/People';
import BusinessIcon from '@mui/icons-material/Business';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingActionsIcon from '@mui/icons-material/PendingActions';

const statCards = [
  { label: 'Total Subscribers', bg: '#EFF4FF', accent: '#2563EB', icon: <PeopleIcon />, key: 'subscribers' },
  { label: 'Buildings', bg: '#F5F0FF', accent: '#7C3AED', icon: <BusinessIcon />, key: 'buildings' },
  { label: 'Completed Installs', bg: '#EDFAF3', accent: '#16A34A', icon: <CheckCircleIcon />, key: 'completed' },
  { label: 'Pending Installs', bg: '#FFF6EB', accent: '#F59E0B', icon: <PendingActionsIcon />, key: 'pendingInstallations' },
];

const statusColors = {
  'Pending Installation': { bg: '#FEF3C7', color: '#B45309' },
  'Assigned to Tech': { bg: '#DBEAFE', color: '#1D4ED8' },
  Completed: { bg: '#DCFCE7', color: '#15803D' },
};

const DONUT_COLORS = ['#2563EB', '#7C3AED', '#16A34A', '#F59E0B', '#EF4444', '#0EA5E9'];

// ---------- Lightweight SVG area chart ----------
function AreaChart({ data, height = 220 }) {
  const [hover, setHover] = useState(null);
  if (!data?.length) return null;
  const W = 720, H = height, padL = 40, padB = 26, padT = 16, padR = 12;
  const max = Math.max(...data.map((d) => d.count), 1);
  const niceMax = Math.ceil(max / 5) * 5 || 5;
  const x = (i) => padL + (i * (W - padL - padR)) / (data.length - 1);
  const y = (v) => padT + (H - padT - padB) * (1 - v / niceMax);
  const pts = data.map((d, i) => [x(i), y(d.count)]);
  const line = pts.map(([px, py], i) => `${i === 0 ? 'M' : 'L'}${px},${py}`).join(' ');
  const area = `${line} L${pts[pts.length - 1][0]},${H - padB} L${pts[0][0]},${H - padB} Z`;
  const gridLines = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(niceMax * f));

  return (
    <Box sx={{ width: '100%', overflow: 'hidden' }}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block' }}
        onMouseLeave={() => setHover(null)}>
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2563EB" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#2563EB" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {gridLines.map((g) => (
          <g key={g}>
            <line x1={padL} x2={W - padR} y1={y(g)} y2={y(g)} stroke="#EAECF0" strokeWidth="1" />
            <text x={padL - 8} y={y(g) + 4} textAnchor="end" fontSize="11" fill="#98A2B3">{g}</text>
          </g>
        ))}
        <path d={area} fill="url(#areaGrad)" />
        <path d={line} fill="none" stroke="#2563EB" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {pts.map(([px, py], i) => (
          <g key={i}>
            <rect x={px - 15} y={padT} width="30" height={H - padT - padB} fill="transparent"
              onMouseEnter={() => setHover(i)} />
            <circle cx={px} cy={py} r={hover === i ? 5 : 3} fill="#fff" stroke="#2563EB" strokeWidth="2" />
            <text x={px} y={H - 8} textAnchor="middle" fontSize="11" fill="#98A2B3">{data[i].label}</text>
          </g>
        ))}
        {hover !== null && (
          <g>
            <rect x={Math.min(Math.max(pts[hover][0] - 45, padL), W - 104)} y={Math.max(pts[hover][1] - 44, 2)}
              width="90" height="32" rx="8" fill="#101828" />
            <text x={Math.min(Math.max(pts[hover][0] - 45, padL), W - 104) + 45} y={Math.max(pts[hover][1] - 44, 2) + 20}
              textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">
              {data[hover].count} installs
            </text>
          </g>
        )}
      </svg>
    </Box>
  );
}

// ---------- Lightweight SVG donut ----------
function Donut({ data, total, size = 170 }) {
  const stroke = 22, r = (size - stroke) / 2, c = size / 2;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  const sum = data.reduce((a, d) => a + d.count, 0) || 1;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={c} cy={c} r={r} fill="none" stroke="#F2F4F7" strokeWidth={stroke} />
      {data.map((d, i) => {
        const frac = d.count / sum;
        const el = (
          <circle key={d.name} cx={c} cy={c} r={r} fill="none"
            stroke={DONUT_COLORS[i % DONUT_COLORS.length]} strokeWidth={stroke}
            strokeDasharray={`${frac * circ} ${circ}`}
            strokeDashoffset={-offset * circ}
            transform={`rotate(-90 ${c} ${c})`} strokeLinecap="butt" />
        );
        offset += frac;
        return el;
      })}
      <text x={c} y={c - 4} textAnchor="middle" fontSize="22" fontWeight="800" fill="#101828">{total}</text>
      <text x={c} y={c + 16} textAnchor="middle" fontSize="11" fill="#667085">Total</text>
    </svg>
  );
}

function SectionCard({ title, action, children, sx }) {
  return (
    <Card sx={{ height: '100%', ...sx }}>
      <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography sx={{ fontWeight: 700, fontSize: '1rem' }}>{title}</Typography>
          {action}
        </Box>
        {children}
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetch('/api/auth/me').then((r) => (r.ok ? r.json() : null)).then((d) => setUser(d?.user || null)).catch(() => {});
    fetch('/api/dashboard')
      .then((r) => { if (!r.ok) return null; return r.json(); })
      .then((d) => { setData(d || { stats: {}, recentRegistrations: [], recentSchedules: [] }); setLoading(false); })
      .catch(() => { setData({ stats: {}, recentRegistrations: [], recentSchedules: [] }); setLoading(false); });
  }, []);

  if (loading) {
    return (
      <Grid container spacing={2.5}>
        {[...Array(4)].map((_, i) => (
          <Grid item xs={12} sm={6} lg={3} key={i}><Skeleton variant="rounded" height={110} sx={{ borderRadius: 4 }} /></Grid>
        ))}
        <Grid item xs={12} md={8}><Skeleton variant="rounded" height={300} sx={{ borderRadius: 4 }} /></Grid>
        <Grid item xs={12} md={4}><Skeleton variant="rounded" height={300} sx={{ borderRadius: 4 }} /></Grid>
        <Grid item xs={12}><Skeleton variant="rounded" height={320} sx={{ borderRadius: 4 }} /></Grid>
      </Grid>
    );
  }

  const stats = data.stats || {};
  const completionRate = stats.subscribers ? Math.round((stats.completed / stats.subscribers) * 100) : 0;
  const planDist = (data.planDistribution || []).slice(0, 6);
  const maxBuilding = Math.max(...(data.buildingDistribution || []).map((b) => b.count), 1);

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 800 }}>
          Welcome back{user?.name ? `, ${user.name.split(' ')[0]}` : ''}!
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Here's what's happening with your Open Access network.
        </Typography>
      </Box>

      <Grid container spacing={2.5}>
        {/* ---- Stat cards ---- */}
        {statCards.map((card) => (
          <Grid item xs={12} sm={6} lg={3} key={card.key}>
            <Card sx={{
              bgcolor: card.bg, border: 'none',
              transition: 'transform 0.15s, box-shadow 0.15s',
              '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 12px 28px rgba(16,24,40,0.10)' },
            }}>
              <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="caption" sx={{
                      fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
                      color: card.accent, display: 'block', mb: 0.5,
                    }}>
                      {card.label}
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 800, lineHeight: 1, color: '#101828' }}>
                      {stats[card.key] ?? 0}
                    </Typography>
                    {card.key === 'completed' && (
                      <Typography variant="caption" sx={{ color: '#16A34A', fontWeight: 600 }}>
                        {completionRate}% of subscribers
                      </Typography>
                    )}
                  </Box>
                  <Box sx={{
                    width: 48, height: 48, borderRadius: '50%',
                    bgcolor: '#FFFFFF', color: card.accent,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 2px 8px rgba(16,24,40,0.08)',
                  }}>
                    {card.icon}
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}

        {/* ---- Monthly trend + Plan donut ---- */}
        <Grid item xs={12} md={8}>
          <SectionCard title="Monthly Installations"
            action={<Chip label="Last 12 months" size="small" sx={{ bgcolor: '#F2F4F7', color: '#667085' }} />}>
            <AreaChart data={data.monthlyInstallations || []} />
          </SectionCard>
        </Grid>
        <Grid item xs={12} md={4}>
          <SectionCard title="Package Plans">
            <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1.5 }}>
              <Donut data={planDist} total={stats.subscribers ?? 0} />
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
              {planDist.map((p, i) => (
                <Box key={p.name} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: DONUT_COLORS[i % DONUT_COLORS.length] }} />
                  <Typography variant="body2" sx={{ flex: 1, color: 'text.secondary' }} noWrap>{p.name}</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>{p.count}</Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ width: 38, textAlign: 'right' }}>
                    {stats.subscribers ? Math.round((p.count / stats.subscribers) * 100) : 0}%
                  </Typography>
                </Box>
              ))}
            </Box>
          </SectionCard>
        </Grid>

        {/* ---- Recent work orders + Top buildings ---- */}
        <Grid item xs={12} md={7}>
          <SectionCard title="Recent Work Orders">
            <TableContainer sx={{ boxShadow: 'none', border: 'none' }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>WO #</TableCell>
                    <TableCell>Client</TableCell>
                    <TableCell>Building</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Date</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(data.recentSchedules || []).map((s) => (
                    <TableRow key={s.InstallationID} sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                      <TableCell sx={{ fontWeight: 700, color: '#2563EB' }}>WO-{s.InstallationID}</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{s.registration?.ClientName?.slice(0, 24) || '-'}</TableCell>
                      <TableCell sx={{ color: 'text.secondary' }}>{s.registration?.building?.BuildingName || '-'}</TableCell>
                      <TableCell>
                        <Chip label={s.InstallationStatus} size="small" sx={{
                          bgcolor: statusColors[s.InstallationStatus]?.bg || '#F2F4F7',
                          color: statusColors[s.InstallationStatus]?.color || 'text.secondary',
                          fontWeight: 600, height: 24,
                        }} />
                      </TableCell>
                      <TableCell sx={{ color: 'text.secondary' }}>
                        {s.ScheduledDate ? new Date(s.ScheduledDate).toLocaleDateString('en-GB') : '-'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </SectionCard>
        </Grid>
        <Grid item xs={12} md={5}>
          <SectionCard title="Subscribers by Building">
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
              {(data.buildingDistribution || []).map((b, i) => (
                <Box key={b.name}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>{b.name}</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: DONUT_COLORS[i % DONUT_COLORS.length] }}>
                      {b.count}
                    </Typography>
                  </Box>
                  <Box sx={{ height: 8, borderRadius: 999, bgcolor: '#F2F4F7', overflow: 'hidden' }}>
                    <Box sx={{
                      height: '100%', borderRadius: 999,
                      width: `${(b.count / maxBuilding) * 100}%`,
                      bgcolor: DONUT_COLORS[i % DONUT_COLORS.length],
                      transition: 'width 0.6s ease',
                    }} />
                  </Box>
                </Box>
              ))}
            </Box>
            <Box sx={{ mt: 3, p: 2, borderRadius: 3, bgcolor: '#F8FAFC', display: 'flex', justifyContent: 'space-around' }}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" sx={{ fontWeight: 800, color: '#16A34A' }}>{stats.completed ?? 0}</Typography>
                <Typography variant="caption" color="text.secondary">Completed</Typography>
              </Box>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" sx={{ fontWeight: 800, color: '#F59E0B' }}>{stats.pendingInstallations ?? 0}</Typography>
                <Typography variant="caption" color="text.secondary">Pending</Typography>
              </Box>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" sx={{ fontWeight: 800, color: '#2563EB' }}>{completionRate}%</Typography>
                <Typography variant="caption" color="text.secondary">Completion</Typography>
              </Box>
            </Box>
          </SectionCard>
        </Grid>

        {/* ---- Recent registrations ---- */}
        <Grid item xs={12}>
          <SectionCard title="Recent Registrations">
            <TableContainer sx={{ boxShadow: 'none', border: 'none' }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Order ID</TableCell>
                    <TableCell>Client</TableCell>
                    <TableCell>Package</TableCell>
                    <TableCell>Building</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Install Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(data.recentRegistrations || []).map((r) => (
                    <TableRow key={r.ID} sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                      <TableCell sx={{ fontWeight: 700, color: '#2563EB' }}>{r.IC_PassportNumber}</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{r.ClientName?.slice(0, 30)}</TableCell>
                      <TableCell><Chip label={r.plan?.PlanName || '-'} size="small" sx={{ bgcolor: '#EFF4FF', color: '#1D4ED8', fontWeight: 600, height: 24 }} /></TableCell>
                      <TableCell sx={{ color: 'text.secondary' }}>{r.building?.BuildingName || '-'}</TableCell>
                      <TableCell sx={{ color: 'text.secondary' }}>{r.CustomerType}</TableCell>
                      <TableCell>
                        {r.schedules?.[0] ? (
                          <Chip label={r.schedules[0].InstallationStatus} size="small" sx={{
                            bgcolor: statusColors[r.schedules[0].InstallationStatus]?.bg || '#F2F4F7',
                            color: statusColors[r.schedules[0].InstallationStatus]?.color || 'text.secondary',
                            fontWeight: 600, height: 24,
                          }} />
                        ) : '-'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </SectionCard>
        </Grid>
      </Grid>
    </Box>
  );
}
