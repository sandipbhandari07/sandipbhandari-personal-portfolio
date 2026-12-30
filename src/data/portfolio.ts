export type TheaterZoneId =
  | 'lobby'
  | 'about'
  | 'skills'
  | 'projects'
  | 'experience'
  | 'contact';

export interface ProjectItem {
  id: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  category: string;
  period: string;
  summary: string;
  description: string;
  technologies: string[];
  highlights: string[];
  accentDark: string;
  accentLight: string;
  featured: boolean;
  liveUrl?: string;
  githubUrl?: string;
}

export interface SkillGroup {
  name: string;
  description: string;
  skills: string[];
  /** Optional custom icon per skill title: built-in icon preset name, emoji/symbol, or image URL / uploaded data URL */
  skillIcons?: Record<string, string>;
}

export interface TimelineEntry {
  id: string;
  kind: 'Work' | 'Internship' | 'Education' | 'Certification' | 'Achievement';
  title: string;
  organization: string;
  location?: string;
  period: string;
  subtitle?: string;
  current?: boolean;
  highlights?: string[];
}

export interface LiveAppItem {
  id: string;
  name: string;
  tagline: string;
  description: string;
  platform: 'Android' | 'iOS' | 'Android & iOS' | 'Web';
  status: 'Live' | 'Beta' | 'Coming Soon';
  version?: string;
  playStoreUrl?: string;
  appStoreUrl?: string;
  liveUrl?: string;
  accentColor?: string;
}

export type PlayAppPhase = 'live' | 'testing' | 'production';
export type PlayAppDemoType = 'none' | 'interactive' | 'web' | 'barista';

export interface ConsoleDeveloper {
  id: string;
  name: string;
  role: string;
  shortInfo: string;
  photoUrl: string;
  websiteUrl: string;
  isOwner?: boolean;
}

export interface PlayConsoleProfile {
  developerName: string;
  developerId: string;
  playStoreDevUrl: string;
  tagline: string;
  bio: string;
  logoUrl: string;
  bannerUrl: string;
  contactEmail: string;
  secondaryEmail?: string;
  websiteUrl: string;
  developers?: ConsoleDeveloper[];
  updatedAt?: string;
}

export interface PlayConsoleApp {
  id: string;
  slug: string;
  title: string;
  phase: PlayAppPhase;
  shortDescription: string;
  longDescription: string;
  logoUrl: string;
  bannerUrl: string;
  screenshots: string[];
  category: string;
  platform: string;
  version: string;
  packageName: string;
  developedBy?: string;
  contentRating: string;
  priceLabel: string;
  features: string[];
  releaseNotes: string;
  playStoreUrl: string;
  appStoreUrl: string;
  liveUrl: string;
  demoType?: PlayAppDemoType;
  demoUrl?: string;
  showInSimpleView?: boolean;
  privacyNote: string;
  accentColor: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export const DEFAULT_PLAY_CONSOLE_PROFILE: PlayConsoleProfile = {
  developerName: 'SampadyaX',
  developerId: '5195615692170524069',
  playStoreDevUrl: 'https://play.google.com/store/apps/dev?id=5195615692170524069',
  tagline: 'Family-Friendly, Problem-Solving Apps Built for Everyday Impact — Free & Non-Commercial',
  bio: 'SampadyaX is an independent Google Play developer studio led by Sandip Bhandari. We craft clean, reliable, problem-solving mobile applications with zero intention of monetizing users — completely free of vulgar content, discrimination, or invasive tracking.',
  logoUrl: './images/sampadyax-logo.jpg',
  bannerUrl: './images/sampadyax-banner.jpg',
  contactEmail: 'bhandarisandip882@gmail.com',
  secondaryEmail: 'dipnas882@gmail.com',
  websiteUrl: 'https://sandipbhandari07.com.np/',
  developers: [
    {
      id: 'sandip-bhandari',
      name: 'Sandip Bhandari',
      role: 'Founder & Developer',
      shortInfo:
        'Main owner and lead developer of SampadyaX. Android, Flutter & REST API engineer building offline-first, family-friendly problem-solving apps.',
      photoUrl: './assets/sandip-bhandari.jpg',
      websiteUrl: 'https://sandipbhandari07.com.np/',
      isOwner: true,
    },
    {
      id: 'noyal-nakarmi',
      name: 'Noyal Nakarmi',
      role: 'Contributor & Developer',
      shortInfo:
        'Front-end web developer and studio contributor collaborating on SampadyaX user interfaces, web experiences, and app ecosystem polish.',
      photoUrl: '',
      websiteUrl: 'https://noyalnakarmi.com.np/',
      isOwner: false,
    },
  ],
};

export const DEFAULT_PLAY_CONSOLE_APPS: PlayConsoleApp[] = [
  {
    id: 'barista-academy',
    slug: 'barista-academy',
    title: 'Barista Academy',
    phase: 'production',
    shortDescription:
      'Master barista skills 100% offline: 13 modules, 64 recipes, AI Coach & quizzes.',
    longDescription: `Learn Coffee. Master Skills — 100% Offline.

Barista Academy is a complete, professional digital coffee training academy designed to take you from complete beginner to confident specialty barista. Study structured modules, brew 64 standardized café recipes, dial in espresso with precision calculators, practice with 105+ exam questions, and chat with a built-in Offline AI Barista Coach — all with zero login, zero ads, and zero internet required.

WHY BARISTA ACADEMY?
Every lesson, recipe, illustration, calculator, quiz, flashcard, and AI Coach response works anywhere without Wi-Fi or mobile data. Open the app and start learning immediately with no locked content, distraction-free Light & Dark modes, and smooth performance across Android devices.

13 COMPLETE BARISTA TRAINING MODULES
1. Introduction to Coffee — History, origins, coffee belt, cherry anatomy, processing & third-wave coffee
2. Coffee Beans & Varieties — Arabica, Robusta, Liberica, Excelsa, grading, defects & storage
3. Coffee Roasting Science — Light to dark roasts, Maillard reaction, first/second crack & roast curves
4. Coffee Grinding Mastery — Flat vs conical burrs, micron sizing, calibration, retention & dialing in
5. Espresso Fundamentals — Machine components, extraction variables, dose, yield, WDT, channeling & crema
6. Espresso Machines & Equipment — Commercial/home machines plus 12 hands-on equipment guides
7. Milk Science & Steaming — Proteins, fats, stretching vs texturing, microfoam & oat/soy/almond milk
8. Latte Art Studio — Step-by-step pour guides for Heart, Rosetta, Tulip, Swan, Stacked Tulip & more
9. Coffee Menu & 64 Café Recipes — Standardized hot espresso, iced drinks, cold brew, frappés & scalable measurements
10. Manual Brewing Methods — V60, Chemex, AeroPress, French Press, Moka Pot, Siphon, Turkish & Batch Brew
11. Coffee Tasting & Sensory Skills — Cupping protocols, aroma, acidity, body & interactive Flavour Wheel
12. Café Operations & Workflow — Opening/closing routines, hygiene, food safety & customer service
13. Coffee Water & Extraction Science — Hardness, alkalinity, TDS, extraction yield & troubleshooting

BUILT-IN OFFLINE AI BARISTA COACH
Have a quick question behind the bar? Ask the built-in Offline AI Coach anything about café recipes, espresso troubleshooting, milk temperatures, equipment, or live brew-ratio math — and receive simple, clear answers paired with helpful visual figures, completely offline.

INTERACTIVE QUIZ ENGINE, TOOLS & LOCAL PROGRESS
Practice across 15 quiz categories, 5 exam modes, 105+ interactive questions, and 64 spaced-repetition flashcards. Dial in every shot with 7 precision barista tools (Espresso Calculator, Brew Ratio Calculator, Milk Pitching Calculator, Grind Size Guide, Troubleshooting Assistant, Unit Converter, and Multi-Mode Barista Timer) while tracking streaks, 8 achievement badges, study notes, and portable JSON backups locally on your device.`,
    logoUrl: './images/apps/barista-academy/logo.png',
    bannerUrl: './images/apps/barista-academy/banner.png',
    screenshots: [
      './images/apps/barista-academy/screen-01.png',
      './images/apps/barista-academy/screen-02.png',
      './images/apps/barista-academy/screen-03.png',
      './images/apps/barista-academy/screen-04.png',
      './images/apps/barista-academy/screen-05.png',
      './images/apps/barista-academy/screen-06.png',
    ],
    category: 'Education',
    platform: 'Android',
    version: '1.0.0',
    packageName: 'com.baristaacademy.barista_academy',
    developedBy: 'Sandip Bhandari',
    contentRating: 'Everyone · Family Friendly',
    priceLabel: 'Free · Non-Commercial',
    features: [
      '100% Offline-First with zero login, zero ads, and zero locked content',
      '13 structured Barista Training Modules & 27 interactive lessons',
      '64 standardized hot, iced, cold brew & blended café recipes with scaling',
      'Built-in Offline AI Barista Coach with visual diagrams & brew-ratio math',
      '15 quiz categories (105+ questions) across 5 exam modes + 64 flashcards',
      '7 precision barista tools: Espresso, Brew Ratio & Milk calculators + timers',
      'Interactive Coffee Troubleshooting Assistant & Grind Size Visual Guide',
      'Local SQLite progress tracking, 8 achievement badges & JSON backup/restore',
    ],
    releaseNotes: `Initial v1.0.0 Production Track build of Barista Academy:
• 13 complete barista training modules & 27 interactive lessons
• 64 standardized specialty café recipes with scalable calculators
• Built-in 100% offline AI Barista Coach with visual figures
• 15 quiz categories (105+ questions), 5 exam modes & 64 spaced-repetition flashcards
• 7 precision barista tools (Espresso, Brew Ratio & Milk Calculators, Timers, Grind Guide & Troubleshooting)
• Clean Light Mode & Dark Mode with local progress tracking & JSON backup/restore`,
    playStoreUrl: '',
    appStoreUrl: '',
    liveUrl: 'https://github.com/sandipbhandari07/barista-academy',
    demoType: 'barista',
    demoUrl: '',
    showInSimpleView: true,
    privacyNote: '',
    accentColor: '#c68b59',
    order: 0,
    createdAt: '2026-12-30T00:00:00.000Z',
    updatedAt: '2026-12-30T00:00:00.000Z',
  },
  {
    id: 'paisapal',
    slug: 'paisapal',
    title: 'PaisaPal',
    phase: 'testing',
    shortDescription:
      '100% offline-first personal finance app built for Nepal — dual BS & AD calendars, Nepali bank & e-wallet SMS parsing, category budgets, biometric vault lock, and encrypted local backups.',
    longDescription: `Track Every Rupee. Own Your Privacy.

PaisaPal is a complete, 100% offline-first personal finance and expense tracking application built specifically for Nepal — supporting both Bikram Sambat (BS) and Gregorian (AD) calendars, Nepali bank & e-wallet alert parsing, visual analytics, biometric vault lock, and encrypted local backups with zero login, zero cloud servers, and zero telemetry.

DUAL BIKRAM SAMBAT (BS) & GREGORIAN (AD) CALENDARS
Switch seamlessly between Nepali Bikram Sambat (BS) and Gregorian (AD) calendars across every dashboard total, monthly budget cycle, trend chart, and ledger row — with exact integer paisa accounting (100 paisa = NPR 1) so totals never suffer floating-point drift.

NEPALI BANK & E-WALLET SMART SMS PARSING
Automatically parse transaction alerts from Nepali commercial banks and popular digital wallets (eSewa, Khalti, IME Pay, PrabhuPay, connectIPS) directly on your phone. A strict 100% OTP/MPIN Privacy Gate automatically rejects login codes and sensitive messages before they ever touch storage, while a built-in Rule Trainer lets you add custom rules for local cooperatives and merchants.

ZERO CLOUD · BIOMETRIC VAULT & ENCRYPTED BACKUPS
Every transaction stays strictly on your device in local SQLite storage. Protect your ledger with a salted PBKDF2-HMAC-SHA256 PIN and Fingerprint/Face Unlock, export dual-date RFC 4180 CSV spreadsheets, or create passphrase-encrypted ChaCha20 + HMAC-SHA256 backups anytime.

CORE MODULES & SCREENS
1. Overview Dashboard — Instant BS | AD switcher, month stepper, Net Cashflow hero card, savings rate %, excluded self-transfers, quick actions & recent activity
2. Cashflow Analytics & Charts — Interactive 6-month Gain vs. Expenditure trend bars, Category Donut chart, Payment Channel comparison & Top Merchants ranking
3. Searchable Transaction Ledger — Chronological dual-date ledger with instant search across merchants, accounts, categories & notes plus inline editing
4. Vaults & Monthly Budgets — Unified account manager for Nepali banks, e-wallets & cash paired with BS/AD monthly budgets and 80% / 100% alert thresholds
5. SMS & E-Wallet Sync + Rule Trainer — Chunked historical inbox scanner (1,000–5,000+ SMS), live alert ingestion, strict OTP privacy filter & custom bank rule trainer
6. Security, Export & Encrypted Backup — Light & Dark mode, salted PBKDF2 PIN + Biometric lock with cooldown, dual AD/BS CSV export & ChaCha20 encrypted backup/restore`,
    logoUrl: './images/apps/paisapal/logo.png',
    bannerUrl: './images/apps/paisapal/banner.png',
    screenshots: [
      './images/apps/paisapal/screen-1.png',
      './images/apps/paisapal/screen-2.png',
      './images/apps/paisapal/screen-3.png',
      './images/apps/paisapal/screen-4.png',
      './images/apps/paisapal/screen-5.png',
      './images/apps/paisapal/screen-6.png',
    ],
    category: 'Finance',
    platform: 'Android & iOS (Expo / React Native)',
    version: '1.0.0',
    packageName: 'com.paisapal.finance',
    developedBy: 'Noyal Nakarmi',
    contentRating: 'Everyone · Family Friendly',
    priceLabel: 'Free · Non-Commercial',
    features: [
      '100% offline-first SQLite vault — zero login, zero cloud servers, zero ads',
      'Instant Bikram Sambat (BS) & Gregorian (AD) dual calendar switching everywhere',
      'On-device Nepali bank & e-wallet SMS parser (eSewa, Khalti, IME Pay, connectIPS)',
      'Strict 100% OTP / MPIN Privacy Gate rejects sensitive codes automatically',
      'Exact integer paisa accounting with automatic self-transfer exclusion',
      '6-month cashflow trend bars, category donut charts & top merchant analytics',
      'BS/AD monthly category budgets with 80% and 100% threshold alerts',
      'Salted PBKDF2 PIN + Biometric lock, RFC 4180 CSV export & ChaCha20 encrypted backups',
    ],
    releaseNotes: `v1.0.0 Closed Testing Build of PaisaPal (by Noyal Nakarmi):
• Complete offline-first personal finance engine built for Nepal with BS & AD calendar support
• Smart on-device SMS/notification parser for Nepali commercial banks & e-wallets with 100% OTP privacy filtering
• Interactive cashflow trend charts, category donut breakdown, channel comparisons & top merchants
• Monthly category budgets with 80% / 100% spending alerts & unified Bank / Wallet / Cash vaults
• Salted PBKDF2 PIN + Fingerprint/Face ID vault lock, dual-date CSV export & ChaCha20 encrypted local backups
• Verified with 120 automated unit & performance tests across crypto, BS/AD round-trips & SMS corpus parsing`,
    playStoreUrl: '',
    appStoreUrl: '',
    liveUrl: 'https://github.com/Noyal080/paisal-pal',
    demoType: 'interactive',
    demoUrl: '',
    showInSimpleView: false,
    privacyNote: '',
    accentColor: '#0f766e',
    order: 1,
    createdAt: '2026-12-30T00:00:00.000Z',
    updatedAt: '2026-12-30T00:00:00.000Z',
  },
];

export interface CvRecord {
  id: string;
  label: string;
  filename: string;
  sizeLabel: string;
  uploadedAt: string;
  active: boolean;
  dataUrl?: string;
  externalUrl?: string;
  notes?: string;
}

export interface PortfolioProfile {
  name: string;
  title: string;
  shortIntro: string;
  focus: string;
  location: string;
  countryTag: string;
  email: string;
  phone: string;
  website: string;
  photoUrl: string;
  activeCvId?: string;
  cvUrl: string;
  cvFilename: string;
  cvSizeLabel: string;
  available: boolean;
  availabilityText: string;
}

export interface PortfolioData {
  profile: PortfolioProfile;
  about: {
    headline: string;
    intro: string;
    philosophy: string;
    goals: string;
    pillars: Array<{ label: string; text: string }>;
    strengths: string[];
  };
  skillGroups: SkillGroup[];
  projects: ProjectItem[];
  timeline: TimelineEntry[];
  liveApps: LiveAppItem[];
  updatedAt?: string;
}

export const PORTFOLIO: PortfolioData = {
  profile: {
    name: 'Sandip Bhandari',
    title: 'Android & REST API Developer',
    shortIntro:
      'Building reliable Flutter mobile apps and scalable REST APIs — delivering complete eCommerce, CRM, and public service platforms.',
    focus: 'Flutter · Android · Dart · Java · REST APIs · Django · Laravel',
    location: 'Kathmandu, Nepal',
    countryTag: 'NEPAL',
    email: 'bhandarisandip882@gmail.com',
    phone: '+977 9860311353',
    website: 'https://sandipbhandari07.com.np/',
    photoUrl: './assets/sandip-bhandari.jpg',
    activeCvId: '',
    cvUrl: './assets/Sandip-Bhandari-CV.pdf',
    cvFilename: 'Sandip-Bhandari-CV.pdf',
    cvSizeLabel: '141 KB · PDF',
    available: true,
    availabilityText: 'Open to Software Engineering Opportunities',
  },

  about: {
    headline: 'Engineering reliable mobile & backend software.',
    intro:
      'Bachelor of Computer Application (BCA) graduate from Kathmandu BernHardt College (Tribhuvan University), currently working as an Android & REST API Developer at BlackBoard Nepal Pvt. Ltd.',
    philosophy:
      'I build clean, scalable, reusable software that pairs thoughtful mobile interfaces with dependable backends — focusing on performance, security, and real-world usability.',
    goals:
      'Continue shipping impactful mobile and full-stack products — from emergency safety platforms to enterprise CRM and eCommerce systems.',
    pillars: [
      {
        label: 'Focus',
        text: 'Flutter mobile apps, eCommerce admin systems, CRM apps, and RESTful APIs.',
      },
      {
        label: 'Approach',
        text: 'Clean architecture, responsive UI, secure data handling, and offline reliability.',
      },
      {
        label: 'Strengths',
        text: 'Problem Solving · Agile Teamwork · Leadership · Clear Communication',
      },
    ],
    strengths: [
      'Team Collaboration',
      'Problem Solving',
      'Communication',
      'Time Management',
      'Leadership',
      'Adaptability',
      'Critical Thinking',
      'Agile Teamwork',
    ],
  },

  skillGroups: [
    {
      name: 'Languages',
      description: 'Core languages for mobile, backend, and databases.',
      skills: ['Dart', 'Java', 'JavaScript', 'PHP', 'SQL', 'XML'],
    },
    {
      name: 'Frameworks & Backend',
      description: 'Cross-platform mobile, APIs, and web stacks.',
      skills: ['Flutter', 'REST API', 'Django', 'Laravel', 'Firebase', 'MySQL', 'WordPress'],
    },
    {
      name: 'Developer Tools',
      description: 'Daily IDEs, API testing, version control, and design.',
      skills: [
        'Android Studio',
        'VS Code',
        'Git',
        'GitHub',
        'Postman',
        'Firebase Console',
        'Draw.io',
        'XAMPP',
      ],
    },
    {
      name: 'Professional Skills',
      description: 'Teamwork and delivery across engineering teams.',
      skills: [
        'Team Collaboration',
        'Problem Solving',
        'Communication',
        'Leadership',
        'Time Management',
        'Agile Teamwork',
      ],
    },
  ] as SkillGroup[],

  projects: [
    {
      id: 'suraksha',
      title: 'Suraksha — Smart Safety & Local Help',
      shortTitle: 'Suraksha',
      subtitle: 'Emergency Response & Public Safety Mobile App',
      category: 'Mobile App',
      period: 'DEC 2025 — PRESENT',
      summary:
        'Nepal-focused Flutter emergency app featuring real-time GPS SOS alerts via SMS and calls, offline maps, and a dual BS/AD calendar.',
      description:
        'Comprehensive emergency response and public safety mobile application focused on improving accessibility and rapid assistance in rural and disaster-prone areas of Nepal. Integrates real-time SOS alerts with GPS location sharing via SMS and phone calls, offline map support, nearby local help discovery, disaster preparedness guides, and an integrated dual calendar (BS & AD).',
      technologies: ['Flutter', 'Dart', 'GPS SOS', 'Offline Maps', 'REST API'],
      highlights: [
        'Real-time SOS emergency alerts with automated GPS location sharing via SMS and calls',
        'Offline map support and disaster preparedness guides for low-connectivity regions',
        'Nearby emergency service discovery with integrated Bikram Sambat (BS) & AD calendar',
      ],
      accentDark: '#2dd4bf',
      accentLight: '#0f766e',
      featured: true,
    },
    {
      id: 'gtbs',
      title: 'Gamers Trading Buy Sell (GTBS)',
      shortTitle: 'GTBS Marketplace',
      subtitle: 'Secure Android Gaming E-Commerce Platform',
      category: 'E-Commerce',
      period: 'JUL 2022 — SEP 2022',
      summary:
        'Android gaming marketplace built with Java, XML, Firebase, and AES encryption featuring customer and admin commerce modules.',
      description:
        'Led development of the GTBS gaming marketplace application at Tribhuvan University. Designed both user and admin modules, integrated secure authentication and AES encryption for digital transactions, and built real-time product management, cart workflows, and buyer-seller interactions.',
      technologies: ['Java', 'Android', 'XML', 'Firebase', 'AES Encryption'],
      highlights: [
        'Designed customer marketplace flows and administrative inventory/order modules',
        'Secured digital transactions with AES encryption and Firebase Authentication',
        'Real-time catalog updates, cart management, and live user interactions',
      ],
      accentDark: '#f5a623',
      accentLight: '#b45309',
      featured: true,
    },
    {
      id: 'kid-learning-game',
      title: 'Kid Learning Game Android App',
      shortTitle: 'Kid Learning App',
      subtitle: 'Offline Interactive Early-Learning App',
      category: 'Mobile App',
      period: 'MAY 2023 — JUL 2023',
      summary:
        'Offline Java Android app helping children learn alphabets, numbers, fruits, and drawing through interactive visuals and audio.',
      description:
        'Java-based Android application created for children to learn alphabets, numbers, fruits, and foundational knowledge through interactive visuals, audio pronunciations, and freehand drawing. Built to work 100% offline on everyday Android devices.',
      technologies: ['Java', 'Android', 'XML', 'Audio Media', 'Canvas'],
      highlights: [
        'Interactive modules for alphabets, numbers, fruits, and early-learning fundamentals',
        'Combines audio pronunciations, colorful visuals, and a freehand drawing canvas',
        'Works completely offline without requiring internet access',
      ],
      accentDark: '#38bdf8',
      accentLight: '#0369a1',
      featured: true,
    },
    {
      id: 'gamemartz',
      title: 'GameMartz Gaming Storefront',
      shortTitle: 'GameMartz',
      subtitle: 'Gaming & E-Commerce Web Platform',
      category: 'Web Platform',
      period: 'BCA PROJECT',
      summary:
        'WordPress-based gaming and e-commerce website created during BCA studies at Kathmandu BernHardt College.',
      description:
        'WordPress-based gaming and e-commerce storefront developed as part of the Bachelor of Computer Application program at Kathmandu BernHardt College, delivering structured gaming catalogs, product browsing, and online ordering.',
      technologies: ['WordPress', 'PHP', 'MySQL', 'E-Commerce'],
      highlights: [
        'Structured catalog tailored for gaming hardware and accessories',
        'End-to-end e-commerce browsing and order management workflow',
      ],
      accentDark: '#a78bfa',
      accentLight: '#6d28d9',
      featured: false,
    },
    {
      id: 'caveescape',
      title: 'CaveEscape Web Game',
      shortTitle: 'CaveEscape',
      subtitle: 'Interactive Browser Arcade Game',
      category: 'Web Platform',
      period: 'BCA PROJECT',
      summary:
        'Interactive browser-based game engineered with JavaScript, HTML5, and CSS3 during BCA studies.',
      description:
        'CaveEscape is a web-based interactive game built at Kathmandu BernHardt College, exploring browser game loops, collision handling, and responsive controls.',
      technologies: ['JavaScript', 'HTML5', 'CSS3'],
      highlights: [
        'Responsive keyboard controls and interactive game loop built with core web technologies',
      ],
      accentDark: '#fb7185',
      accentLight: '#be123c',
      featured: false,
    },
  ] as ProjectItem[],

  timeline: [
    {
      id: 'blackboard',
      kind: 'Work',
      title: 'Android & REST API Developer',
      organization: 'BlackBoard Nepal Pvt. Ltd.',
      location: 'Kathmandu',
      period: 'JUL 2024 — PRESENT',
      current: true,
      highlights: [
        'Built and deployed Flutter mobile apps including eCommerce and government service platforms.',
        'Engineered a full eCommerce admin system for products, categories, orders, and users.',
        'Collaborated across teams to deliver clean, scalable, high-performance code.',
      ],
    },
    {
      id: 'anoop',
      kind: 'Work',
      title: 'Mobile App Developer (Part-Time)',
      organization: 'Anoop Innovations Pvt. Ltd.',
      location: 'Kathmandu',
      period: 'APR 2025 — JUN 2025',
      highlights: [
        'Developed CRM Flutter mobile apps for user management, lead tracking, and client workflows.',
        'Implemented real-time dashboard modules with seamless backend API integration.',
      ],
    },
    {
      id: 'corpola',
      kind: 'Internship',
      title: 'Django Developer Intern',
      organization: 'Corpola Tech',
      location: 'Kathmandu',
      period: 'APR 2023 — JUL 2023',
      highlights: [
        'Developed scalable Django web applications, RESTful APIs, and authentication systems.',
        'Designed relational schemas, migrations, and optimized queries with Django ORM.',
      ],
    },
    {
      id: 'lafugo',
      kind: 'Internship',
      title: 'IT Engineer Intern',
      organization: 'Lafugo Corporation',
      location: 'Tokyo, Japan',
      period: 'FEB 2023 — MAR 2023',
      highlights: [
        'Supported senior executives with scheduling, correspondence, and reporting.',
        'Assisted in planning and coordinating corporate events and client meetings.',
      ],
    },
    {
      id: 'bca',
      kind: 'Education',
      title: 'Bachelor of Computer Application (BCA)',
      organization: 'Kathmandu BernHardt College',
      location: 'Kathmandu',
      period: '2019 — 2024',
      subtitle: 'Tribhuvan University',
      highlights: [
        'Coursework: Data Structures, DBMS, Operating Systems, Computer Networks, Software Engineering, Web Technology',
      ],
    },
    {
      id: 'plus2',
      kind: 'Education',
      title: 'Higher Secondary Education (+2)',
      organization: 'Kathmandu BernHardt Secondary School',
      period: '2016 — 2018',
      subtitle: 'National Examinations Board',
    },
    {
      id: 'slc',
      kind: 'Education',
      title: 'School Leaving Certificate (SLC)',
      organization: "Bright Angels' English School",
      period: '2016',
    },
    {
      id: 'cert-graphic',
      kind: 'Certification',
      title: 'Graphic Design Essentials Certification',
      organization: 'Certification',
      period: 'APR 2026',
    },
    {
      id: 'cert-office',
      kind: 'Certification',
      title: 'Diploma in Office Package',
      organization: 'Nepal E-Net Educational Institute Pvt. Ltd.',
      period: 'JUL 2016',
    },
    {
      id: 'cert-taekwondo',
      kind: 'Certification',
      title: 'Black Belt 1st Poom Certification',
      organization: 'Nepal Taekwondo Association',
      period: 'MAY 2014',
    },
    {
      id: 'ach-valorant',
      kind: 'Achievement',
      title: 'Winner & Organizer — Valorant Competition',
      organization: 'Kathmandu BernHardt College',
      period: 'MAR 2023',
    },
    {
      id: 'ach-tug',
      kind: 'Achievement',
      title: 'Runner-Up — Tug of War Competition',
      organization: 'Kathmandu BernHardt College',
      period: 'MAR 2023',
    },
    {
      id: 'ach-futsal',
      kind: 'Achievement',
      title: 'Runner-Up — Futsal Competition',
      organization: 'Kathmandu BernHardt College',
      period: 'MAR 2023',
    },
    {
      id: 'ach-marathon',
      kind: 'Achievement',
      title: 'Certificate of Achievement — COAS Open Marathon',
      organization: 'COAS Open Marathon & Run for Fun',
      period: 'MAR 2016',
    },
  ] as TimelineEntry[],

  liveApps: [] as LiveAppItem[],
};
