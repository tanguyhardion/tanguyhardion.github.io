import { useState } from '#imports';

export type ThemeColorName = 'crimson' | 'gold' | 'orange' | 'light-blue' | 'purple' | 'neutral';

export interface ThemeColorSpec {
  name: ThemeColorName;
  hex: string;
  glowRgb: string;
  /**
   * Colors the text near the cursor (see TextBacklight.vue). `tint` pulls white text toward the
   * theme color and `boost` brightens it back, so grey text gains color without losing contrast.
   * Check the contrast ratios again when changing these. Themes without it leave the text alone.
   */
  textGlow?: { tint: string; boost: string };
}

export const themeColors: Record<ThemeColorName, ThemeColorSpec> = {
  crimson: {
    name: 'crimson',
    hex: '#FF3B5C',
    glowRgb: '255, 59, 92',
    textGlow: { tint: '255, 204, 214', boost: '94, 15, 20' }
  },
  gold: {
    name: 'gold',
    hex: '#FFD700',
    glowRgb: '255, 215, 0',
    textGlow: { tint: '255, 235, 128', boost: '51, 15, 0' }
  },
  orange: {
    name: 'orange',
    hex: '#FF7F50',
    glowRgb: '255, 127, 80',
    textGlow: { tint: '255, 219, 178', boost: '82, 0, 0' }
  },
  'light-blue': {
    name: 'light-blue',
    hex: '#38BDF8',
    glowRgb: '56, 189, 248',
    textGlow: { tint: '158, 237, 255', boost: '0, 26, 76' }
  },
  purple: {
    name: 'purple',
    hex: '#A855F7',
    glowRgb: '168, 85, 247',
    textGlow: { tint: '230, 201, 255', boost: '66, 20, 76' }
  },
  neutral: {
    name: 'neutral',
    hex: '#757678',
    glowRgb: '117, 118, 120'
  }
};

export const routeThemeMap: Record<string, ThemeColorName> = {
  '/': 'crimson',
  '/academics': 'gold',
  '/experience': 'orange',
  '/projects': 'light-blue',
  '/skills': 'purple',
  '/more': 'neutral'
};

export const useBacklight = () => {
  const activeTheme = useState<ThemeColorSpec>('backlight_theme', () => themeColors.crimson);
  const mousePosition = useState<{ x: number; y: number }>('mouse_position', () => ({ x: -1000, y: -1000 }));

  const setThemeByRoute = (path: string) => {
    // GitHub Pages serves /projects as /projects/
    const matched = routeThemeMap[path.replace(/(.)\/+$/, '$1')] || 'neutral';
    activeTheme.value = themeColors[matched];
  };

  const updateMousePosition = (x: number, y: number) => {
    mousePosition.value = { x, y };
  };

  return {
    activeTheme,
    mousePosition,
    setThemeByRoute,
    updateMousePosition
  };
};
