'use client';
import { useState, useEffect } from 'react';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Chip from '@mui/material/Chip';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import PeopleIcon from '@mui/icons-material/People';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import PaymentsIcon from '@mui/icons-material/Payments';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import TableViewIcon from '@mui/icons-material/TableView';
import DescriptionIcon from '@mui/icons-material/Description';
import AssessmentIcon from '@mui/icons-material/Assessment';

const DONUT_COLORS = ['#16A34A', '#F59E0B', '#2563EB', '#7C3AED', '#EF4444', '#0EA5E9'];
const rm = (n) => `RM ${Number(n || 0).toLocaleString('en-MY', { minimumFractionDigits: 2 })}`;

function AreaChart({ data, height = 230 }) {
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
  return (
    <Box sx={{ width: '100%', overflow: 'hidden' }}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block' }} onMouseLeave={() => setHover(null)}>
        <defs>
          <linearGradient id="rptGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2563EB" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#2563EB" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {[0, 0.5, 1].map((f) => {
          const g = Math.round(niceMax * f);
          return (
            <g key={f}>
              <line x1={padL} x2={W - padR} y1={y(g)} y2={y(g)} stroke="#EAECF0" />
              <text x={padL - 8} y={y(g) + 4} textAnchor="end" fontSize="11" fill="#98A2B3">{g}</text>
            </g>
          );
        })}
        <path d={area} fill="url(#rptGrad)" />
        <path d={line} fill="none" stroke="#2563EB" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {pts.map(([px, py], i) => (
          <g key={i}>
            <rect x={px - 15} y={padT} width="30" height={H - padT - padB} fill="transparent" onMouseEnter={() => setHover(i)} />
            <circle cx={px} cy={py} r={hover === i ? 5 : 3} fill="#fff" stroke="#2563EB" strokeWidth="2" />
            <text x={px} y={H - 8} textAnchor="middle" fontSize="11" fill="#98A2B3">{data[i].label}</text>
          </g>
        ))}
        {hover !== null && (
          <g>
            <rect x={Math.min(Math.max(pts[hover][0] - 45, padL), W - 104)} y={Math.max(pts[hover][1] - 44, 2)} width="90" height="32" rx="8" fill="#101828" />
            <text x={Math.min(Math.max(pts[hover][0] - 45, padL), W - 104) + 45} y={Math.max(pts[hover][1] - 44, 2) + 20}
              textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">{data[hover].count} installs</text>
          </g>
        )}
      </svg>
    </Box>
  );
}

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
            strokeDasharray={`${frac * circ} ${circ}`} strokeDashoffset={-offset * circ}
            transform={`rotate(-90 ${c} ${c})`} />
        );
        offset += frac;
        return el;
      })}
      <text x={c} y={c - 4} textAnchor="middle" fontSize="22" fontWeight="800" fill="#101828">{total}</text>
      <text x={c} y={c + 16} textAnchor="middle" fontSize="11" fill="#667085">Total</text>
    </svg>
  );
}

function SectionCard({ title, action, children }) {
  return (
    <Card sx={{ height: '100%' }}>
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

export default function ReportsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/reports')
      .then((r) => {
        if (r.status === 401) { window.location.href = '/login'; return null; }
        if (r.status === 403) { window.location.href = '/'; return null; } // superadmin only
        return r.json();
      })
      .then((d) => { if (d) { setData(d); setLoading(false); } })
      .catch(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <Grid container spacing={2.5}>
        {[...Array(4)].map((_, i) => (
          <Grid item xs={12} sm={6} lg={3} key={i}><Skeleton variant="rounded" height={110} sx={{ borderRadius: 4 }} /></Grid>
        ))}
        <Grid item xs={12} md={8}><Skeleton variant="rounded" height={320} sx={{ borderRadius: 4 }} /></Grid>
        <Grid item xs={12} md={4}><Skeleton variant="rounded" height={320} sx={{ borderRadius: 4 }} /></Grid>
      </Grid>
    );
  }

  const s = data.stats;
  const statCards = [
    { label: 'Total Subscribers', value: s.subscribers, sub: `${s.completionRate}% activated`, bg: '#EFF4FF', accent: '#2563EB', icon: <PeopleIcon /> },
    { label: 'Active Services', value: s.completed, sub: 'installations completed', bg: '#EDFAF3', accent: '#16A34A', icon: <CheckCircleIcon /> },
    { label: 'Pending Installs', value: s.pending + s.assigned, sub: `${s.pending} waiting · ${s.assigned} assigned`, bg: '#FFF6EB', accent: '#F59E0B', icon: <PendingActionsIcon /> },
    { label: 'Est. Monthly Revenue', value: rm(s.monthlyRevenue), sub: s.monthlyRevenue ? `avg ${rm(s.avgRevenue)}/subscriber` : 'set plan prices to calculate', bg: '#F5F0FF', accent: '#7C3AED', icon: <PaymentsIcon /> },
  ];

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3, flexWrap: 'wrap', gap: 2 }} className="no-print">
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 800 }}>Operations Report</Typography>
          <Typography variant="body2" color="text.secondary">
            Generated {new Date(data.generatedAt).toLocaleString('en-GB')} · live data
          </Typography>
        </Box>
      </Box>

      <Grid container spacing={2.5}>
        {statCards.map((card) => (
          <Grid item xs={12} sm={6} lg={3} key={card.label}>
            <Card sx={{ bgcolor: card.bg, border: 'none' }}>
              <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="caption" sx={{ fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: card.accent, display: 'block', mb: 0.5 }}>
                      {card.label}
                    </Typography>
                    <Typography variant="h5" sx={{ fontWeight: 800, lineHeight: 1.1, color: '#101828' }} noWrap>
                      {card.value}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">{card.sub}</Typography>
                  </Box>
                  <Box sx={{ width: 48, height: 48, borderRadius: '50%', bgcolor: '#fff', color: card.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(16,24,40,0.08)', flexShrink: 0 }}>
                    {card.icon}
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}

        <Grid item xs={12} md={8}>
          <SectionCard title="Installation Analytics"
            action={<Chip label="Last 12 months" size="small" sx={{ bgcolor: '#F2F4F7', color: '#667085' }} />}>
            <AreaChart data={data.monthlyInstallations} />
          </SectionCard>
        </Grid>

        <Grid item xs={12} md={4}>
          <SectionCard title="Report Summary">
            <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1.5 }}>
              <Donut data={data.statusSummary} total={s.subscribers} />
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
              {data.statusSummary.map((st, i) => (
                <Box key={st.name} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: DONUT_COLORS[i % DONUT_COLORS.length] }} />
                  <Typography variant="body2" sx={{ flex: 1, color: 'text.secondary' }}>{st.name}</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>{st.count}</Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ width: 38, textAlign: 'right' }}>
                    {s.subscribers ? Math.round((st.count / s.subscribers) * 100) : 0}%
                  </Typography>
                </Box>
              ))}
            </Box>
          </SectionCard>
        </Grid>

        <Grid item xs={12} md={7}>
          <SectionCard title="Revenue by Package">
            <TableContainer sx={{ boxShadow: 'none', border: 'none' }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Package</TableCell>
                    <TableCell align="right">Subscribers</TableCell>
                    <TableCell align="right">Price / mo</TableCell>
                    <TableCell align="right">Monthly Revenue</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data.planBreakdown.map((p, i) => (
                    <TableRow key={p.name} sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: DONUT_COLORS[(i + 2) % DONUT_COLORS.length] }} />
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{p.name}</Typography>
                        </Box>
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>{p.count}</TableCell>
                      <TableCell align="right" sx={{ color: 'text.secondary' }}>{rm(p.price)}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, color: '#16A34A' }}>{rm(p.revenue)}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow>
                    <TableCell sx={{ fontWeight: 800 }}>Total</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 800 }}>{s.subscribers}</TableCell>
                    <TableCell />
                    <TableCell align="right" sx={{ fontWeight: 800, color: '#16A34A' }}>{rm(s.monthlyRevenue)}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </SectionCard>
        </Grid>

        <Grid item xs={12} md={5}>
          <Grid container spacing={2.5} direction="column">
            <Grid item>
              <SectionCard title="Top Buildings">
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.6 }}>
                  {data.buildingDistribution.map((b, i) => {
                    const maxB = Math.max(...data.buildingDistribution.map((x) => x.count), 1);
                    return (
                      <Box key={b.name}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                          <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>{b.name}</Typography>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>{b.count}</Typography>
                        </Box>
                        <Box sx={{ height: 8, borderRadius: 999, bgcolor: '#F2F4F7', overflow: 'hidden' }}>
                          <Box sx={{ height: '100%', borderRadius: 999, width: `${(b.count / maxB) * 100}%`, bgcolor: DONUT_COLORS[(i + 2) % DONUT_COLORS.length] }} />
                        </Box>
                      </Box>
                    );
                  })}
                </Box>
              </SectionCard>
            </Grid>
            <Grid item className="no-print">
              <SectionCard title="Quick Export">
                <Grid container spacing={1.5}>
                  <Grid item xs={4}>
                    <Button fullWidth variant="outlined" onClick={() => window.print()}
                      sx={{ flexDirection: 'column', py: 1.5, gap: 0.5, fontSize: '0.75rem' }}>
                      <PictureAsPdfIcon sx={{ color: '#EF4444' }} /> PDF Report
                    </Button>
                  </Grid>
                  <Grid item xs={4}>
                    <Button fullWidth variant="outlined" onClick={() => window.open('/api/subscribers/export', '_blank')}
                      sx={{ flexDirection: 'column', py: 1.5, gap: 0.5, fontSize: '0.75rem' }}>
                      <TableViewIcon sx={{ color: '#16A34A' }} /> Excel Sheet
                    </Button>
                  </Grid>
                  <Grid item xs={4}>
                    <Button fullWidth variant="outlined" onClick={() => window.open('/api/reports/export', '_blank')}
                      sx={{ flexDirection: 'column', py: 1.5, gap: 0.5, fontSize: '0.75rem' }}>
                      <DescriptionIcon sx={{ color: '#2563EB' }} /> CSV Data
                    </Button>
                  </Grid>
                  <Grid item xs={12}>
                    <Button fullWidth variant="contained" startIcon={<AssessmentIcon />} onClick={() => window.print()}>
                      Generate Report
                    </Button>
                  </Grid>
                </Grid>
              </SectionCard>
            </Grid>
          </Grid>
        </Grid>
      </Grid>

      <style jsx global>{`
        @media print {
          .no-print, nav, header { display: none !important; }
          body { background: #fff !important; }
        }
      `}</style>
    </Box>
  );
}
