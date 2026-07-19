'use client';
import { useState, useEffect, useRef, useMemo } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import CircularProgress from '@mui/material/CircularProgress';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import { NETWORK } from './networkData';

const GREEN = '#16a34a';
const ORANGE = '#f59e0b';
const BLUE = '#2563EB';

// Deterministic spread of subscriber pins around their building
// (golden-angle spiral so 400 pins don't overlap into one dot)
function jitter(lat, lng, index) {
  const angle = index * 137.508 * (Math.PI / 180);
  const radiusM = 15 + (index % 40) * 6 + Math.floor(index / 40) * 8;
  const dLat = (radiusM * Math.cos(angle)) / 111320;
  const dLng = (radiusM * Math.sin(angle)) / (111320 * Math.cos((lat * Math.PI) / 180));
  return [lat + dLat, lng + dLng];
}

export default function MapPage() {
  const [data, setData] = useState(null);
  const [filter, setFilter] = useState('all'); // all | completed | pending
  const [leafletReady, setLeafletReady] = useState(false);
  const mapRef = useRef(null);
  const mapObj = useRef(null);
  const layerRef = useRef(null);

  // Load data
  useEffect(() => {
    fetch('/api/map')
      .then((r) => {
        if (r.status === 401) { window.location.href = '/login'; return null; }
        return r.json();
      })
      .then((d) => { if (d && !d.error) setData(d); })
      .catch(() => {});
  }, []);

  // Load Leaflet from CDN (once)
  useEffect(() => {
    if (window.L) { setLeafletReady(true); return; }
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';
    document.head.appendChild(css);
    const js = document.createElement('script');
    js.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
    js.onload = () => setLeafletReady(true);
    document.head.appendChild(js);
  }, []);

  // Init map
  useEffect(() => {
    if (!leafletReady || !data || !mapRef.current || mapObj.current) return;
    const L = window.L;
    const center = data.buildings.length
      ? [data.buildings[0].lat, data.buildings[0].lng]
      : [2.869, 101.668];
    const map = L.map(mapRef.current).setView(center, 16);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);
    mapObj.current = map;

    // Fiber cable routes (real paths from company KMZ)
    const cableColors = {
      'MyNeutrans Backbone': '#dc2626',
      'Aurora Cable': '#7c3aed',
      'RSKU Idaman Cable': '#0891b2',
    };
    const allPts = [];
    Object.entries(NETWORK.cables).forEach(([cname, pts]) => {
      allPts.push(...pts);
      L.polyline(pts, { color: cableColors[cname] || BLUE, weight: 3, opacity: 0.8, dashArray: cname.includes('Backbone') ? '8 6' : null })
        .addTo(map)
        .bindPopup(`<b>${cname}</b><br/>Fiber route · ${pts.length} points`);
    });

    // Infrastructure sites (data centre, central office, FDCs)
    const siteStyle = {
      dc: { emoji: '🖥️', bg: '#dc2626', label: 'Data Centre' },
      co: { emoji: '⚡', bg: '#0f172a', label: 'Central Office' },
      fdc: { emoji: '📦', bg: '#475569', label: 'Fiber Distribution' },
    };
    NETWORK.sites.forEach((s) => {
      const st = siteStyle[s.type];
      const icon = L.divIcon({
        className: '',
        html: `<div style="background:${st.bg};color:#fff;border-radius:8px;padding:3px 8px;font-weight:700;font-size:11px;white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,.35);border:2px solid #fff;">${st.emoji} ${s.name}</div>`,
        iconAnchor: [50, 12],
      });
      L.marker([s.lat, s.lng], { icon, zIndexOffset: 900 })
        .addTo(map)
        .bindPopup(`<b>${s.name}</b><br/>${st.label}`);
    });

    // Fit map to the whole network
    if (allPts.length) map.fitBounds(L.latLngBounds(allPts).pad(0.1));

    // Building markers
    data.buildings.forEach((b) => {
      const icon = L.divIcon({
        className: '',
        html: `<div style="background:${BLUE};color:#fff;border-radius:10px;padding:4px 10px;font-weight:700;font-size:12px;white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,.3);border:2px solid #fff;">🏢 ${b.name} (${b.total})</div>`,
        iconAnchor: [60, 15],
      });
      L.marker([b.lat, b.lng], { icon, zIndexOffset: 1000 })
        .addTo(map)
        .bindPopup(`<b>${b.name}</b><br/>${b.address}<br/>Subscribers: ${b.total}`);
    });
  }, [leafletReady, data]);

  // Draw subscriber pins (re-draw when filter changes)
  useEffect(() => {
    if (!mapObj.current || !data) return;
    const L = window.L;
    if (layerRef.current) layerRef.current.remove();
    const group = L.layerGroup();

    const perBuildingIndex = {};
    data.subscribers.forEach((s) => {
      const b = data.buildings.find((x) => x.id === s.buildingId);
      if (!b) return;
      const idx = (perBuildingIndex[s.buildingId] = (perBuildingIndex[s.buildingId] || 0) + 1);
      const done = s.status === 'Completed';
      if (filter === 'completed' && !done) return;
      if (filter === 'pending' && done) return;
      const [lat, lng] = jitter(b.lat, b.lng, idx);
      L.circleMarker([lat, lng], {
        radius: 6,
        color: '#fff',
        weight: 1.5,
        fillColor: done ? GREEN : ORANGE,
        fillOpacity: 0.9,
      })
        .bindPopup(
          `<b>${s.name}</b><br/>` +
          `Order: ${s.orderId}<br/>` +
          `${s.building}${s.unit ? ' · Unit ' + s.unit : ''}${s.block ? ' · Block ' + s.block : ''}<br/>` +
          `Package: ${s.plan}<br/>` +
          `Status: <b style="color:${done ? GREEN : ORANGE}">${s.status}</b>` +
          (s.date ? `<br/>Date: ${s.date}` : '')
        )
        .addTo(group);
    });
    group.addTo(mapObj.current);
    layerRef.current = group;
  }, [data, filter, leafletReady]);

  const stats = useMemo(() => {
    if (!data) return { total: 0, completed: 0, pending: 0 };
    const completed = data.subscribers.filter((s) => s.status === 'Completed').length;
    return { total: data.subscribers.length, completed, pending: data.subscribers.length - completed };
  }, [data]);

  if (!data) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>Network Map</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Subscriber locations across your Open Access network
      </Typography>

      <Stack direction="row" spacing={1} sx={{ mb: 2, flexWrap: 'wrap' }}>
        <Chip
          label={`All (${stats.total})`}
          color={filter === 'all' ? 'primary' : 'default'}
          onClick={() => setFilter('all')}
        />
        <Chip
          icon={<FiberManualRecordIcon sx={{ color: `${GREEN} !important`, fontSize: 14 }} />}
          label={`Completed (${stats.completed})`}
          onClick={() => setFilter('completed')}
          variant={filter === 'completed' ? 'filled' : 'outlined'}
          sx={filter === 'completed' ? { bgcolor: '#dcfce7', color: '#166534', fontWeight: 600 } : {}}
        />
        <Chip
          icon={<FiberManualRecordIcon sx={{ color: `${ORANGE} !important`, fontSize: 14 }} />}
          label={`Pending (${stats.pending})`}
          onClick={() => setFilter('pending')}
          variant={filter === 'pending' ? 'filled' : 'outlined'}
          sx={filter === 'pending' ? { bgcolor: '#fef3c7', color: '#92400e', fontWeight: 600 } : {}}
        />
      </Stack>

      <Paper sx={{ overflow: 'hidden', borderRadius: 3 }}>
        <Box ref={mapRef} sx={{ height: { xs: 420, md: 620 }, width: '100%' }} />
      </Paper>

      <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
        Pins are grouped around each building — click any pin for subscriber details.
        Building positions can be adjusted in the database (Latitude/Longitude).
      </Typography>
    </Box>
  );
}
