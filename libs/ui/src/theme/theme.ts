import { createTheme, responsiveFontSizes, ThemeOptions } from '@mui/material/styles';
import { deepmerge } from '@mui/utils';

// Common theme settings shared across light and dark modes
const commonSettings: ThemeOptions = {
  typography: {
    fontFamily: [
      'Inter',
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
      '"Apple Color Emoji"',
      '"Segoe UI Emoji"',
      '"Segoe UI Symbol"',
    ].join(','),
    h1: { fontSize: '3rem', fontWeight: 700 },
    h2: { fontSize: '2.5rem', fontWeight: 700 },
    h3: { fontSize: '2rem', fontWeight: 600 },
    h4: { fontSize: '1.75rem', fontWeight: 600 },
    h5: { fontSize: '1.5rem', fontWeight: 500 },
    h6: { fontSize: '1.25rem', fontWeight: 500 },
  },
  shape: {
    borderRadius: 12,
  },
  spacing: 8,
};

// Light theme specific settings
const lightThemeOptions: ThemeOptions = {
  palette: {
    mode: 'light',
    primary: {
      main: '#007AFF', // A vibrant blue
      light: '#66B2FF',
      dark: '#0052CC',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#FF3B30', // A strong red for secondary actions
      light: '#FF8080',
      dark: '#CC2F2F',
      contrastText: '#FFFFFF',
    },
    background: {
      default: '#F4F5F7',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#172B4D',
      secondary: '#5E6C84',
    },
    divider: 'rgba(0, 0, 0, 0.12)',
  },
};

// Dark theme specific settings
const darkThemeOptions: ThemeOptions = {
  palette: {
    mode: 'dark',
    primary: {
      main: '#0A84FF', // A slightly brighter blue for dark mode
      light: '#66B2FF',
      dark: '#0052CC',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#FF453A', // A brighter red for dark mode
      light: '#FF8080',
      dark: '#CC2F2F',
      contrastText: '#FFFFFF',
    },
    background: {
      default: '#000000',
      paper: '#1C1C1E',
    },
    text: {
      primary: '#E0E0E0',
      secondary: '#A0A0A0',
    },
    divider: 'rgba(255, 255, 255, 0.12)',
  },
};

/**
 * Creates a complete theme object by merging common settings,
 * mode-specific settings, and component overrides.
 * @param options The mode-specific theme options (light or dark).
 * @returns A complete MUI Theme object.
 */
const createCustomTheme = (options: ThemeOptions) => {
  const baseTheme = createTheme(deepmerge(commonSettings, options));

  const componentOverrides: ThemeOptions = {
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            scrollbarColor: `${baseTheme.palette.grey[400]} ${baseTheme.palette.background.paper}`,
            '&::-webkit-scrollbar, & *::-webkit-scrollbar': {
              backgroundColor: 'transparent',
              width: 8,
              height: 8,
            },
            '&::-webkit-scrollbar-thumb, & *::-webkit-scrollbar-thumb': {
              borderRadius: 8,
              backgroundColor: baseTheme.palette.grey[600],
              minHeight: 24,
              border: `2px solid ${baseTheme.palette.background.paper}`,
            },
            '&::-webkit-scrollbar-thumb:hover, & *::-webkit-scrollbar-thumb:hover': {
              backgroundColor: baseTheme.palette.grey[500],
            },
          },
        },
      },
      MuiButton: {
        defaultProps: {
          disableElevation: true,
        },
        styleOverrides: {
          root: {
            textTransform: 'none',
            fontWeight: 600,
            padding: '10px 20px',
          },
          containedPrimary: {
            '&:hover': {
              backgroundColor: baseTheme.palette.primary.dark,
            },
          },
        },
      },
      MuiPaper: {
        defaultProps: {
          elevation: 0,
        },
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            border: `1px solid ${baseTheme.palette.divider}`,
          },
        },
      },
      MuiAppBar: {
        defaultProps: {
          elevation: 0,
          color: 'default',
        },
        styleOverrides: {
          root: {
            backgroundColor: baseTheme.palette.background.paper,
            borderBottom: `1px solid ${baseTheme.palette.divider}`,
          },
        },
      },
      MuiTooltip: {
        defaultProps: {
          arrow: true,
        },
        styleOverrides: {
          tooltip: {
            backgroundColor: baseTheme.palette.mode === 'dark' ? baseTheme.palette.grey[700] : baseTheme.palette.grey[900],
          },
          arrow: {
            color: baseTheme.palette.mode === 'dark' ? baseTheme.palette.grey[700] : baseTheme.palette.grey[900],
          },
        },
      },
      MuiLink: {
        defaultProps: {
          underline: 'hover',
        },
      },
      MuiInputBase: {
        styleOverrides: {
          root: {
            borderRadius: `${baseTheme.shape.borderRadius}px !important`,
          },
        },
      },
    },
  };

  return createTheme(deepmerge(baseTheme, componentOverrides));
};

// Create and export responsive themes for both modes
export const lightTheme = responsiveFontSizes(createCustomTheme(lightThemeOptions));
export const darkTheme = responsiveFontSizes(createCustomTheme(darkThemeOptions));

// Default export can be one of the themes, e.g., lightTheme
export default lightTheme;