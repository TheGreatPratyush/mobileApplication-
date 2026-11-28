import { COLORS } from './colors';

export const THEME = {
  colors: COLORS,
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 40,
  },
  borderRadius: {
    sm: 6,
    md: 12,
    lg: 16,
    xl: 24,
    round: 9999,
  },
  shadows: {
    soft: {
      shadowColor: COLORS.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 2,
    },
    card: {
      shadowColor: COLORS.shadow,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
      elevation: 3,
    },
    floating: {
      shadowColor: COLORS.shadow,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.14,
      shadowRadius: 16,
      elevation: 6,
    },
  },
  typography: {
    h1: { fontSize: 26, fontWeight: '700', color: COLORS.textPrimary },
    h2: { fontSize: 20, fontWeight: '700', color: COLORS.textPrimary },
    h3: { fontSize: 16, fontWeight: '600', color: COLORS.textPrimary },
    body: { fontSize: 14, color: COLORS.textPrimary, lineHeight: 20 },
    caption: { fontSize: 12, color: COLORS.textSecondary },
  },
};
