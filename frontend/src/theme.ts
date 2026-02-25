import { createTheme } from '@mui/material/styles';

// Define a custom theme based on Material UI defaults
const theme = createTheme({
  palette: {
    primary: {
      main: '#0056b3', // Deep Professional Blue
    },
    secondary: {
      main: '#6c757d', // Modern Grey
    },
    background: {
      default: '#f4f7fa', // Very light, clean background
    },
  },
  typography: {
    fontFamily: '"Poppins", sans-serif', // Set Poppins as primary font
  },
  components: {
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: '#ffffff',
          color: '#333333',
          boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: '6px',
          fontWeight: 600,
          transition: 'background-color 0.3s ease, transform 0.1s ease',
        },
        containedPrimary: {
            '&:hover': {
                backgroundColor: '#004494',
            }
        }
      },
    },
    MuiAccordionSummary: {
      styleOverrides: {
        root: {
          backgroundColor: '#e9ecef',
          borderBottom: '1px solid #dee2e6',
          padding: '10px 24px',
        },
        content: {
            fontWeight: 600,
            fontSize: '1.05rem',
        }
      },
    },
    MuiAccordionDetails: {
        styleOverrides: {
            root: {
                padding: '16px 24px 16px 24px', // Tighter padding
            }
        }
    },
    MuiPaper: {
        styleOverrides: {
            root: {
                borderRadius: '10px',
                boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
            }
        }
    },
    MuiFormControlLabel: {
        styleOverrides: {
            label: {
                fontWeight: 400,
            }
        }
    },
    // Fix for Red Asterisk Color (MUI handles this via classes, but we ensure it's red)
    MuiFormLabel: {
        styleOverrides: {
            asterisk: {
                color: '#dc3545', // Red color for mandatory fields
            }
        }
    }
  },
});

export default theme;