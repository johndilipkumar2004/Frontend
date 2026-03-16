export const COLORS = {
  // Backgrounds
  bg: '#0B0B0C',
  bg2: '#111111',
  card: '#1A1A1A',
  card2: '#222222',
  card3: '#2A2A2A',

  // Text
  text: '#FFFFFF',
  text2: '#9CA3AF',
  text3: '#6B7280',

  // Accents
  blue: '#2563EB',
  blueLight: '#3B82F6',
  gold: '#F59E0B',
  goldLight: '#FCD34D',
  green: '#22C55E',
  greenLight: '#4ADE80',
  orange: '#F97316',
  purple: '#8B5CF6',
  purpleLight: '#A78BFA',
  cyan: '#06B6D4',
  red: '#EF4444',

  // Borders
  border: 'rgba(255,255,255,0.07)',
  border2: 'rgba(255,255,255,0.12)',
  border3: 'rgba(255,255,255,0.18)',

  // Glassmorphism
  glass: 'rgba(255,255,255,0.05)',
  glass2: 'rgba(255,255,255,0.08)',
  glassDark: 'rgba(0,0,0,0.4)',

  // Light Theme
  lightBg: '#F8FAFC',
  lightCard: '#FFFFFF',
  lightText: '#111827',
  lightText2: '#6B7280',
  lightBorder: 'rgba(0,0,0,0.08)',
};

export const GRADIENTS = {
  purple: ['#8B5CF6', '#6D28D9'],
  blue: ['#2563EB', '#1D4ED8'],
  gold: ['#F59E0B', '#D97706'],
  green: ['#22C55E', '#16A34A'],
  orange: ['#F97316', '#EA580C'],
  purpleBlue: ['#8B5CF6', '#2563EB'],
  cyanBlue: ['#06B6D4', '#2563EB'],
  loginBg: ['#1a0b2e', '#2d1b4e', '#0b0b0c'],
  dark: ['#1A1A1A', '#111111'],
  splash: ['#0B0B0C', '#1a0b2e', '#0B0B0C'],
};

export const FONTS = {
  display: 'Syne_700Bold',
  displayMedium: 'Syne_600SemiBold',
  heading: 'Syne_500Medium',
  body: 'DMSans_400Regular',
  bodyMedium: 'DMSans_500Medium',
  bodySemiBold: 'DMSans_600SemiBold',
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 999,
};

export const SHADOWS = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  glow: (color: string) => ({
    shadowColor: color,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 10,
  }),
};
