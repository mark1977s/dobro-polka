// Т-Банк Design System (2026)
// Comprehensive color palette and styling utilities

export const tBankColors = {
  // Core neutral palette
  background: '#F5F6F8',      // Light page background
  surface: '#FFFFFF',          // Card & surface backgrounds
  text: {
    primary: '#141414',        // Graphite black for main text
    secondary: '#6B7280',      // Gray for secondary text
    tertiary: '#9CA3AF',       // Lighter gray for tertiary
    light: '#F3F4F6',          // Ultra light background
  },

  // Brand accent colors
  success: '#10B981',          // Emerald green - saved food indicators
  warning: '#FFDD2D',          // Amber yellow - urgency badges & highlights
  error: '#EF4444',            // Red - critical alerts

  // Extended palette
  blue: '#3B82F6',
  purple: '#8B5CF6',
  orange: '#F97316',
  gray: {
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#141414',
  },
};

export const tBankShadows = {
  xs: 'shadow-[0_1px_2px_rgba(0,0,0,0.05)]',
  sm: 'shadow-[0_2px_4px_rgba(0,0,0,0.04)]',
  md: 'shadow-[0_4px_20px_rgba(0,0,0,0.04)]',
  lg: 'shadow-[0_8px_24px_rgba(0,0,0,0.08)]',
  xl: 'shadow-[0_12px_32px_rgba(0,0,0,0.12)]',
};

export const tBankBorder = {
  card: 'rounded-3xl',
  button: 'rounded-xl',
  input: 'rounded-lg',
  badge: 'rounded-full',
};

export const tBankTypography = {
  h1: 'text-4xl font-bold leading-tight',
  h2: 'text-3xl font-bold leading-snug',
  h3: 'text-2xl font-semibold leading-snug',
  h4: 'text-xl font-semibold',
  h5: 'text-lg font-semibold',

  body: 'text-base font-normal',
  bodySmall: 'text-sm font-normal',
  bodyXs: 'text-xs font-normal',

  metric: 'text-5xl font-bold tracking-tight',
  metricSm: 'text-3xl font-bold',

  button: 'text-base font-semibold',
  buttonSmall: 'text-sm font-semibold',

  badge: 'text-xs font-semibold uppercase tracking-wide',
};

// Tailwind class string generators
export const getCardClass = () =>
  `${tBankBorder.card} ${tBankShadows.md} bg-${tBankColors.surface}`;

export const getPrimaryButtonClass = () =>
  `px-6 py-3 ${tBankBorder.button} bg-${tBankColors.text.primary} text-white ${tBankTypography.button} transition-all hover:shadow-lg active:scale-95`;

export const getSecondaryButtonClass = () =>
  `px-6 py-3 ${tBankBorder.button} bg-${tBankColors.gray[100]} text-${tBankColors.text.primary} ${tBankTypography.button} transition-all hover:bg-${tBankColors.gray[200]}`;

export const getWarningBadgeClass = () =>
  `px-3 py-1 ${tBankBorder.badge} bg-${tBankColors.warning} text-${tBankColors.text.primary} ${tBankTypography.badge}`;

export const getSuccessBadgeClass = () =>
  `px-3 py-1 ${tBankBorder.badge} bg-${tBankColors.success} text-white ${tBankTypography.badge}`;
