import { Dimensions, StyleSheet } from 'react-native';

const { width, height } = Dimensions.get('window');

// Colors
export const Colors = {
  primary: {
    50: '#f0f4ff',
    100: '#e0e9ff',
    500: '#667eea',
    600: '#5a67d8',
    700: '#4c51bf',
  },
  secondary: {
    50: '#fdf4ff',
    100: '#fae8ff',
    500: '#764ba2',
    600: '#6b46c1',
    700: '#5b3999',
  },
  success: {
    50: '#f0fdf4',
    100: '#dcfce7',
    500: '#4CAF50',
    600: '#16a34a',
  },
  danger: {
    50: '#fef2f2',
    100: '#fee2e2',
    500: '#F44336',
    600: '#dc2626',
  },
  warning: {
    500: '#FECA57',
    600: '#F39C12',
  },
  gray: {
    50: '#f8fafc',
    100: '#f1f5f9',
    200: '#e2e8f0',
    300: '#cbd5e1',
    400: '#94a3b8',
    500: '#64748b',
    600: '#475569',
    700: '#334155',
    900: '#0f172a',
  },
  white: '#ffffff',
  black: '#000000',
  transparent: 'transparent',
} as const;

// Spacing
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
} as const;

// Border Radius
export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  full: 9999,
} as const;

// Shadow
export const Shadow = {
  soft: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 6,
  },
  hard: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 12,
  },
  colored: {
    shadowColor: Colors.primary[500],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  success: {
    shadowColor: Colors.success[500],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  danger: {
    shadowColor: Colors.danger[500],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
} as const;

// Typography
export const Typography = {
  h1: {
    fontSize: 32,
    fontWeight: 'bold',
    lineHeight: 40,
  },
  h2: {
    fontSize: 24,
    fontWeight: 'bold',
    lineHeight: 32,
  },
  h3: {
    fontSize: 20,
    fontWeight: 'bold',
    lineHeight: 28,
  },
  h4: {
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 24,
  },
  body1: {
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 24,
  },
  body2: {
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 20,
  },
  caption: {
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 16,
  },
  small: {
    fontSize: 10,
    fontWeight: '400',
    lineHeight: 14,
  },
} as const;

// Common Styles
export const CommonStyles = {
  // Container styles
  container: {
    flex: 1,
    backgroundColor: Colors.gray[50],
  },
  safeArea: {
    flex: 1,
    backgroundColor: Colors.gray[50],
  },

  // Card styles
  card: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    ...Shadow.soft,
  },
  cardLarge: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xxl,
    padding: Spacing.lg,
    ...Shadow.medium,
  },

  // Button styles
  button: {
    backgroundColor: Colors.primary[500],
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.soft,
  },
  buttonLarge: {
    backgroundColor: Colors.primary[500],
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.medium,
  },

  // Input styles
  input: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.gray[200],
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: 16,
    color: Colors.gray[900],
  },

  // Text styles
  title: {
    ...Typography.h1,
    color: Colors.gray[900],
    textAlign: 'center',
  },
  subtitle: {
    ...Typography.body1,
    color: Colors.gray[600],
    textAlign: 'center',
  },

  // Gradient styles
  gradientPrimary: {
    backgroundColor: Colors.primary[500],
  },
  gradientSuccess: {
    backgroundColor: Colors.success[500],
  },
  gradientDanger: {
    backgroundColor: Colors.danger[500],
  },

  // Layout styles
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  column: {
    flexDirection: 'column',
  },
  columnCenter: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Spacing helpers
  mbSm: { marginBottom: Spacing.sm },
  mbMd: { marginBottom: Spacing.md },
  mbLg: { marginBottom: Spacing.lg },
  mtSm: { marginTop: Spacing.sm },
  mtMd: { marginTop: Spacing.md },
  mtLg: { marginTop: Spacing.lg },
  mxMd: { marginHorizontal: Spacing.md },
  myMd: { marginVertical: Spacing.md },
  pxMd: { paddingHorizontal: Spacing.md },
  pxLg: { paddingHorizontal: Spacing.lg },
  pyMd: { paddingVertical: Spacing.md },
  pyLg: { paddingVertical: Spacing.lg },

  // Flex helpers
  flex1: { flex: 1 },
  flexCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
} as const;

// Screen Dimensions
export const Screen = {
  width,
  height,
  isSmall: width < 375,
  isMedium: width >= 375 && width < 768,
  isLarge: width >= 768,
} as const;

export default StyleSheet.create({
  // Add any global styles here if needed
});