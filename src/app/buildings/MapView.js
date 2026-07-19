'use client';
import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import 'leaflet/dist/leaflet.css';

const defaultCenter = [3.139, 101.6869];
const defaultZoom = 12;

function FixMarkers() {
  useEffect(() => {
    const L = require('leaflet');
    delete L.Icon.Default.prototype._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
      iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
    });
  }, []);
  return null;
}

function FitBounds({ buildings }) {
  const map = useMap();
  useEffect(() => {
    const L = require('leaflet');
    const coords = buildings.filter((b) => b.Latitude && b.Longitude);
    if (coords.length === 0) {
      map.setView(defaultCenter, defaultZoom);
      return;
    }
    if (coords.length === 1) {
      map.setView([coords[0].Latitude, coords[0].Longitude], 15);
      return;
    }
    const bounds = L.latLngBounds(coords.map((b) => [b.Latitude, b.Longitude]));
    map.fitBounds(bounds, { padding: [50, 50] });
  }, [buildings, map]);
  return null;
}

export default function MapView({ buildings, onSelect, selectedId }) {
  const located = buildings.filter((b) => b.Latitude && b.Longitude);
  const [selected, setSelected] = useState(null);

  const handlePopupClick = (b) => {
    setSelected(b);
    if (onSelect) onSelect(b);
  };

  return (
    <Box sx={{ position: 'relative', borderRadius: 3, overflow: 'hidden', boxShadow: '0 0 0 1px rgba(163,177,198,0.2)' }}>
      <MapContainer center={defaultCenter} zoom={defaultZoom} style={{ height: 480, width: '100%', borderRadius: 16 }} scrollWheelZoom={true}>
        <FixMarkers />
        <FitBounds buildings={buildings} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {located.map((b) => (
          <Marker key={b.BuildingID} position={[b.Latitude, b.Longitude]}>
            <Popup>
              <Box sx={{ minWidth: 180 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{b.BuildingName}</Typography>
                {b.Address && <Typography variant="caption" display="block" sx={{ mt: 0.3, opacity: 0.7 }}>{b.Address}</Typography>}
                <Box sx={{ mt: 1, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                  <Chip label={`${b._count?.registrations || 0} subs`} size="small" sx={{ height: 20, fontSize: 10 }} />
                  {b.Latitude && <Chip label={`${b.Latitude.toFixed(4)}, ${b.Longitude.toFixed(4)}`} size="small" sx={{ height: 20, fontSize: 10 }} />}
                </Box>
              </Box>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {selected && (
        <Box sx={{
          position: 'absolute', bottom: 16, left: 16, right: 16,
          bgcolor: 'background.paper', borderRadius: 2, p: 2,
          boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
          zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          gap: 1,
        }}>
          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{selected.BuildingName}</Typography>
            <Typography variant="caption" color="text.secondary">{selected.Address || 'No address'}</Typography>
          </Box>
          <Button size="small" onClick={() => setSelected(null)}>Close</Button>
        </Box>
      )}
    </Box>
  );
}
