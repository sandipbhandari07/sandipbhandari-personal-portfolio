import type { TheaterZoneId } from '@/data/portfolio';

export type ThemeMode = 'dark' | 'light';

export interface CinemaReel {
  id: TheaterZoneId;
  reelNumber: string;
  label: string;
  shortLabel: string;
  subtitle: string;
  seatPosition: [number, number, number];
  lookAt: [number, number, number];
  accentDark: string;
  accentLight: string;
  durationMs: number;
}

export const SCENE_CONFIG = {
  USE_CUSTOM_BLENDER_GLB: false,
  CUSTOM_GLB_PATH: './models/cinema-theater.glb',
};

export const VIP_SEAT_POSITION: [number, number, number] = [0, 2.42, 4.65];
export const VIP_SEAT_LOOK_AT: [number, number, number] = [0, 3.15, -7.45];

export const CINEMA_REELS: CinemaReel[] = [
  {
    id: 'lobby',
    reelNumber: '01',
    label: 'Introduction',
    shortLabel: 'Intro',
    subtitle: 'Profile Overview',
    seatPosition: VIP_SEAT_POSITION,
    lookAt: VIP_SEAT_LOOK_AT,
    accentDark: '#2dd4bf',
    accentLight: '#0f766e',
    durationMs: 6500,
  },
  {
    id: 'about',
    reelNumber: '02',
    label: 'About Me',
    shortLabel: 'About',
    subtitle: 'Background & Approach',
    seatPosition: VIP_SEAT_POSITION,
    lookAt: VIP_SEAT_LOOK_AT,
    accentDark: '#38bdf8',
    accentLight: '#0369a1',
    durationMs: 7000,
  },
  {
    id: 'skills',
    reelNumber: '03',
    label: 'Skills',
    shortLabel: 'Skills',
    subtitle: 'Technical Stack',
    seatPosition: VIP_SEAT_POSITION,
    lookAt: VIP_SEAT_LOOK_AT,
    accentDark: '#2dd4bf',
    accentLight: '#0f766e',
    durationMs: 7000,
  },
  {
    id: 'projects',
    reelNumber: '04',
    label: 'Projects',
    shortLabel: 'Projects',
    subtitle: 'Featured Work',
    seatPosition: VIP_SEAT_POSITION,
    lookAt: VIP_SEAT_LOOK_AT,
    accentDark: '#f5a623',
    accentLight: '#b45309',
    durationMs: 8000,
  },
  {
    id: 'experience',
    reelNumber: '05',
    label: 'Experience',
    shortLabel: 'Experience',
    subtitle: 'Work & Education',
    seatPosition: VIP_SEAT_POSITION,
    lookAt: VIP_SEAT_LOOK_AT,
    accentDark: '#a78bfa',
    accentLight: '#6d28d9',
    durationMs: 7500,
  },
  {
    id: 'contact',
    reelNumber: '06',
    label: 'Contact & CV',
    shortLabel: 'Contact',
    subtitle: 'Resume & Links',
    seatPosition: VIP_SEAT_POSITION,
    lookAt: VIP_SEAT_LOOK_AT,
    accentDark: '#f5a623',
    accentLight: '#b45309',
    durationMs: 7000,
  },
];
