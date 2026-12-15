// Single source of truth for portfolio content. Copied verbatim from the
// original components — edit facts here, not inside section components.

export const profile = {
  name: 'R Shamganesh',
  shortName: 'Shamganesh',
  monogram: 'RS',
  roles: ['Software Developer', 'AI Builder', 'Hackathon Winner', 'SaaS Architect'],
  heroIntro:
    'Final year IT student at RMK Engineering College. I build scalable Software applications, AI systems, and mobile-ready products.',
  email: 'rshamganesh@gmail.com',
  phone: '+91 8217856602',
  phoneHref: 'tel:+918217856602',
  location: 'Bangalore, India',
  resume: '/resume.pdf',
};

export const socials = {
  github: { label: 'GitHub', value: 'github.com/confinedtitan', href: 'https://github.com/confinedtitan' },
  linkedin: {
    label: 'LinkedIn',
    value: 'linkedin.com/in/shamganesh-r-394969370',
    href: 'https://www.linkedin.com/in/shamganesh-r-394969370',
  },
};

export const navLinks = [
  { label: 'About', href: '#about' },
  { label: 'Experience', href: '#experience' },
  { label: 'Projects', href: '#projects' },
  { label: 'Skills', href: '#skills' },
  { label: 'Contact', href: '#contact' },
];

export const about = {
  headline: 'Building with purpose, shipping with precision.',
  paragraphs: [
    'Final-year B.Tech Information Technology student with hands-on experience in software development, web technologies, and building practical applications. Proficient in programming, application development, and working with modern frameworks, databases, and APIs. Experienced in collaborative project development, problem-solving, and exploring AI-driven solutions. Adaptable and eager to learn new technologies while contributing to real-world software solutions.',
    "I've built a PropTech SaaS platform for property management, CineTrack (a full-stack movie discovery platform with Spring Boot and React), a privacy-first AI adaptive learning system with end-to-end encryption, and a full-stack membership portal for a temple trust — complete with a custom Tamil phonetic input engine I built from scratch, zero dependencies and various other production-grade projects.",
  ],
  stats: [
    { number: '4+', label: 'Hackathon Teams Led' },
    { number: '1st', label: 'Place — Inter-College Tech Competition' },
    { number: '4+', label: 'Production Projects' },
    { number: '1', label: 'Internship' },
  ],
};

export const projectFilters = ['All', 'Full Stack', 'AI/ML'];

export const projects = [
  {
    id: 'cinetrack',
    title: 'CineTrack — Full-Stack Movie Platform',
    category: 'Full Stack',
    badge: 'Full Stack / Spring Boot',
    color: 'rose',
    stack: ['Java 17', 'Spring Boot 3', 'Spring Security (JWT)', 'PostgreSQL', 'React 18', 'Docker', 'TMDB API', 'Tailwind CSS'],
    description:
      'A full-stack movie discovery and tracking platform with an "OLED Cinema Glass & Ambient Neon" UI, compiled into a single deployable JAR and multi-stage Docker container serving both Spring Boot REST APIs and embedded React SPA.',
    bullets: [
      'Stateless JWT authentication with BCrypt password hashing and user-isolated data security',
      'Real-time movie discovery (Popular, Top Rated, Search) with live TMDB API integration',
      'Personal watchlist with live status indicators and parallel TMDB detail lookups with resilient fallbacks',
      'Interactive 1–5 star rating and review system with watch date tracking',
      'Multi-stage Docker packaging compiling React into Spring Boot static resources for zero-reverse-proxy deployment',
    ],
    github: 'https://github.com/confinedtitan/CineTrack.git',
    live: 'https://cinetrack.edainfront.in/',
  },
  {
    id: 'nestorix',
    title: 'Nestorix',
    category: 'Full Stack',
    badge: 'SaaS / Full Stack',
    color: 'cyan',
    stack: ['Django', 'Python', 'React Native', 'React', 'SQL'],
    description:
      'A full-stack PropTech SaaS platform where tenants raise digital maintenance requests and property owners manage contractor workflows.',
    bullets: [
      'Architected the full SaaS backend with Django REST Framework',
      'Built a cross-platform mobile app using React Native for tenant workflows',
      'Implemented structured request prioritization and contractor assignment logic',
      'Designed an owner dashboard for real-time workflow and status management',
    ],
    github: 'https://github.com/confinedtitan',
  },
  {
    id: 'ai-learning',
    title: 'FocusFlow',
    category: 'AI/ML',
    badge: 'AI / ML',
    color: 'purple',
    trophy: ' ₹10,000 Prize',
    stack: ['Next.js', 'Convex', 'Gemini API', 'Web Crypto'],
    description:
      'Built during a 24-hour hackathon at SSN Engineering College, this is a privacy-preserving adaptive learning system that personalizes content in real-time using LLM-driven transformations with zero plaintext storage.',
    bullets: [
      'Built E2EE data pipelines with client-side encryption using Web Crypto API',
      'Integrated Gemini API for intelligent, real-time content transformation',
      'Implemented anonymized analytics dashboard for aggregate attention trends',
      'Zero plaintext storage architecture — all user data encrypted at rest',
    ],
    github: 'https://github.com/confinedtitan/FocusFlow.git',
  },
  {
    id: 'kalingar-trust',
    title: 'Kalingar Trust Membership Portal',
    category: 'Full Stack',
    badge: 'Full Stack / SaaS',
    color: 'teal',
    stack: ['Django', 'React', 'Django REST Framework', 'SQLite', 'Python', 'Axios'],
    description:
      'A full-stack membership management system for a temple trust — replacing paper records with a role-based digital portal for member registration, payment tracking, and community content.',
    bullets: [
      'Role-based access: Admin and Member portals with token authentication',
      'Custom Tamil phonetic IME built from scratch — 300+ mapping entries, zero dependencies',
      'Atomic member creation handling User + Member + Children in a single transaction',
      'Automatic financial tracking: amount_due recomputed on every save',
      'Bilingual UI (English & Tamil) with instant language switching',
      'Single-command deployment — Django serves both API and compiled React frontend',
    ],
    github: 'https://github.com/confinedtitan/kalingar-portal.git',
  },
  {
    id: 'eduverse',
    title: 'EduVerse — College Management Platform',
    category: 'Full Stack',
    badge: 'Full Stack',
    color: 'orange',
    trophy: '🏆 1st Place — ₹10,000 Prize',
    stack: ['React 19', 'Node.js', 'Express.js', 'MySQL', 'Sequelize', 'JWT', 'Tailwind CSS v4', 'Twilio API'],
    description:
      'A comprehensive full-stack college management platform with dedicated portals for Students, Teachers, Admins, and Alumni — built as a team for an inter-college tech competition, winning 1st place and ₹10,000.',
    bullets: [
      '4 role-based portals: Student, Teacher, Admin, Alumni — each with dedicated dashboards',
      'JWT authentication with RBAC routing users to their specific portal securely',
      'Twilio WhatsApp API integration for automated student assignment reminders',
      '15+ interconnected MySQL tables with Sequelize ORM handling complex Many-to-Many relations',
      'Alumni job board, mentorship system, and real-time messaging UI',
      'Digital OD/Leave/Gate Pass request system with one-click teacher approvals',
    ],
    github: 'https://github.com/confinedtitan/Eduverse.git',
  },
];

export const experiences = [
  {
    id: 'edainfront',
    title: 'Full Stack Developer Intern',
    company: 'EDAINFRONT',
    type: 'Internship',
    date: 'Jun 2025 – Jul 2025',
    color: 'cyan',
    bullets: [
      'Built a tiered membership portal using React + Node.js/Python FastAPI for a charitable trust',
      'Delivered responsive registration, payment, and profile workflows (web + mobile)',
      'Improved backend API efficiency through optimized query handling and structured routing',
    ],
  },
  {
    id: 'hackathons',
    title: 'Hackathon Lead',
    company: 'Hackathon Experience',
    type: 'Hackathon Experience',
    date: '2024 – 2026',
    color: 'purple',
    bullets: [
      'Led 4+ cross-functional teams in national and institute-level hackathons',
      'Won ₹10,000 cash prize at Envision Hackathon (SSN Engineering College)',
      'Built a privacy-first AI adaptive learning platform that won first place',
    ],
  },
];

export const skillGroups = [
  { icon: '💻', title: 'Languages', skills: ['Java', 'Python'] },
  { icon: '⚛️', title: 'Frameworks', skills: ['Spring Boot', 'React', 'Node.js', 'Django', 'React Native', 'Next.js', 'FastAPI'] },
  { icon: '🛠️', title: 'Tools & DevOps', skills: ['Docker', 'Git', 'Maven', 'Postman', 'VS Code', 'Android Studio', 'Figma'] },
  { icon: '🗄️', title: 'Database', skills: ['SQL', 'Firebase', 'PostgreSQL'] },
  { icon: '🌐', title: 'Spoken Languages', skills: ['English', 'Tamil', 'Hindi', 'Kannada', 'Telugu'] },
];

export const leadership = {
  title: 'Vice Chair – IEEE Consumer Technology Society (CTS)',
  org: 'Student Chapter',
  period: '2024 – Present',
  description:
    'Supported planning and execution of technical events and workshops for student members. Contributed to building a thriving engineering community focused on emerging technologies in consumer electronics and digital innovations.',
  tags: ['IEEE Member', 'Event Planning', 'Student Leadership'],
};

export const education = [
  {
    degree: 'B.Tech Information Technology',
    institution: 'RMK Engineering College',
    location: 'Kavaraipettai',
    period: '2023 – 2027',
    score: 'CGPA: 7.04 (until 7th sem)',
    current: true,
  },
  {
    degree: 'Class 12 – CBSE',
    institution: 'Ryan International School',
    location: 'Bangalore',
    period: '2022 – 2023',
    score: '60.06%',
    current: false,
  },
  {
    degree: 'Class 10 – CBSE',
    institution: 'Sri Chaitanya Techno School',
    location: 'Bangalore',
    period: '2020 – 2021',
    score: '77.40%',
    current: false,
  },
];

export const contact = {
  heading: "Let's build something together.",
  blurb:
    "Open to internships, freelance projects, and collaborations. Whether you have a project in mind or just want to say hi, I'd love to hear from you!",
};
