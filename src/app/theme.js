'use client';
import { createTheme } from '@mui/material/styles';

// Modern light SaaS design: flat, airy, rounded, soft shadows, blue accent
const SHADOW_SM = '0 1px 2px rgba(16,24,40,0.05)';
const SHADOW_MD = '0 1px 3px rgba(16,24,40,0.06), 0 8px 24px rgba(16,24,40,0.05)';
const SHADOW_LG = '0 4px 8px rgba(16,24,40,0.06), 0 16px 40px rgba(16,24,40,0.08)';

const common = {
  typography: {
    fontFamily: '"Inter", "Segoe UI", "Roboto", "Helvetica", "Arial", sans-serif',
    h4: { fontWeight: 700, letterSpacing: '-0.02em' },
    h5: { fontWeight: 700, letterSpacing: '-0.01em', fontSize: '1.4rem' },
    h6: { fontWeight: 600 },
    subtitle2: { fontWeight: 600, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em' },
    body2: { lineHeight: 1.6 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: { borderRadius: 14 },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 10,
          padding: '8px 20px',
          fontWeight: 600,
          transition: 'all 0.15s ease',
        },
        containedPrimary: {
          boxShadow: '0 1px 2px rgba(37,99,235,0.25)',
          '&:hover': { boxShadow: '0 4px 12px rgba(37,99,235,0.3)', transform: 'translateY(-1px)' },
        },
        outlined: ({ theme }) => ({
          borderColor: theme.palette.divider,
          backgroundColor: theme.palette.background.paper,
          '&:hover': { backgroundColor: theme.palette.action.hover, borderColor: theme.palette.divider },
        }),
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: 16,
          border: `1px solid ${theme.palette.divider}`,
          boxShadow: SHADOW_SM,
          backgroundImage: 'none',
        }),
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { backgroundImage: 'none', borderRadius: 16 },
        outlined: ({ theme }) => ({
          border: `1px solid ${theme.palette.divider}`,
          boxShadow: SHADOW_SM,
        }),
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 20, boxShadow: SHADOW_LG },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 999, fontWeight: 600 },
        colorSuccess: { backgroundColor: '#DCFCE7', color: '#15803D' },
        colorWarning: { backgroundColor: '#FEF3C7', color: '#B45309' },
        colorError: { backgroundColor: '#FEE2E2', color: '#B91C1C' },
        colorInfo: { backgroundColor: '#DBEAFE', color: '#1D4ED8' },
        colorPrimary: { backgroundColor: '#DBEAFE', color: '#1D4ED8' },
        colorSecondary: { backgroundColor: '#EDE9FE', color: '#6D28D9' },
        outlined: { backgroundColor: 'transparent' },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: ({ theme }) => ({
          '& .MuiTableCell-head': {
            fontSize: '0.72rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            color: theme.palette.text.secondary,
            backgroundColor: theme.palette.mode === 'light' ? '#F8FAFC' : '#151a2b',
            borderBottom: `1px solid ${theme.palette.divider}`,
          },
        }),
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: ({ theme }) => ({ borderBottom: `1px solid ${theme.palette.divider}` }),
      },
    },
    MuiTextField: {
      defaultProps: { size: 'small' },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: 10,
          backgroundColor: theme.palette.background.paper,
          '& .MuiOutlinedInput-notchedOutline': { borderColor: theme.palette.divider },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: theme.palette.primary.light },
        }),
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: 12,
          padding: '10px 14px',
          transition: 'all 0.15s ease',
          '&:hover': { backgroundColor: theme.palette.action.hover },
          '&.Mui-selected': {
            backgroundColor: theme.palette.mode === 'light' ? '#EFF4FF' : 'rgba(96,165,250,0.12)',
            '& .MuiListItemIcon-root': { color: theme.palette.primary.main },
            '& .MuiListItemText-primary': { color: theme.palette.primary.main, fontWeight: 700 },
            '&:hover': { backgroundColor: theme.palette.mode === 'light' ? '#E3EDFF' : 'rgba(96,165,250,0.18)' },
          },
        }),
      },
    },
    MuiListItemIcon: {
      styleOverrides: { root: { minWidth: 38 } },
    },
    MuiTableContainer: {
      styleOverrides: {
        root: { borderRadius: 16, boxShadow: SHADOW_SM },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: { borderRadius: 10 },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: { borderRadius: 999, height: 6 },
      },
    },
    MuiToolbar: {
      styleOverrides: { root: { minHeight: 64 } },
    },
  },
};

export const lightTheme = createTheme({
  ...common,
  palette: {
    mode: 'light',
    primary: { main: '#2563EB', light: '#60A5FA', dark: '#1D4ED8' },
    secondary: { main: '#7C3AED', light: '#A78BFA', dark: '#6D28D9' },
    success: { main: '#16A34A', light: '#4ADE80' },
    warning: { main: '#F59E0B', light: '#FCD34D' },
    error: { main: '#EF4444', light: '#FCA5A5' },
    info: { main: '#0EA5E9', light: '#7DD3FC' },
    background: { default: '#F6F8FC', paper: '#FFFFFF' },
    text: { primary: '#101828', secondary: '#667085' },
    divider: '#EAECF0',
    action: { hover: 'rgba(37,99,235,0.04)', selected: 'rgba(37,99,235,0.08)' },
  },
});

export const darkTheme = createTheme({
  ...common,
  palette: {
    mode: 'dark',
    primary: { main: '#60A5FA', light: '#93C5FD', dark: '#3B82F6' },
    secondary: { main: '#A78BFA', light: '#C4B5FD', dark: '#8B5CF6' },
    success: { main: '#4ADE80', light: '#86EFAC' },
    warning: { main: '#FCD34D', light: '#FDE68A' },
    error: { main: '#F87171', light: '#FCA5A5' },
    info: { main: '#7DD3FC', light: '#BAE6FD' },
    background: { default: '#0F1522', paper: '#171E2E' },
    text: { primary: '#F1F5F9', secondary: '#94A3B8' },
    divider: 'rgba(255,255,255,0.08)',
    action: { hover: 'rgba(96,165,250,0.06)', selected: 'rgba(96,165,250,0.12)' },
  },
});
