import { lightColors, darkColors } from './colors';

export { lightColors, darkColors };
export type { ColorScheme } from './colors';

// Keep legacy export for backward compatibility
export const theme = {
    colores: darkColors,
};
