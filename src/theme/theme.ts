import { DarkTheme, DefaultTheme } from '@react-navigation/native';

export const palette = {
  light: {
    background: ['#E0F2FE', '#F8FAFC', '#EDE9FE'],
    surface: 'rgba(255,255,255,0.45)',
    surfaceStrong: 'rgba(255,255,255,0.62)',
    border: 'rgba(255,255,255,0.65)',
    text: '#0F172A',
    subtext: '#475569',
    accent: '#2563EB',
    danger: '#DC2626',
    success: '#16A34A',
    shadow: '#1E293B',
  },
  dark: {
    background: ['#020617', '#0F172A', '#1E1B4B'],
    surface: 'rgba(15,23,42,0.42)',
    surfaceStrong: 'rgba(30,41,59,0.55)',
    border: 'rgba(148,163,184,0.22)',
    text: '#F8FAFC',
    subtext: '#CBD5E1',
    accent: '#60A5FA',
    danger: '#F87171',
    success: '#4ADE80',
    shadow: '#000000',
  },
};

export const navTheme = (dark: boolean) => {
  const base = dark ? DarkTheme : DefaultTheme;
  const p = dark ? palette.dark : palette.light;
  return {
    ...base,
    colors: {
      ...base.colors,
      background: 'transparent',
      card: p.surfaceStrong,
      text: p.text,
      border: p.border,
      primary: p.accent,
    },
  };
};
