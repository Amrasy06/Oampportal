'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';

const DEFAULT_COLORS = {
  primary: '#0F1E3B',
  secondary: '#516087',
  accent: '#00b4d8',
  glow: 'rgba(0, 180, 216, 0.3)',
};

function ParticleNetwork({ accentColor = '#00b4d8' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let particles = [];
    const mouse = { x: null, y: null, radius: 120 };

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    class Particle {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 0.5;
        this.speedX = (Math.random() - 0.5) * 0.5;
        this.speedY = (Math.random() - 0.5) * 0.5;
        this.opacity = Math.random() * 0.5 + 0.2;
      }
      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        if (this.x > canvas.width) this.x = 0;
        else if (this.x < 0) this.x = canvas.width;
        if (this.y > canvas.height) this.y = 0;
        else if (this.y < 0) this.y = canvas.height;
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
        ctx.fill();
      }
    }

    function init() {
      particles = [];
      const count = Math.min(Math.floor((canvas.width * canvas.height) / 12000), 150);
      for (let i = 0; i < count; i++) {
        particles.push(new Particle());
      }
    }

    function connect() {
      for (let a = 0; a < particles.length; a++) {
        for (let b = a + 1; b < particles.length; b++) {
          const dx = particles[a].x - particles[b].x;
          const dy = particles[a].y - particles[b].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const maxDist = 150;

          if (dist < maxDist) {
            const opacity = (1 - dist / maxDist) * 0.5;
            ctx.strokeStyle = `rgba(255, 255, 255, ${opacity})`;
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(particles[a].x, particles[a].y);
            ctx.lineTo(particles[b].x, particles[b].y);
            ctx.stroke();
          }
        }
      }
    }

    function connectMouse() {
      if (mouse.x === null) return;
      for (const p of particles) {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < mouse.radius) {
          const opacity = (1 - dist / mouse.radius) * 0.8;
          ctx.strokeStyle = accentColor.replace('0.', String(opacity * 0.1));
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        p.update();
        p.draw();
      }
      connect();
      connectMouse();
      animId = requestAnimationFrame(animate);
    }

    function onMouse(e) {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    }

    function onMouseLeave() {
      mouse.x = null;
      mouse.y = null;
    }

    resize();
    init();
    animate();

    window.addEventListener('resize', resize);
    canvas.addEventListener('mousemove', onMouse);
    canvas.addEventListener('mouseleave', onMouseLeave);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousemove', onMouse);
      canvas.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [accentColor]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
      }}
    />
  );
}

function LightTrail({ active, accentColor }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!active) { setProgress(0); return; }
    let start;
    const duration = 1500;
    function step(timestamp) {
      if (!start) start = timestamp;
      const elapsed = timestamp - start;
      const p = Math.min(elapsed / duration, 1);
      setProgress(p);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }, [active]);

  if (!active) return null;

  return (
    <Box
      sx={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: `${progress * 100}%`,
          width: 4,
          height: 4,
          borderRadius: '50%',
          bgcolor: accentColor,
          boxShadow: `0 0 20px ${accentColor}, 0 0 40px ${accentColor}`,
          transform: 'translate(-50%, -50%)',
          opacity: progress < 1 ? 1 : 0,
          transition: 'opacity 0.3s',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: 0,
          width: `${progress * 100}%`,
          height: 2,
          background: `linear-gradient(90deg, transparent, ${accentColor})`,
          transform: 'translateY(-50%)',
          opacity: 0.4,
        }}
      />
    </Box>
  );
}

function getBrandingFromEmail(email, providers) {
  if (!email || !providers.length) return null;
  const domain = email.split('@')[1]?.toLowerCase();
  if (!domain) return null;
  for (const p of providers) {
    if (domain.includes(p.slug) || p.emailDomains?.some(d => domain.includes(d))) {
      return p;
    }
    for (const r of p.rsps || []) {
      if (domain.includes(r.slug)) return { ...r, providerName: p.name };
    }
  }
  return null;
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [colors, setColors] = useState(DEFAULT_COLORS);
  const [brandName, setBrandName] = useState('NAIS');
  const [brandLogo, setBrandLogo] = useState(null);
  const [showTrail, setShowTrail] = useState(false);
  const [checking, setChecking] = useState(true);
  const [knownProviders, setKnownProviders] = useState([]);

  useEffect(() => {
    fetch('/api/auth/me')
      .then(r => r.json())
      .then(data => {
        if (data.user) router.replace('/');
        else setChecking(false);
      })
      .catch(() => setChecking(false));
  }, [router]);

  useEffect(() => {
    async function loadProviders() {
      try {
        const r = await fetch('/api/tenants/branding');
        if (r.ok) {
          const data = await r.json();
          setKnownProviders(data.providers || []);
        }
      } catch {}
    }
    loadProviders();
  }, []);

  const handleEmailBlur = useCallback(() => {
    const match = getBrandingFromEmail(email, knownProviders);
    if (match) {
      setColors({
        primary: match.primaryColor || DEFAULT_COLORS.primary,
        secondary: match.secondaryColor || DEFAULT_COLORS.secondary,
        accent: match.secondaryColor || '#00b4d8',
        glow: `${match.secondaryColor}33` || DEFAULT_COLORS.glow,
      });
      setBrandName(match.providerName || match.name || 'NAIS');
      setBrandLogo(match.logoUrl || null);
    } else {
      setColors(DEFAULT_COLORS);
      setBrandName('NAIS');
      setBrandLogo(null);
    }
  }, [email, knownProviders]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const r = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await r.json();

      if (!r.ok) {
        setError(data.error || 'Login failed');
        setLoading(false);
        return;
      }

      setShowTrail(true);
      setTimeout(() => {
        router.push('/');
      }, 1600);
    } catch {
      setError('Connection error');
      setLoading(false);
    }
  }

  if (checking) {
    return (
      <Box sx={{ width: '100vw', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#0a0e1a' }}>
        <CircularProgress sx={{ color: '#00b4d8' }} />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
        bgcolor: '#0a0e1a',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <ParticleNetwork accentColor={colors.accent} />

      <Box
        sx={{
          position: 'absolute',
          top: 24,
          left: 32,
          zIndex: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
        }}
      >
        {brandLogo ? (
          <Box
            component="img"
            src={brandLogo}
            alt={brandName}
            sx={{ height: 32, filter: 'brightness(0) invert(1)' }}
          />
        ) : (
          <FiberManualRecordIcon sx={{ color: colors.accent, fontSize: 28 }} />
        )}
        <Typography sx={{ color: '#fff', fontWeight: 700, fontSize: 18, letterSpacing: 1 }}>
          {brandName}
        </Typography>
      </Box>

      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          width: 420,
          maxWidth: '90vw',
          p: 4,
          borderRadius: 3,
          background: 'rgba(10, 14, 30, 0.6)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: `0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)`,
          overflow: 'hidden',
        }}
      >
        <LightTrail active={showTrail} accentColor={colors.accent} />

        <Box sx={{ position: 'relative', zIndex: 1 }}>
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            {brandLogo ? (
              <Box
                component="img"
                src={brandLogo}
                alt={brandName}
                sx={{ height: 48, mb: 2, filter: 'brightness(0) invert(1)' }}
              />
            ) : (
              <FiberManualRecordIcon sx={{ color: colors.accent, fontSize: 40, mb: 1 }} />
            )}
            <Typography variant="h5" sx={{ color: '#fff', fontWeight: 700, mb: 0.5 }}>
              Sign In
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.5)' }}>
              {brandName} Portal
            </Typography>
          </Box>

          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              onBlur={handleEmailBlur}
              sx={{
                mb: 2.5,
                '& .MuiOutlinedInput-root': {
                  bgcolor: 'rgba(255,255,255,0.04)',
                  borderRadius: 2,
                  '& fieldset': { borderColor: 'rgba(255,255,255,0.1)' },
                  '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.2)' },
                  '&.Mui-focused fieldset': {
                    borderColor: colors.accent,
                    boxShadow: `0 0 8px ${colors.glow}`,
                  },
                },
                '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.5)' },
                '& .MuiInputLabel-root.Mui-focused': { color: colors.accent },
                '& .MuiOutlinedInput-input': { color: '#fff' },
              }}
            />
            <TextField
              fullWidth
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              sx={{
                mb: 3,
                '& .MuiOutlinedInput-root': {
                  bgcolor: 'rgba(255,255,255,0.04)',
                  borderRadius: 2,
                  '& fieldset': { borderColor: 'rgba(255,255,255,0.1)' },
                  '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.2)' },
                  '&.Mui-focused fieldset': {
                    borderColor: colors.accent,
                    boxShadow: `0 0 8px ${colors.glow}`,
                  },
                },
                '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.5)' },
                '& .MuiInputLabel-root.Mui-focused': { color: colors.accent },
                '& .MuiOutlinedInput-input': { color: '#fff' },
              }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                      sx={{ color: 'rgba(255,255,255,0.4)' }}
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            {error && (
              <Alert severity="error" sx={{ mb: 2, borderRadius: 2, bgcolor: 'rgba(211,47,47,0.1)', color: '#f44336', border: '1px solid rgba(211,47,47,0.2)' }}>
                {error}
              </Alert>
            )}

            <Button
              type="submit"
              fullWidth
              disabled={loading}
              sx={{
                py: 1.5,
                borderRadius: 2,
                bgcolor: colors.accent,
                color: '#fff',
                fontWeight: 700,
                fontSize: 15,
                textTransform: 'none',
                '&:hover': {
                  bgcolor: colors.secondary,
                  boxShadow: `0 0 20px ${colors.glow}`,
                },
                transition: 'all 0.3s',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {loading ? <CircularProgress size={22} sx={{ color: '#fff' }} /> : 'Sign In'}
            </Button>
          </Box>

          <Typography
            variant="caption"
            sx={{
              display: 'block',
              textAlign: 'center',
              mt: 3,
              color: 'rgba(255,255,255,0.25)',
              fontSize: 11,
            }}
          >
            &copy; {new Date().getFullYear()} {brandName}. All rights reserved.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
