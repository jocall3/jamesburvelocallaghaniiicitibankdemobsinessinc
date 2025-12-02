```typescript
import { CognitiveLoad } from '../context/AIContextProvider';

// region: Type Definitions
export type ThemeMode = 'dark' | 'light';

export interface AdaptiveUXConfig {
  cognitiveLoad: CognitiveLoad;
  // Future adaptive properties can be added here
  // e.g., accessibilityMode: boolean;
  // e.g., personalizationLevel: 'low' | 'high';
}

interface Palette {
  [key: number]: string;
}

interface ColorPalette {
  primary: Palette;
  secondary: Palette;
  cyan: Palette;
  green: Palette;
  yellow: Palette;
  red: Palette;
  neutral: Palette;
}

export interface Colors {
  // Main theme colors
  primary: string;
  secondary: string;
  accent: string;
  
  // Backgrounds
  background: string; // App background
  surface: string;    // Card, Modal backgrounds
  surfaceSecondary: string; // Slightly different surface, e.g., hovered elements

  // Text
  textPrimary: string;
  textSecondary: string;
  textDisabled: string;
  textOnPrimary: string;

  // Borders
  border: string;
  borderHover: string;
  
  // State colors
  success: string;
  warning: string;
  error: string;
  info: string;

  // Special UI elements
  shadow: string;
  scrim: string; // For modal overlays
  focusRing: string;
}

interface TypographyStyles {
  fontFamily: string;
  fontSize: string;
  fontWeight: number;
  lineHeight: number;
  letterSpacing?: string;
}

interface Typography {
  fontFamily: string;
  h1: TypographyStyles;
  h2: TypographyStyles;
  h3: TypographyStyles;
  h4: TypographyStyles;
  body1: TypographyStyles;
  body2: TypographyStyles;
  caption: TypographyStyles;
  button: TypographyStyles;
}

export interface Theme {
  mode: ThemeMode;
  colors: Colors;
  spacing: (factor: number) => string;
  typography: Typography;
  borders: {
    radius: {
      sm: string;
      md: string;
      lg: string;
      full: string;
    };
    width: {
      sm: string;
      md: string;
    };
  };
  shadows: {
    sm: string;
    md: string;
    lg: string;
  };
  transitions: {
    duration: {
      short: string;
      standard: string;
    };
    easing: {
      easeInOut: string;
    };
  };
  zIndex: {
    modal: number;
    drawer: number;
    popover: number;
    tooltip: number;
  };
  // Properties for adaptive adjustments
  adaptive: {
    cognitiveLoad: CognitiveLoad;
    animationSpeedMultiplier: number; // 1 for normal, <1 for faster, 0 to disable
    blurIntensity: string; // e.g., 'blur(4px)' or 'blur(0)'
  };
}
// endregion: Type Definitions

// region: Core Theme Values
const palette: ColorPalette = {
  primary: {
    300: '#67e8f9', // cyan-300
    500: '#06b6d4', // cyan-500
    700: '#0e7490', // cyan-700
  },
  secondary: {
    300: '#93c5fd', // blue-300
    500: '#3b82f6', // blue-500
    700: '#1d4ed8', // blue-700
  },
  cyan: {
    400: '#22d3ee',
    600: '#0891b2',
  },
  green: {
    400: '#4ade80', // green-400
    600: '#16a34a', // green-600
  },
  yellow: {
    400: '#facc15', // yellow-400
    600: '#ca8a04', // yellow-600
  },
  red: {
    400: '#f87171', // red-400
    600: '#dc2626', // red-600
  },
  neutral: {
    50: '#f8fafc',
    100: '#f1f5f9',
    200: '#e2e8f0',
    300: '#cbd5e1',
    400: '#94a3b8',
    500: '#64748b',
    600: '#475569',
    700: '#334155',
    800: '#1e293b',
    900: '#0f172a',
    950: '#020617'
  },
};

const darkColors: Colors = {
  primary: palette.primary[500],
  secondary: palette.secondary[500],
  accent: palette.cyan[400],

  background: palette.neutral[950],
  surface: palette.neutral[900],
  surfaceSecondary: palette.neutral[800],
  
  textPrimary: palette.neutral[100],
  textSecondary: palette.neutral[400],
  textDisabled: palette.neutral[600],
  textOnPrimary: palette.neutral[950],
  
  border: palette.neutral[700],
  borderHover: palette.neutral[600],
  
  success: palette.green[400],
  warning: palette.yellow[400],
  error: palette.red[400],
  info: palette.primary[300],

  shadow: 'rgba(0, 0, 0, 0.4)',
  scrim: 'rgba(0, 0, 0, 0.7)',
  focusRing: palette.secondary[300],
};

const lightColors: Colors = {
  primary: palette.primary[700],
  secondary: palette.secondary[700],
  accent: palette.cyan[600],

  background: palette.neutral[50],
  surface: palette.neutral[100],
  surfaceSecondary: palette.neutral[200],
  
  textPrimary: palette.neutral[900],
  textSecondary: palette.neutral[600],
  textDisabled: palette.neutral[400],
  textOnPrimary: palette.neutral[50],
  
  border: palette.neutral[300],
  borderHover: palette.neutral[400],
  
  success: palette.green[600],
  warning: palette.yellow[600],
  error: palette.red[600],
  info: palette.primary[700],

  shadow: 'rgba(0, 0, 0, 0.1)',
  scrim: 'rgba(255, 255, 255, 0.7)',
  focusRing: palette.secondary[700],
};

const baseTheme = {
  spacing: (factor: number) => `${factor * 4}px`,
  typography: {
    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"',
    h1: { fontFamily: '"Lexend", sans-serif', fontSize: '2.5rem', fontWeight: 700, lineHeight: 1.2 },
    h2: { fontFamily: '"Lexend", sans-serif', fontSize: '2rem', fontWeight: 700, lineHeight: 1.2 },
    h3: { fontFamily: '"Lexend", sans-serif', fontSize: '1.5rem', fontWeight: 600, lineHeight: 1.3 },
    h4: { fontFamily: '"Lexend", sans-serif', fontSize: '1.125rem', fontWeight: 600, lineHeight: 1.4 },
    body1: { fontFamily: '"Inter", sans-serif', fontSize: '1rem', fontWeight: 400, lineHeight: 1.6 },
    body2: { fontFamily: '"Inter", sans-serif', fontSize: '0.875rem', fontWeight: 400, lineHeight: 1.5 },
    caption: { fontFamily: '"Inter", sans-serif', fontSize: '0.75rem', fontWeight: 400, lineHeight: 1.4 },
    button: { fontFamily: '"Inter", sans-serif', fontSize: '0.875rem', fontWeight: 600, lineHeight: 1, letterSpacing: '0.02em' },
  },
  borders: {
    radius: {
      sm: '4px',
      md: '8px',
      lg: '16px',
      full: '9999px',
    },
    width: {
      sm: '1px',
      md: '2px',
    },
  },
  transitions: {
    duration: {
      short: '150ms',
      standard: '300ms',
    },
    easing: {
      easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
    },
  },
  zIndex: {
    modal: 1300,
    drawer: 1200,
    popover: 1400,
    tooltip: 1500,
  },
};
// endregion: Core Theme Values

// region: Adaptive Logic
/**
 * A utility to deeply merge objects. Useful for merging theme adjustments.
 */
function deepMerge<T extends object, U extends object>(target: T, source: U): T & U {
  const output = { ...target } as T & U;

  for (const key in source) {
    if (Object.prototype.hasOwnProperty.call(source, key)) {
      const sourceValue = source[key as keyof U];
      const targetValue = target[key as keyof T];

      if (
        sourceValue &&
        typeof sourceValue === 'object' &&
        !Array.isArray(sourceValue) &&
        targetValue &&
        typeof targetValue === 'object' &&
        !Array.isArray(targetValue)
      ) {
        (output as any)[key] = deepMerge(targetValue, sourceValue);
      } else {
        (output as any)[key] = sourceValue;
      }
    }
  }

  return output;
}

/**
 * Generates style adjustments based on the adaptive UX configuration.
 * @param config - The adaptive configuration, primarily cognitive load.
 * @returns A partial theme object with adjustments.
 */
const getAdaptiveStyles = (config: AdaptiveUXConfig): Partial<Theme> => {
  const adjustments: Partial<Theme> = {
    adaptive: {
      cognitiveLoad: config.cognitiveLoad,
      animationSpeedMultiplier: 1,
      blurIntensity: 'blur(0)',
    },
  };

  switch (config.cognitiveLoad) {
    case 'high':
      return deepMerge(adjustments, {
        typography: {
          // Increase base font sizes for readability
          body1: { fontSize: '1.125rem' }, // 18px
          body2: { fontSize: '1rem' },     // 16px
        },
        shadows: {
          // Reduce visual clutter by removing shadows
          sm: 'none',
          md: 'none',
          lg: 'none',
        },
        adaptive: {
          animationSpeedMultiplier: 0, // Disable animations
          blurIntensity: 'blur(0)',    // No blur effects
        },
        colors: {
            // Increase contrast
            background: palette.neutral[950],
            surface: palette.neutral[900],
            textPrimary: '#ffffff',
            textSecondary: palette.neutral[300],
            border: palette.neutral[600],
        }
      });
      
    case 'low':
      return deepMerge(adjustments, {
        shadows: {
            // Allow for more depth and complexity
            sm: `0 2px 4px -1px ${darkColors.shadow}`,
            md: `0 4px 8px -2px ${darkColors.shadow}, 0 2px 4px -2px ${darkColors.shadow}`,
            lg: `0 10px 20px -5px ${darkColors.shadow}, 0 4px 6px -4px ${darkColors.shadow}`,
        },
        adaptive: {
          animationSpeedMultiplier: 1,
          blurIntensity: 'blur(4px)', // Enable subtle blur effects
        }
      });

    case 'medium':
    default:
        return deepMerge(adjustments, {
            shadows: {
                sm: `0 1px 2px 0 ${darkColors.shadow}`,
                md: `0 4px 6px -1px ${darkColors.shadow}, 0 2px 4px -2px ${darkColors.shadow}`,
                lg: `0 10px 15px -3px ${darkColors.shadow}, 0 4px 6px -4px ${darkColors.shadow}`,
            },
        });
  }
};
// endregion: Adaptive Logic

// region: Theme Creator and Exports
/**
 * Creates a complete theme object by combining base styles, color mode, and adaptive adjustments.
 * @param mode - The color mode ('dark' or 'light').
 * @param adaptiveConfig - Optional configuration for adaptive UX.
 * @returns The complete, merged theme object.
 */
export const createTheme = (
  mode: ThemeMode = 'dark',
  adaptiveConfig: AdaptiveUXConfig = { cognitiveLoad: 'medium' }
): Theme => {
  const colorMode = mode === 'dark' ? darkColors : lightColors;
  const adaptiveStyles = getAdaptiveStyles(adaptiveConfig);

  const themeWithColors: Omit<Theme, 'mode' | 'adaptive'> = {
    ...baseTheme,
    colors: colorMode,
    shadows: { sm: '', md: '', lg: '' } // Placeholder, will be overwritten
  };

  const fullyMergedTheme = deepMerge(themeWithColors, adaptiveStyles);

  return {
    ...fullyMergedTheme,
    mode,
    adaptive: {
      ...fullyMergedTheme.adaptive,
      cognitiveLoad: adaptiveConfig.cognitiveLoad,
    },
  };
};

/**
 * The default theme export for the application.
 */
export const defaultTheme = createTheme('dark');
// endregion: Theme Creator and Exports
```