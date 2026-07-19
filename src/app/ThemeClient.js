'use client';
import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import GlobalStyles from '@mui/material/GlobalStyles';
import MenuIcon from '@mui/icons-material/Menu';
import DashboardIcon from '@mui/icons-material/Dashboard';
import BusinessIcon from '@mui/icons-material/Business';
import PeopleIcon from '@mui/icons-material/People';
import ListAltIcon from '@mui/icons-material/ListAlt';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import SettingsIcon from '@mui/icons-material/Settings';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import AssessmentIcon from '@mui/icons-material/Assessment';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import LogoutIcon from '@mui/icons-material/Logout';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import MapIcon from '@mui/icons-material/Map';
import CircularProgress from '@mui/material/CircularProgress';
import { ThemeModeProvider, useThemeMode } from './ThemeContext';

const drawerWidth = 260;

function getNavItems(role) {
  const items = [
    { label: 'Dashboard', icon: <DashboardIcon />, path: '/' },
  ];
  if (role !== 'installer') {
    items.push(
      { label: 'Buildings', icon: <BusinessIcon />, path: '/buildings' },
      { label: 'Subscribers', icon: <PeopleIcon />, path: '/dashboard/subscribers' },
      { label: 'Services / Plans', icon: <ListAltIcon />, path: '/services' },
    );
  }
  items.push({ label: 'Installation', icon: <CalendarMonthIcon />, path: '/installation' });
  if (role !== 'installer') {
    items.push({ label: 'Network Map', icon: <MapIcon />, path: '/map' });
  }
  if (role === 'nais') {
    items.push({ label: 'Reports', icon: <AssessmentIcon />, path: '/reports' });
  }
  if (role === 'nais' || role === 'infra_admin' || role === 'rsp_admin') {
    items.push({ label: 'Users', icon: <AdminPanelSettingsIcon />, path: '/users' });
  }
  if (role !== 'installer') {
    items.push({ label: 'Settings', icon: <SettingsIcon />, path: '/settings' });
  }
  return items;
}

function Sidebar({ mobileOpen, setMobileOpen, collapsed, setCollapsed, user, branding, onLogout }) {
  const pathname = usePathname();
  const router = useRouter();
  const { mode, toggleMode } = useThemeMode();
  const [portalLogo, setPortalLogo] = useState(null);
  const [tabLogo, setTabLogo] = useState(null);
  const c = collapsed;

  useEffect(() => {
    fetch('/api/settings').then((r) => r.json()).then((d) => {
      if (d.portal_logo) setPortalLogo(d.portal_logo);
      if (d.tab_logo) setTabLogo(d.tab_logo);
    }).catch(() => {});
  }, []);

  const providerColor = branding?.primaryColor || '#0F1E3B';
  const navItems = getNavItems(user?.role);

  return (
    <Box sx={{
      height: '100%', display: 'flex', flexDirection: 'column',
      bgcolor: 'background.paper', overflow: 'hidden',
    }}>
      <Box sx={{
        p: c ? 1.2 : 2, pb: 1,
        display: 'flex', alignItems: 'center',
        justifyContent: c ? 'center' : 'flex-start',
        gap: 1.5,
      }}>
        <Box sx={{
          width: c ? 28 : 36, height: c ? 28 : 36,
          bgcolor: providerColor,
          borderRadius: 1.5,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          <FiberManualRecordIcon sx={{ color: '#fff', fontSize: c ? 14 : 18 }} />
        </Box>
        {!c && (
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2, fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {branding?.rspName || branding?.providerName || 'OAMP'}
            </Typography>
            <Typography variant="caption" sx={{ fontWeight: 500, opacity: 0.6, fontSize: '0.65rem' }}>
              {user?.role === 'nais' ? 'Superadmin' : user?.role === 'infra_admin' ? 'Infra Provider' : user?.role === 'rsp_admin' ? 'RSP Admin' : 'Technician'}
            </Typography>
          </Box>
        )}
      </Box>

      <List sx={{ px: c ? 0.5 : 1.5, flex: 1, pt: c ? 0 : 1 }}>
        {navItems.map((item) => {
          const selected = pathname === item.path;
          return (
            <ListItem key={item.path} disablePadding sx={{ mb: 0.4 }}>
              <ListItemButton
                selected={selected}
                onClick={() => { router.push(item.path); setMobileOpen(false); }}
                sx={{
                  py: 1.2, px: c ? 1 : 1.5,
                  justifyContent: c ? 'center' : 'flex-start',
                  borderRadius: 1.5,
                }}
                title={c ? item.label : undefined}
              >
                <ListItemIcon sx={{
                  color: selected ? providerColor : 'text.secondary',
                  minWidth: c ? 0 : 36,
                }}>
                  {item.icon}
                </ListItemIcon>
                {!c && (
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{
                      fontSize: '0.85rem',
                      fontWeight: selected ? 700 : 500,
                      color: selected ? providerColor : 'text.secondary',
                      noWrap: true,
                    }}
                  />
                )}
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      <Box sx={{
        p: c ? 0.5 : 1.5, borderTop: '1px solid', borderColor: 'divider',
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: c ? 'center' : 'space-between', gap: c ? 0 : 0.5, mb: 0.5 }}>
          <IconButton onClick={toggleMode} size="small" sx={{
            color: 'text.secondary',
            border: '1px solid', borderColor: 'divider',
            borderRadius: 1.5,
            p: c ? 0.5 : 1,
          }}>
            {mode === 'dark' ? <LightModeIcon fontSize="small" /> : <DarkModeIcon fontSize="small" />}
          </IconButton>
          {!c && <Box sx={{ flex: 1 }} />}
          <IconButton onClick={onLogout} size="small" sx={{
            color: 'text.secondary',
            border: '1px solid', borderColor: 'divider',
            borderRadius: 1.5,
            p: c ? 0.5 : 1,
          }} title="Logout">
            <LogoutIcon fontSize="small" />
          </IconButton>
          {!c && (
            <IconButton
              size="small" onClick={() => setCollapsed(true)}
              sx={{ color: 'text.secondary', display: { xs: 'none', md: 'flex' }, borderRadius: 1.5, p: 1 }}
            >
              <ChevronLeftIcon />
            </IconButton>
          )}
        </Box>
        {!c && user && (
          <Typography variant="caption" sx={{ display: 'block', textAlign: 'center', opacity: 0.5, mt: 0.5, fontSize: '0.7rem' }}>
            {user.email}
          </Typography>
        )}
      </Box>
      {c && (
        <Box sx={{ display: { xs: 'none', md: 'flex' }, justifyContent: 'center', pb: 0.5 }}>
          <IconButton
            size="small" onClick={() => setCollapsed(false)}
            sx={{ color: 'text.secondary', borderRadius: 1.5, p: 0.5 }}
          >
            <ChevronLeftIcon sx={{ transform: 'rotate(180deg)' }} />
          </IconButton>
        </Box>
      )}
    </Box>
  );
}

function AppLayout({ children, user, branding, onLogout }) {
  const pathname = usePathname();
  const { mode } = useThemeMode();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const navItems = getNavItems(user?.role);
  const pageTitle = navItems.find((item) => item.path === pathname)?.label || 'OAMP Portal';
  const effectiveWidth = collapsed ? 72 : drawerWidth;

  return (
    <Box sx={{
      display: 'flex', minHeight: '100vh',
      bgcolor: 'background.default',
    }}>
      <GlobalStyles styles={{
        '@keyframes fadeSlide': {
          from: { opacity: 0, transform: 'translateY(8px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
      }} />

      <Box component="nav" sx={{
        width: { md: effectiveWidth },
        flexShrink: { md: 0 },
        transition: 'width 0.3s ease',
      }}>
        <Drawer variant="temporary" open={mobileOpen} onClose={() => setMobileOpen(false)} ModalProps={{ keepMounted: true }}
          sx={{ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth } }}>
          <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} collapsed={false} setCollapsed={() => {}} user={user} branding={branding} onLogout={onLogout} />
        </Drawer>
        <Drawer variant="permanent"
          sx={{ display: { xs: 'none', md: 'block' }, '& .MuiDrawer-paper': { boxSizing: 'border-box', width: effectiveWidth, transition: 'width 0.3s ease' } }}
          open>
          <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} collapsed={collapsed} setCollapsed={setCollapsed} user={user} branding={branding} onLogout={onLogout} />
        </Drawer>
      </Box>

      <Box component="main" sx={{
        flexGrow: 1, minWidth: 0,
        display: 'flex', flexDirection: 'column',
      }}>
        <Box sx={{
          px: { xs: 2, sm: 3, md: 4 },
          py: { xs: 2, sm: 2.5 },
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          borderBottom: '1px solid', borderColor: 'divider',
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <IconButton onClick={() => setMobileOpen(true)} sx={{ display: { md: 'none' }, color: 'text.secondary' }}>
              <MenuIcon />
            </IconButton>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>{pageTitle}</Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' } }}>
                {branding?.rspName || branding?.providerName || 'OAMP'} Management Portal
              </Typography>
            </Box>
          </Box>
        </Box>

        <Box sx={{
          flex: 1, p: { xs: 2, sm: 3, md: 4 },
          animation: 'fadeSlide 0.3s ease',
          maxWidth: 1400, mx: 'auto', width: '100%',
        }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}

export default function ThemeClient({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [branding, setBranding] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me')
      .then(r => r.json())
      .then(data => {
        if (data.user) {
          setUser(data.user);
          setBranding(data.branding);
          // Redirect installers away from dashboard to installation
          if (data.user.role === 'installer' && pathname === '/') {
            router.replace('/installation');
          }
        } else if (pathname !== '/login') {
          router.replace('/login');
        }
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
        if (pathname !== '/login') router.replace('/login');
      });
  }, [pathname, router]);

  async function handleLogout() {
    await fetch('/api/auth/login', { method: 'DELETE' });
    setUser(null);
    router.push('/login');
  }

  if (pathname === '/login') {
    return <ThemeModeProvider>{children}</ThemeModeProvider>;
  }

  if (loading) {
    return (
      <Box sx={{ width: '100vw', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#0a0e1a' }}>
        <CircularProgress sx={{ color: '#00b4d8' }} />
      </Box>
    );
  }

  if (!user) {
    return <ThemeModeProvider>{children}</ThemeModeProvider>;
  }

  return (
    <ThemeModeProvider>
      <AppLayout user={user} branding={branding} onLogout={handleLogout}>{children}</AppLayout>
    </ThemeModeProvider>
  );
}
