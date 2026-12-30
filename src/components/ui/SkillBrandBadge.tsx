import type { ReactNode } from 'react';
import {
  Clock,
  Compass,
  Kanban,
  Lightbulb,
  MessageSquare,
  Users,
} from 'lucide-react';
import type { ThemeMode } from '@/config/scene';

interface SkillBrandMeta {
  lightColor: string;
  darkColor: string;
  lightBg: string;
  darkBg: string;
  renderIcon: (color: string) => ReactNode;
}

const SKILL_BRANDS: Record<string, SkillBrandMeta> = {
  Flutter: {
    lightColor: '#02569B',
    darkColor: '#54C5F8',
    lightBg: 'rgba(2, 125, 253, 0.1)',
    darkBg: 'rgba(84, 197, 248, 0.14)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
        <path d="M14.3 2L4.5 11.8l3 3L20.3 2h-6z" fill={c} />
        <path d="M14.3 11.1L9 16.4l3 3 8.3-8.3h-6z" fill={c} fillOpacity="0.82" />
        <path d="M12 19.4l2.3 2.6h6l-5.3-5.6-3 3z" fill={c} fillOpacity="0.6" />
      </svg>
    ),
  },
  Dart: {
    lightColor: '#01579B',
    darkColor: '#40C4FF',
    lightBg: 'rgba(1, 117, 194, 0.1)',
    darkBg: 'rgba(64, 196, 255, 0.14)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
        <path d="M5.5 5.5L15.8 3l5.2 5.2v9.6l-3.2 3.2H8.2L3 15.8 5.5 5.5z" fill={c} fillOpacity="0.22" stroke={c} strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M6.2 6.2L17.8 6.2l3.2 3.2v8.4L6.2 6.2z" fill={c} />
      </svg>
    ),
  },
  Java: {
    lightColor: '#C2410C',
    darkColor: '#FB923C',
    lightBg: 'rgba(234, 88, 12, 0.1)',
    darkBg: 'rgba(251, 146, 60, 0.15)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 3.5c0 1.4-1.4 1.8-1.4 3.2S10 8.2 10 9.5" />
        <path d="M14 2.8c0 1.4-1.4 1.8-1.4 3.2s1.4 1.5 1.4 2.8" />
        <path d="M5 12h11v3.5a4.5 4.5 0 0 1-4.5 4.5h-2A4.5 4.5 0 0 1 5 15.5V12z" />
        <path d="M16 13h1.8a2.2 2.2 0 0 1 0 4.4H16" />
      </svg>
    ),
  },
  JavaScript: {
    lightColor: '#A16207',
    darkColor: '#FACC15',
    lightBg: 'rgba(234, 179, 8, 0.15)',
    darkBg: 'rgba(250, 204, 21, 0.14)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
        <rect x="2.5" y="2.5" width="19" height="19" rx="3.5" fill={c} fillOpacity="0.2" stroke={c} strokeWidth="1.6" />
        <text x="12" y="16.5" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={c} fontFamily="monospace">
          JS
        </text>
      </svg>
    ),
  },
  PHP: {
    lightColor: '#4338CA',
    darkColor: '#A5B4FC',
    lightBg: 'rgba(79, 70, 229, 0.1)',
    darkBg: 'rgba(165, 180, 252, 0.14)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
        <ellipse cx="12" cy="12" rx="10" ry="6.5" fill={c} fillOpacity="0.18" stroke={c} strokeWidth="1.6" />
        <text x="12" y="14.7" textAnchor="middle" fontSize="7.4" fontWeight="800" fill={c} fontFamily="monospace">
          php
        </text>
      </svg>
    ),
  },
  SQL: {
    lightColor: '#0369A1',
    darkColor: '#38BDF8',
    lightBg: 'rgba(3, 105, 161, 0.1)',
    darkBg: 'rgba(56, 189, 248, 0.14)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke={c} strokeWidth="1.8">
        <ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" />
        <path d="M4.5 5.5v13c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8v-13" />
        <path d="M4.5 12c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8" />
      </svg>
    ),
  },
  XML: {
    lightColor: '#C2410C',
    darkColor: '#FDBA74',
    lightBg: 'rgba(234, 88, 12, 0.1)',
    darkBg: 'rgba(253, 186, 116, 0.14)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke={c} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="7 8 3 12 7 16" />
        <polyline points="17 8 21 12 17 16" />
        <line x1="14" y1="5" x2="10" y2="19" />
      </svg>
    ),
  },
  'REST API': {
    lightColor: '#0F766E',
    darkColor: '#2DD4BF',
    lightBg: 'rgba(15, 118, 110, 0.1)',
    darkBg: 'rgba(45, 212, 191, 0.14)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="5" cy="12" r="2.5" />
        <circle cx="19" cy="6" r="2.5" />
        <circle cx="19" cy="18" r="2.5" />
        <path d="M7.3 11L16.7 7" />
        <path d="M7.3 13L16.7 17" />
      </svg>
    ),
  },
  Django: {
    lightColor: '#0F5132',
    darkColor: '#4ADE80',
    lightBg: 'rgba(15, 81, 50, 0.11)',
    darkBg: 'rgba(74, 222, 128, 0.14)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
        <rect x="2.5" y="2.5" width="19" height="19" rx="4" fill={c} fillOpacity="0.18" stroke={c} strokeWidth="1.6" />
        <text x="12" y="16" textAnchor="middle" fontSize="10" fontWeight="800" fill={c} fontFamily="sans-serif">
          dj
        </text>
      </svg>
    ),
  },
  Laravel: {
    lightColor: '#DC2626',
    darkColor: '#F87171',
    lightBg: 'rgba(220, 38, 38, 0.1)',
    darkBg: 'rgba(248, 113, 113, 0.14)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke={c} strokeWidth="1.7" strokeLinejoin="round">
        <path d="M4 5.5L8.5 3 13 5.5v7l4.5-2.5 3.5 2v5L12 22 4 17.5v-12z" />
        <path d="M8.5 3v12l8-4.5" />
      </svg>
    ),
  },
  Firebase: {
    lightColor: '#B45309',
    darkColor: '#FBBF24',
    lightBg: 'rgba(245, 158, 11, 0.14)',
    darkBg: 'rgba(251, 191, 36, 0.15)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
        <path d="M5 17.5L8.2 4.2c.2-.8 1.3-.9 1.6-.1L12.5 10l2.8-3.4c.5-.6 1.5-.3 1.6.5L19 17.5 12 21.5 5 17.5z" fill={c} fillOpacity="0.22" stroke={c} strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M5 17.5L12.5 10 19 17.5 12 21.5 5 17.5z" fill={c} fillOpacity="0.72" />
      </svg>
    ),
  },
  MySQL: {
    lightColor: '#00618A',
    darkColor: '#38BDF8',
    lightBg: 'rgba(0, 97, 138, 0.11)',
    darkBg: 'rgba(56, 189, 248, 0.14)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
        <path d="M4 16c2-5.5 6.5-9.5 12-9.5 1.5 0 2.8.5 3.8 1.5-2.2.3-3.8 1.7-4.5 3.8 1.4.4 2.4 1.4 3.2 2.9-2.2-.3-4 .1-5.6 1.3-1.4 1-2.5 1.8-4.2 1.8-1.8 0-3.4-.6-4.7-1.8z" fill={c} fillOpacity="0.24" stroke={c} strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="14.5" cy="9.6" r="0.9" fill={c} />
      </svg>
    ),
  },
  WordPress: {
    lightColor: '#1D6FA5',
    darkColor: '#60A5FA',
    lightBg: 'rgba(33, 117, 155, 0.11)',
    darkBg: 'rgba(96, 165, 250, 0.14)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke={c} strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M6.4 8.5L9.6 17.5 12 11l2.4 6.5 3.2-9" />
      </svg>
    ),
  },
  'Android Studio': {
    lightColor: '#15803D',
    darkColor: '#3DDC84',
    lightBg: 'rgba(22, 163, 74, 0.11)',
    darkBg: 'rgba(61, 220, 132, 0.15)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 15a6 6 0 0 1 12 0v2H6v-2z" fill={c} fillOpacity="0.2" />
        <line x1="9" y1="6.5" x2="7.5" y2="4" />
        <line x1="15" y1="6.5" x2="16.5" y2="4" />
        <circle cx="9.8" cy="12.5" r="0.8" fill={c} />
        <circle cx="14.2" cy="12.5" r="0.8" fill={c} />
      </svg>
    ),
  },
  'VS Code': {
    lightColor: '#0066B8',
    darkColor: '#38BDF8',
    lightBg: 'rgba(0, 122, 204, 0.11)',
    darkBg: 'rgba(56, 189, 248, 0.15)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke={c} strokeWidth="1.8" strokeLinejoin="round">
        <path d="M17 3l4 2v14l-4 2-9-8.5L4.5 16 3 14.8 6.5 12 3 9.2 4.5 8 8 11.5 17 3z" fill={c} fillOpacity="0.2" />
      </svg>
    ),
  },
  Git: {
    lightColor: '#C93B2B',
    darkColor: '#F97316',
    lightBg: 'rgba(240, 80, 50, 0.11)',
    darkBg: 'rgba(249, 115, 22, 0.15)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round">
        <circle cx="7" cy="6" r="2" />
        <circle cx="7" cy="18" r="2" />
        <circle cx="17" cy="10" r="2" />
        <path d="M7 8v8" />
        <path d="M9 6c4 0 8 1 8 2" />
      </svg>
    ),
  },
  GitHub: {
    lightColor: '#181717',
    darkColor: '#F8FAFC',
    lightBg: 'rgba(24, 23, 23, 0.08)',
    darkBg: 'rgba(248, 250, 252, 0.12)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill={c}>
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12 2C6.48 2 2 6.58 2 12.24c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.62.07-.62 1 .07 1.53 1.05 1.53 1.05.9 1.57 2.35 1.12 2.92.86.09-.67.35-1.12.64-1.38-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.35 9.35 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.6.69.49A10.22 10.22 0 0 0 22 12.24C22 6.58 17.52 2 12 2z"
        />
      </svg>
    ),
  },
  Postman: {
    lightColor: '#C2410C',
    darkColor: '#FF6C37',
    lightBg: 'rgba(255, 108, 55, 0.12)',
    darkBg: 'rgba(255, 108, 55, 0.16)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke={c} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="8.5" fill={c} fillOpacity="0.16" />
        <path d="M9.5 14.5L15.5 8.5" />
        <path d="M11 8.5h4.5V13" />
      </svg>
    ),
  },
  'Firebase Console': {
    lightColor: '#B45309',
    darkColor: '#FDBA74',
    lightBg: 'rgba(245, 158, 11, 0.12)',
    darkBg: 'rgba(253, 186, 116, 0.15)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke={c} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="16" rx="3" fill={c} fillOpacity="0.14" />
        <path d="M7.5 10l2.5 2.2-2.5 2.2" />
        <line x1="12.5" y1="14.5" x2="16.5" y2="14.5" />
      </svg>
    ),
  },
  'Draw.io': {
    lightColor: '#C2410C',
    darkColor: '#FB923C',
    lightBg: 'rgba(240, 135, 5, 0.12)',
    darkBg: 'rgba(251, 146, 60, 0.15)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke={c} strokeWidth="1.7" strokeLinejoin="round">
        <rect x="8.5" y="3.5" width="7" height="5" rx="1.2" fill={c} fillOpacity="0.22" />
        <rect x="3" y="15.5" width="6.5" height="5" rx="1.2" fill={c} fillOpacity="0.22" />
        <rect x="14.5" y="15.5" width="6.5" height="5" rx="1.2" fill={c} fillOpacity="0.22" />
        <path d="M12 8.5v3.5M6.2 15.5v-3.5h11.6v3.5" />
      </svg>
    ),
  },
  XAMPP: {
    lightColor: '#C2410C',
    darkColor: '#FB923C',
    lightBg: 'rgba(251, 122, 36, 0.12)',
    darkBg: 'rgba(251, 146, 60, 0.15)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
        <rect x="3" y="3" width="18" height="18" rx="4" fill={c} fillOpacity="0.18" stroke={c} strokeWidth="1.6" />
        <path d="M8.5 8.5l7 7M15.5 8.5l-7 7" stroke={c} strokeWidth="2.1" strokeLinecap="round" />
      </svg>
    ),
  },
  'Team Collaboration': {
    lightColor: '#0F766E',
    darkColor: '#2DD4BF',
    lightBg: 'rgba(15, 118, 110, 0.1)',
    darkBg: 'rgba(45, 212, 191, 0.14)',
    renderIcon: (c) => <Users className="h-4 w-4" style={{ color: c }} />,
  },
  'Problem Solving': {
    lightColor: '#B45309',
    darkColor: '#FBBF24',
    lightBg: 'rgba(217, 119, 6, 0.11)',
    darkBg: 'rgba(251, 191, 36, 0.14)',
    renderIcon: (c) => <Lightbulb className="h-4 w-4" style={{ color: c }} />,
  },
  Communication: {
    lightColor: '#0369A1',
    darkColor: '#38BDF8',
    lightBg: 'rgba(3, 105, 161, 0.1)',
    darkBg: 'rgba(56, 189, 248, 0.14)',
    renderIcon: (c) => <MessageSquare className="h-4 w-4" style={{ color: c }} />,
  },
  Leadership: {
    lightColor: '#6D28D9',
    darkColor: '#A78BFA',
    lightBg: 'rgba(109, 40, 217, 0.1)',
    darkBg: 'rgba(167, 139, 250, 0.14)',
    renderIcon: (c) => <Compass className="h-4 w-4" style={{ color: c }} />,
  },
  'Time Management': {
    lightColor: '#BE123C',
    darkColor: '#FB7185',
    lightBg: 'rgba(190, 18, 60, 0.1)',
    darkBg: 'rgba(251, 113, 133, 0.14)',
    renderIcon: (c) => <Clock className="h-4 w-4" style={{ color: c }} />,
  },
  'Agile Teamwork': {
    lightColor: '#047857',
    darkColor: '#34D399',
    lightBg: 'rgba(4, 120, 87, 0.1)',
    darkBg: 'rgba(52, 211, 153, 0.14)',
    renderIcon: (c) => <Kanban className="h-4 w-4" style={{ color: c }} />,
  },
  Python: {
    lightColor: '#2563EB',
    darkColor: '#60A5FA',
    lightBg: 'rgba(37, 99, 235, 0.11)',
    darkBg: 'rgba(96, 165, 250, 0.15)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3c-3 0-4.5 1.2-4.5 3.3V9h4.5v1H6.5C4.5 10 3 11.4 3 13.8S4.5 17.5 6.5 17.5H8v-2.2c0-1.8 1.4-3.3 3.3-3.3h4.2c1.4 0 2.5-1.1 2.5-2.5V6.3C18 4.2 16 3 12 3z" fill={c} fillOpacity="0.18" />
        <path d="M12 21c3 0 4.5-1.2 4.5-3.3V15H12v-1h5.5c2 0 3.5-1.4 3.5-3.8S19.5 6.5 17.5 6.5H16v2.2c0 1.8-1.4 3.3-3.3 3.3H8.5C7.1 12 6 13.1 6 14.5v3.2C6 19.8 8 21 12 21z" />
      </svg>
    ),
  },
  TypeScript: {
    lightColor: '#1D4ED8',
    darkColor: '#60A5FA',
    lightBg: 'rgba(29, 78, 216, 0.11)',
    darkBg: 'rgba(96, 165, 250, 0.15)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
        <rect x="2.5" y="2.5" width="19" height="19" rx="3.5" fill={c} fillOpacity="0.2" stroke={c} strokeWidth="1.6" />
        <text x="12" y="16.5" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={c} fontFamily="monospace">
          TS
        </text>
      </svg>
    ),
  },
  React: {
    lightColor: '#0284C7',
    darkColor: '#38BDF8',
    lightBg: 'rgba(2, 132, 199, 0.11)',
    darkBg: 'rgba(56, 189, 248, 0.15)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke={c} strokeWidth="1.5">
        <circle cx="12" cy="12" r="2.1" fill={c} />
        <ellipse cx="12" cy="12" rx="9" ry="3.8" />
        <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(120 12 12)" />
      </svg>
    ),
  },
  'Next.js': {
    lightColor: '#111827',
    darkColor: '#F8FAFC',
    lightBg: 'rgba(17, 24, 39, 0.09)',
    darkBg: 'rgba(248, 250, 252, 0.13)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round">
        <circle cx="12" cy="12" r="9" fill={c} fillOpacity="0.12" />
        <path d="M8.5 16V8l8.5 10.2" />
        <path d="M15.5 8v5" />
      </svg>
    ),
  },
  'Node.js': {
    lightColor: '#15803D',
    darkColor: '#4ADE80',
    lightBg: 'rgba(21, 128, 61, 0.11)',
    darkBg: 'rgba(74, 222, 128, 0.14)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke={c} strokeWidth="1.7" strokeLinejoin="round">
        <path d="M12 2.8L20 7.4v9.2l-8 4.6-8-4.6V7.4L12 2.8z" fill={c} fillOpacity="0.18" />
        <text x="12" y="15.2" textAnchor="middle" fontSize="8" fontWeight="800" fill={c} stroke="none" fontFamily="monospace">
          JS
        </text>
      </svg>
    ),
  },
  Kotlin: {
    lightColor: '#7C3AED',
    darkColor: '#C084FC',
    lightBg: 'rgba(124, 58, 237, 0.11)',
    darkBg: 'rgba(192, 132, 252, 0.15)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
        <path d="M4 4h16L12 12l8 8H4V4z" fill={c} fillOpacity="0.24" stroke={c} strokeWidth="1.7" strokeLinejoin="round" />
      </svg>
    ),
  },
  Swift: {
    lightColor: '#EA580C',
    darkColor: '#FB923C',
    lightBg: 'rgba(234, 88, 12, 0.11)',
    darkBg: 'rgba(251, 146, 60, 0.15)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke={c} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4.5 15.5c3.5 3.5 9.5 3.5 13.5-.5 1-1 1.5-2.2 1.5-3.5-2.5 1.5-5.5 1.5-8.5-.5 2-2 3.5-4.5 4-7-2.2 2.2-5 3.8-8 4.5 1.5 1.8 3.2 3.2 5 4.2-2.6-.2-5.2-1.2-7.5-2.7" fill={c} fillOpacity="0.2" />
      </svg>
    ),
  },
  Docker: {
    lightColor: '#0284C7',
    darkColor: '#38BDF8',
    lightBg: 'rgba(2, 132, 199, 0.11)',
    darkBg: 'rgba(56, 189, 248, 0.15)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke={c} strokeWidth="1.6" strokeLinejoin="round">
        <rect x="4" y="9" width="3.5" height="3" />
        <rect x="8.2" y="9" width="3.5" height="3" />
        <rect x="12.4" y="9" width="3.5" height="3" />
        <rect x="8.2" y="5.5" width="3.5" height="3" />
        <path d="M3 13h16c0 4-3 6.5-8 6.5S3 17 3 13z" fill={c} fillOpacity="0.18" />
      </svg>
    ),
  },
  AWS: {
    lightColor: '#D97706',
    darkColor: '#FBBF24',
    lightBg: 'rgba(217, 119, 6, 0.11)',
    darkBg: 'rgba(251, 191, 36, 0.15)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke={c} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6.5 14.5a3.5 3.5 0 0 1-.5-6.95A5.5 5.5 0 0 1 16.8 6.8 4 4 0 0 1 18 14.5" fill={c} fillOpacity="0.16" />
        <path d="M5 18c4.5 2.4 9.5 2.4 14 0" />
      </svg>
    ),
  },
  PostgreSQL: {
    lightColor: '#1D4ED8',
    darkColor: '#60A5FA',
    lightBg: 'rgba(29, 78, 216, 0.11)',
    darkBg: 'rgba(96, 165, 250, 0.15)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke={c} strokeWidth="1.7">
        <ellipse cx="12" cy="6" rx="7" ry="3" fill={c} fillOpacity="0.18" />
        <path d="M5 6v12c0 1.66 3.13 3 7 3s7-1.34 7-3V6" />
        <path d="M5 12c0 1.66 3.13 3 7 3s7-1.34 7-3" />
      </svg>
    ),
  },
  MongoDB: {
    lightColor: '#15803D',
    darkColor: '#4ADE80',
    lightBg: 'rgba(21, 128, 61, 0.11)',
    darkBg: 'rgba(74, 222, 128, 0.15)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3c3.8 4.2 5.2 7.8 4.2 12.2-.6 2.5-2.2 4.2-4.2 5.3-2-1.1-3.6-2.8-4.2-5.3C6.8 10.8 8.2 7.2 12 3z" fill={c} fillOpacity="0.22" />
        <path d="M12 9v12" />
      </svg>
    ),
  },
  'Tailwind CSS': {
    lightColor: '#0284C7',
    darkColor: '#38BDF8',
    lightBg: 'rgba(2, 132, 199, 0.11)',
    darkBg: 'rgba(56, 189, 248, 0.15)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 10c1.5-2.8 4-3.5 6.5-1.5 1.8 1.5 3.8 2 6-.5" />
        <path d="M6 16c1.5-2.8 4-3.5 6.5-1.5 1.8 1.5 3.8 2 6-.5" />
      </svg>
    ),
  },
  Figma: {
    lightColor: '#DB2777',
    darkColor: '#F472B6',
    lightBg: 'rgba(219, 39, 119, 0.11)',
    darkBg: 'rgba(244, 114, 182, 0.15)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke={c} strokeWidth="1.6">
        <rect x="7" y="3" width="5" height="6" rx="2.5" fill={c} fillOpacity="0.18" />
        <rect x="12" y="3" width="5" height="6" rx="2.5" />
        <rect x="7" y="9" width="5" height="6" rx="2.5" />
        <circle cx="14.5" cy="12" r="2.5" fill={c} fillOpacity="0.22" />
        <path d="M7 17.5A2.5 2.5 0 0 1 9.5 15H12v2.5a2.5 2.5 0 1 1-5 0z" />
      </svg>
    ),
  },
  Linux: {
    lightColor: '#CA8A04',
    darkColor: '#FACC15',
    lightBg: 'rgba(202, 138, 4, 0.11)',
    darkBg: 'rgba(250, 204, 21, 0.15)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke={c} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="16" rx="3" fill={c} fillOpacity="0.14" />
        <path d="M7.5 9.5l3 2.5-3 2.5" />
        <line x1="12.5" y1="14.5" x2="16.5" y2="14.5" />
      </svg>
    ),
  },
  GraphQL: {
    lightColor: '#DB2777',
    darkColor: '#F472B6',
    lightBg: 'rgba(219, 39, 119, 0.11)',
    darkBg: 'rgba(244, 114, 182, 0.15)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke={c} strokeWidth="1.6" strokeLinejoin="round">
        <polygon points="12 3 20 7.5 20 16.5 12 21 4 16.5 4 7.5" fill={c} fillOpacity="0.14" />
        <polygon points="12 4.5 19 16.5 5 16.5" />
      </svg>
    ),
  },
  'C++': {
    lightColor: '#1D4ED8',
    darkColor: '#60A5FA',
    lightBg: 'rgba(29, 78, 216, 0.11)',
    darkBg: 'rgba(96, 165, 250, 0.15)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
        <rect x="2.5" y="2.5" width="19" height="19" rx="4" fill={c} fillOpacity="0.18" stroke={c} strokeWidth="1.6" />
        <text x="12" y="15.8" textAnchor="middle" fontSize="8.5" fontWeight="800" fill={c} fontFamily="monospace">
          C++
        </text>
      </svg>
    ),
  },
  'HTML / CSS': {
    lightColor: '#EA580C',
    darkColor: '#FB923C',
    lightBg: 'rgba(234, 88, 12, 0.11)',
    darkBg: 'rgba(251, 146, 60, 0.15)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="8 7 3 12 8 17" />
        <polyline points="16 7 21 12 16 17" />
        <line x1="14" y1="5" x2="10" y2="19" />
      </svg>
    ),
  },
  'Spring Boot': {
    lightColor: '#15803D',
    darkColor: '#4ADE80',
    lightBg: 'rgba(21, 128, 61, 0.11)',
    darkBg: 'rgba(74, 222, 128, 0.15)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 17c1-7 6-11 14-12-1 8-5 13-12 14l-2-2z" fill={c} fillOpacity="0.2" />
        <path d="M5 17l6-6" />
      </svg>
    ),
  },
  Redis: {
    lightColor: '#DC2626',
    darkColor: '#F87171',
    lightBg: 'rgba(220, 38, 38, 0.11)',
    darkBg: 'rgba(248, 113, 113, 0.15)',
    renderIcon: (c) => (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke={c} strokeWidth="1.7" strokeLinejoin="round">
        <polygon points="12 4 21 8.5 12 13 3 8.5" fill={c} fillOpacity="0.2" />
        <path d="M3 12.5L12 17l9-4.5" />
        <path d="M3 16.5L12 21l9-4.5" />
      </svg>
    ),
  },
};

export const SKILL_ICON_PRESETS: string[] = Object.keys(SKILL_BRANDS);

const SKILL_BRANDS_LOWER: Record<string, SkillBrandMeta> = Object.fromEntries(
  Object.entries(SKILL_BRANDS).map(([k, v]) => [k.toLowerCase(), v]),
);

function isImageIconValue(val: string): boolean {
  const trimmed = val.trim();
  return (
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('./') ||
    trimmed.startsWith('/')
  );
}

interface SkillBrandBadgeProps {
  name: string;
  icon?: string;
  theme: ThemeMode;
  compact?: boolean;
}

export function SkillBrandBadge({
  name,
  icon,
  theme,
  compact = false,
}: SkillBrandBadgeProps) {
  const trimmedIcon = (icon || '').trim();
  const isCustomImage = Boolean(trimmedIcon && isImageIconValue(trimmedIcon));
  const presetBrand =
    trimmedIcon && !isCustomImage
      ? SKILL_BRANDS[trimmedIcon] || SKILL_BRANDS_LOWER[trimmedIcon.toLowerCase()]
      : undefined;
  const nameBrand = SKILL_BRANDS[name] || SKILL_BRANDS_LOWER[name.toLowerCase()];
  const brand = presetBrand || nameBrand;
  const isCustomSymbol = Boolean(trimmedIcon && !isCustomImage && !presetBrand);

  const isLight = theme === 'light';
  const color = brand ? (isLight ? brand.lightColor : brand.darkColor) : isLight ? '#0f766e' : '#2dd4bf';
  const iconBg = brand
    ? isLight
      ? brand.lightBg
      : brand.darkBg
    : isLight
      ? 'rgba(15, 118, 110, 0.1)'
      : 'rgba(45, 212, 191, 0.14)';

  return (
    <div
      className={`group inline-flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] transition-all duration-200 hover:-translate-y-0.5 ${
        compact ? 'px-2.5 py-1.5' : 'px-3 py-2'
      }`}
      style={{
        boxShadow: isLight ? '0 2px 8px rgba(15, 23, 42, 0.04)' : '0 2px 10px rgba(0, 0, 0, 0.25)',
      }}
    >
      <span
        className={`flex shrink-0 items-center justify-center overflow-hidden rounded-lg transition-transform duration-200 group-hover:scale-105 ${
          compact ? 'h-6 w-6' : 'h-7 w-7'
        }`}
        style={{ backgroundColor: iconBg }}
      >
        {isCustomImage ? (
          <img
            src={trimmedIcon}
            alt={name}
            className="h-4.5 w-4.5 rounded-sm object-contain"
          />
        ) : isCustomSymbol ? (
          <span className="text-sm leading-none" style={{ color }}>
            {trimmedIcon.slice(0, 4)}
          </span>
        ) : brand ? (
          brand.renderIcon(color)
        ) : (
          <span className="font-mono text-[10px] font-bold" style={{ color }}>
            {name.slice(0, 2).toUpperCase()}
          </span>
        )}
      </span>
      <span
        className={`font-medium tracking-tight text-[var(--ink)] ${
          compact ? 'text-[11px]' : 'text-xs'
        }`}
      >
        {name}
      </span>
      <span
        aria-hidden="true"
        className="ml-auto h-1.5 w-1.5 rounded-full opacity-75"
        style={{ backgroundColor: color }}
      />
    </div>
  );
}
