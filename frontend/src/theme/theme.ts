import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#4361EE',
      light: '#6B83F2',
      dark: '#2E43A6',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#7209B7',
      light: '#9B59D0',
      dark: '#4E0680',
    },
    success: {
      main: '#2DC653',
      light: '#E8F8ED',
      dark: '#1B8A3A',
    },
    warning: {
      main: '#F77F00',
      light: '#FFF3E0',
      dark: '#C56200',
    },
    error: {
      main: '#EF233C',
      light: '#FDE8EB',
      dark: '#C4162E',
    },
    info: {
      main: '#4361EE',
      light: '#E8ECFD',
      dark: '#2E43A6',
    },
    background: {
      default: '#F5F6FA',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#1A1D2E',
      secondary: '#6B7280',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 700,
      fontSize: '1.75rem',
    },
    h5: {
      fontWeight: 600,
      fontSize: '1.25rem',
    },
    h6: {
      fontWeight: 600,
      fontSize: '1.1rem',
    },
    subtitle1: {
      fontWeight: 500,
      color: '#6B7280',
    },
    body2: {
      color: '#6B7280',
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 8,
          padding: '8px 20px',
        },
        containedPrimary: {
          boxShadow: '0 2px 8px rgba(67, 97, 238, 0.3)',
          '&:hover': {
            boxShadow: '0 4px 12px rgba(67, 97, 238, 0.4)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.08)',
          border: '1px solid #E5E7EB',
          borderRadius: 12,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.08)',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          fontSize: '0.75rem',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontWeight: 600,
          color: '#6B7280',
          backgroundColor: '#F9FAFB',
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          border: 'none',
          boxShadow: '2px 0 8px rgba(0, 0, 0, 0.06)',
        },
      },
    },
  },
});

export default theme;
