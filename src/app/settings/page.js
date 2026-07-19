'use client';
import { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Alert from '@mui/material/Alert';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import ImageIcon from '@mui/icons-material/Image';
import TabIcon from '@mui/icons-material/Tab';

export default function SettingsPage() {
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(null);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => { setSettings(d); setLoading(false); });
  }, []);

  const handleUpload = async (type) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/png,image/jpeg,image/svg+xml,image/x-icon';
    input.onchange = async () => {
      const file = input.files[0];
      if (!file) return;
      setUploading(type);
      setMsg(null);
      const fd = new FormData();
      fd.append('file', file);
      fd.append('type', type);
      try {
        const res = await fetch('/api/settings/upload', { method: 'POST', body: fd });
        const data = await res.json();
        if (data.path) {
          const key = type === 'portal_logo' ? 'portal_logo' : 'tab_logo';
          await fetch('/api/settings', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ [key]: data.path }),
          });
          setSettings((prev) => ({ ...prev, [key]: data.path }));
          setMsg({ severity: 'success', text: `${type === 'portal_logo' ? 'Portal logo' : 'Tab icon'} updated!` });
        }
      } catch {
        setMsg({ severity: 'error', text: 'Upload failed' });
      }
      setUploading(null);
    };
    input.click();
  };

  return (
    <Box>
      {msg && (
        <Alert severity={msg.severity} onClose={() => setMsg(null)} sx={{ mb: 2 }}>
          {msg.text}
        </Alert>
      )}

      <Card>
        <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>Branding</Typography>

          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
            <Box sx={{ flex: 1 }}>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>Portal Logo</Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
                Displayed in the sidebar header. Recommended: 256x256px PNG.
              </Typography>
              <Box sx={{
                width: 80, height: 80, borderRadius: 2, mb: 2,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                bgcolor: 'action.selected', overflow: 'hidden',
              }}>
                {settings.portal_logo ? (
                  <img src={`/api/download?path=${settings.portal_logo}`} alt="Portal logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <ImageIcon sx={{ color: 'text.secondary', fontSize: 32 }} />
                )}
              </Box>
              <Button variant="outlined" startIcon={<CloudUploadIcon />} onClick={() => handleUpload('portal_logo')} disabled={uploading === 'portal_logo'} size="small">
                {uploading === 'portal_logo' ? 'Uploading...' : 'Upload Logo'}
              </Button>
            </Box>

            <Box sx={{ flex: 1 }}>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>Tab / Favicon Logo</Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
                Displayed in the browser tab. Recommended: 32x32px PNG or ICO.
              </Typography>
              <Box sx={{
                width: 48, height: 48, borderRadius: 1.5, mb: 2,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                bgcolor: 'action.selected', overflow: 'hidden',
              }}>
                {settings.tab_logo ? (
                  <img src={`/api/download?path=${settings.tab_logo}`} alt="Tab logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <TabIcon sx={{ color: 'text.secondary', fontSize: 24 }} />
                )}
              </Box>
              <Button variant="outlined" startIcon={<CloudUploadIcon />} onClick={() => handleUpload('tab_logo')} disabled={uploading === 'tab_logo'} size="small">
                {uploading === 'tab_logo' ? 'Uploading...' : 'Upload Favicon'}
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
