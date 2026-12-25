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
