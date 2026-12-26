import buildbidHomeImg from '../images/buildbid/01-home.webp'
import buildbidQuotesImg from '../images/buildbid/05-compare-quotes.webp'
import gatepassCalendarImg from '../images/gatepass/03-gatepass-calendar-clean.webp'
import gatepassLoginImg from '../images/gatepass/01-gatepass-login.jpg'
import gatepassScannerImg from '../images/gatepass/02-gatepass-qr-scanner.jpg'
import hradDashboardImg from '../images/hrad/02-hrad-admin-dashboard.png'
import hradLoginImg from '../images/hrad/01-hrad-login.webp'
import hradTicketImg from '../images/hrad/03-hrad-submit-ticket.png'
import insectraAppImg from '../images/insectra-app/00-app-cardmaker-square.webp'
import insectraLiveHeroImg from '../images/insectra-web/00-live-hero-final.jpg'
import insectraMapImg from '../images/insectra-web/03-expert-portal-map.webp'
import insectraSplashImg from '../images/insectra-web/00-brand-splash.jpg'
import howconnectGroupImg from '../images/web/howconnect-group.jpg'
import howconnectSystemImg from '../images/web/howconnect-system.jpg'
import insectraAgriImg from '../images/web/insectra-agri.jpg'
import insectraDefendedImg from '../images/web/insectra-defended.jpg'
import insectraEntomologistImg from '../images/web/insectra-entomologist.jpg'
import insectraFarmImg from '../images/web/insectra-farm.jpg'
import insectraFarmerImg from '../images/web/insectra-farmer.jpg'
import { DeckCardItem, SideWorkItem } from './types'

export const PROJECT_CARDS: DeckCardItem[] = [
  {
    id: 'buildbid',
    category: 'projects',
    ygoFrame: 'trap',
    ygoSubHeader: '[Continuous Trap Card]',
    ygoTypeLine: 'Continuous Trap Card',
    ygoSetCode: 'PROJ-001',
    typeTag: 'Trap Card',
    title: 'BuildBid',
    subtitle: 'thebuildbid.com',
    cardEffect:
      'Sealed-bid construction marketplace (thebuildbid.com) connecting contractors and suppliers directly, keeping rival quotes and private business contacts locked inside PostgreSQL RLS.',
    visualKind: 'logo',
    imageSrc: '/assets/cards/buildbid-logo.webp',
    previewImages: [
      { src: buildbidHomeImg, label: 'Role Gateway' },
      { src: buildbidQuotesImg, label: 'Compare Quotes' },
    ],
    period: 'June – August 2026',
    roleOrIssuer: 'Lead UI/UX & Full-Stack Developer',
    metricBadge: 'Live Pilot',
    missionEdge:
      'Eliminates bid leaks and middleman markups by enforcing sealed-bid secrecy and PII masking inside PostgreSQL RLS instead of trusting frontend checks.',
    stack: [
      'Next.js 16',
      'React 19',
      'TypeScript',
      'Tailwind v4',
      'Supabase (Postgres / RLS)',
      'Leaflet + PSGC',
      'SheetJS',
      'Claude Vision',
      'Vercel',
      'Vitest + GitHub Actions',
    ],
    details: {
      headingA: 'Why We Built It',
      bodyA:
        'Contractors lose real margin to middlemen and messy back-and-forth quotes, while open bidding exposes rival supplier prices and private business numbers.',
      headingB: 'How It Works',
      bodyB:
        'Built with Next.js 16, TypeScript, and Supabase PostgreSQL. Instead of trusting frontend checks, sealed-bid secrecy, split awards, and PII guards sit directly inside SQL Row Level Security policies verified by automated probe scripts.',
      bullets: [
        'Shipped from initial architecture through live pilot deployment on Vercel',
        'Leaflet + Philippine PSGC supplier geolocation proximity search',
        'Excel/CSV BOQ bulk import (SheetJS) & Claude Vision BOQ extraction',
        'GitHub Actions CI running ESLint, tsc --noEmit, Vitest quote tests, and build verification',
      ],
    },
    links: [
      { label: 'thebuildbid.com', url: 'https://thebuildbid.com', kind: 'live' },
      { label: 'GitHub', url: 'https://github.com/MichaelHans32116/BuildBid', kind: 'github' },
    ],
  },
  {
    id: 'insectra',
    category: 'projects',
    ygoFrame: 'trap',
    ygoSubHeader: '[Counter Trap Card]',
    ygoTypeLine: 'Counter Trap Card',
    ygoSetCode: 'PROJ-002',
    typeTag: 'Trap Card',
    title: 'InsecTra',
    subtitle: 'insectra.app',
    cardEffect:
      'Solar-powered Raspberry Pi trap running YOLO11 computer vision to count melon fruit flies in the field and stream telemetry to AWS EC2, ALB, Auto Scaling, RDS & S3 (insectra.app).',
    visualKind: 'logo',
    imageSrc: '/assets/cards/insectra-logo.webp',
    previewImages: [
      { src: insectraLiveHeroImg, label: 'Live Website' },
      { src: insectraSplashImg, label: 'Brand Splash' },
      { src: insectraMapImg, label: 'Expert Map' },
      { src: insectraAppImg, label: 'Mobile App' },
      { src: insectraDefendedImg, label: 'Capstone Defended' },
      { src: insectraFarmImg, label: 'Field Farm Test' },
      { src: insectraAgriImg, label: 'City Agriculture' },
      { src: insectraEntomologistImg, label: 'Entomologist Review' },
      { src: insectraFarmerImg, label: 'Farmer Interview' },
    ],
    period: 'Jan – Nov 2026 (Defended)',
    roleOrIssuer: 'Capstone Team Lead',
    metricBadge: 'AWS + YOLO11',
    missionEdge:
      'Replaces late manual field checks with solar Raspberry Pi + YOLO11 edge detection streaming live counts to an auto-scaled AWS backend.',
    stack: ['Python', 'YOLO11', 'Raspberry Pi', 'AWS EC2', 'AWS ALB & Auto Scaling', 'AWS RDS & S3', 'React Native'],
    details: {
      headingA: 'Why We Built It',
      bodyA:
        'By the time manual field checks spot melon fruit flies, bitter gourd crops have already taken the hit.',
      headingB: 'How It Works',
      bodyB:
        'I led our 3-member capstone team in building a solar-powered Raspberry Pi trap running trained YOLO11 vision models. It counts flies right in the field and streams counts, weather logs, and trap history up to AWS (ALB, Auto Scaling, RDS, and S3) and our companion mobile app.',
      bullets: [
        'Defended Nov 2026 after multi-module hardware & software UAT verification',
        'Multi-tier AWS backend with Application Load Balancer, Auto Scaling, RDS & S3',
      ],
    },
    links: [{ label: 'insectra.app', url: 'https://insectra.app', kind: 'live' }],
    note: 'AWS cloud backend active',
  },
  {
    id: 'gatepass',
    category: 'projects',
    ygoFrame: 'trap',
    ygoSubHeader: '[Counter Trap Card]',
    ygoTypeLine: 'Counter Trap Card',
    ygoSetCode: 'PROJ-003',
    typeTag: 'Trap Card',
    title: 'Moriroku GatePass',
    subtitle: 'ASP.NET Core (.NET 8) & MariaDB',
    cardEffect:
      'Replaces manual plant gate slips with multi-stage supervisor approvals, digital signatures, A6 printables, fleet scheduling & QR guard-house scans in ASP.NET Core (.NET 8) and MariaDB.',
    visualKind: 'screenshot',
    imageSrc: '/assets/projects/gatepass-system.webp',
    previewImages: [
      { src: gatepassCalendarImg, label: 'Fleet Calendar' },
      { src: gatepassScannerImg, label: 'QR Guard Scanner' },
      { src: gatepassLoginImg, label: 'Sign-In Portal' },
    ],
    period: 'June – August 2026',
    roleOrIssuer: 'IT Intern at Moriroku Philippines, Inc.',
    metricBadge: 'Outstanding',
    missionEdge:
      'Replaced slow paper gate slips with multi-stage digital approvals, compressed signatures, A6 printables, and instant QR guard-house scans.',
    stack: ['C#', 'ASP.NET Core', '.NET 8', 'MariaDB', 'Docker', 'QR Tracking', 'Digital Signatures'],
    details: {
      headingA: 'Why We Built It',
      bodyA:
        'Paper gate slips bottlenecked supervisor approvals and turned guard-house end-of-day audits into a slow manual chore.',
      headingB: 'How It Works',
      bodyB:
        'We shipped a containerized ASP.NET Core (.NET 8) REST API and web portal backed by MariaDB, paired with a Python signature-compression service, printable A6 slips, and instant QR guard-house scans.',
      bullets: [
        'Multi-stage approval routing, digital signatures, and A6 print slips',
        'Resolved UAT bugs across approval visibility, signature capture, and session cleanup',
      ],
    },
    links: [],
    note: 'Sanitized demo preparing for AWS deploy',
  },
  {
    id: 'hrad',
    category: 'projects',
    ygoFrame: 'trap',
    ygoSubHeader: '[Continuous Trap Card]',
    ygoTypeLine: 'Continuous Trap Card',
    ygoSetCode: 'PROJ-004',
    typeTag: 'Trap Card',
    title: 'Moriroku HRAD Ticketing',
    subtitle: 'Internal HR & Admin Service Desk',
    cardEffect:
      'Internal HR & Administration monitoring and ticketing platform routing employee requests across departments with JWT access, stored procedures & MariaDB audit logs.',
    visualKind: 'screenshot',
    imageSrc: hradDashboardImg,
    previewImages: [
      { src: hradDashboardImg, label: 'Admin Dashboard' },
      { src: hradTicketImg, label: 'Ticket Form' },
      { src: hradLoginImg, label: 'Login Gate' },
    ],
    period: 'June – August 2026',
    roleOrIssuer: 'Co-Builder at Moriroku Philippines, Inc.',
    metricBadge: '.NET 8 + MariaDB',
    missionEdge:
      'Unified scattered HR and Admin requests into one .NET 8 + Dapper service desk backed by 15 MariaDB stored procedures and JWT role scoping.',
    stack: ['C#', 'ASP.NET Core 8', 'Dapper', 'MariaDB', 'Docker', 'Nginx 1.27', 'JWT (HS256)', 'AWS EC2'],
    details: {
      headingA: 'Why We Built It',
      bodyA:
        'Internal HR and Admin requests were scattered, making it hard to track ticket status, file attachments, and department handoffs.',
      headingB: 'How It Works',
      bodyB:
        'We built it on ASP.NET Core (.NET 8), Dapper, 15 MariaDB stored procedures and views, and JWT (HS256) auth, then deployed it in Docker Compose behind Nginx 1.27 across two AWS EC2 instances.',
      bullets: [
        'Department-level hashtag ticket routing, verifier workflows & file attachments (32 hrs, Rated Outstanding)',
        'Docker Compose + Nginx 1.27 two-EC2 AWS deployment with repeatable rollout scripts',
      ],
    },
    links: [],
    note: 'AWS 2-EC2 Docker + Nginx architecture',
  },
  {
    id: 'howconnect',
    category: 'projects',
    ygoFrame: 'trap',
    ygoSubHeader: '[Trap Card]',
    ygoTypeLine: 'Normal Trap Card',
    ygoSetCode: 'PROJ-005',
    typeTag: 'Trap Card',
    title: 'HowConnect',
    subtitle: 'React Native (Expo) + .NET 8 + SQL Server',
    cardEffect:
      'Connects a Vercel web client and Expo React Native mobile app to one C# (.NET 8) REST backend and normalized SQL Server core for House of Worship Los Baños.',
    visualKind: 'screenshot',
    imageSrc: '/assets/projects/howconnect-web.webp',
    previewImages: [
      { src: howconnectSystemImg, label: 'Events & Calendar' },
      { src: '/assets/projects/howconnect-web.webp', label: 'Web Portal' },
      { src: howconnectGroupImg, label: 'HoW Connect Team' },
    ],
    period: 'Dec 2025 – Apr 2026',
    roleOrIssuer: 'Project Manager & Full-Stack Developer',
    metricBadge: 'Web + Expo',
    missionEdge:
      'Eliminated duplicate data entry by serving both the Vercel web portal and Expo mobile app from a single .NET 8 REST API and normalized SQL Server core.',
    stack: ['C#', '.NET 8', 'SQL Server', 'React Native', 'Expo', 'JavaScript', 'Vercel'],
    details: {
      headingA: 'Why We Built It',
      bodyA:
        'My home church, House of Worship Los Baños, needed one reliable place for member records, attendance, events, finance, and worship team schedules across both web and mobile.',
      headingB: 'How It Works',
      bodyB:
        'I ran sprints across three collaborated courses and wired a single C# (.NET 8) REST backend and normalized SQL Server database serving both our Vercel web portal and Expo React Native mobile app.',
      bullets: [
        'Unified REST backend serving both web and mobile clients',
        'Led sprint coordination and integration debugging',
      ],
    },
    links: [
      { label: 'Live Site', url: 'https://how-connect-web.vercel.app/', kind: 'live' },
      {
        label: 'Expo Build',
        url: 'https://expo.dev/accounts/hans32116/projects/how-connect-expo/builds/e995fbdd-1ec3-4ad2-9504-3b8e273fc271',
        kind: 'mobile',
      },
    ],
  },
  {
    id: 'collabs',
    category: 'projects',
    ygoFrame: 'trap',
    ygoSubHeader: '[Trap Card]',
    ygoTypeLine: 'Normal Trap Card',
    ygoSetCode: 'PROJ-006',
    typeTag: 'Trap Card',
    title: 'Cloud, AWS & QA Collabs',
    subtitle: 'AWS ASG/ALB Lab · Salinlahi, Gabay, StarQueen & HanapLokal',
    cardEffect:
      'AWS Auto Scaling/ALB/Placement Group architecture (3-second self-healing recovery), Azure/SQL deployments, responsive UI fixes & QA across Salinlahi, Gabay Halaman, StarQueen PMTS & HanapLokal.',
    visualKind: 'screenshot',
    imageSrc: '/assets/projects/salinlahi.webp',
    previewImages: [
      { src: '/assets/projects/salinlahi.webp', label: 'Salinlahi' },
      { src: '/assets/projects/gabay-halam.webp', label: 'Gabay Halaman' },
      { src: '/assets/projects/starqueen-web.webp', label: 'StarQueen' },
      { src: '/assets/projects/hanaplokal.webp', label: 'HanapLokal' },
    ],
    period: '2025 – 2026',
    roleOrIssuer: 'Cloud Infrastructure & Collaborative QA',
    metricBadge: 'AWS 3s Recovery + 4 Sites',
    missionEdge:
      'Proved 3-second self-healing AWS instance recovery and 4-minute auto scale-out while keeping four collaborative Vercel/Azure builds shipping cleanly.',
    stack: ['AWS (EC2, ALB, ASG, S3)', 'Amazon Linux 2023', 'Microsoft Azure', 'SQL Server', 'Manual QA', 'Vercel'],
    details: {
      headingA: 'Cloud Resilience & Role Attribution',
      bodyA:
        'Configured an AWS Auto Scaling Group (min 2, max 4, CloudWatch CPU target), Application Load Balancer, Placement Groups, and S3 static frontend on Amazon Linux 2023, alongside Azure/SQL deployments and frontend QA across four Vercel team builds.',
      headingB: 'Measured Recovery & Live Deployments',
      bodyB: 'Measured 3-second self-healing instance replacement and 4-minute automatic scale-out under synthetic load, while keeping all four collaborative Vercel apps active.',
      bullets: [
        'AWS ASG/ALB/Placement Group lab: 3s instance recovery & 4-min scale-out (systemd Node API)',
        'Gabay Halaman & StarQueen PMTS: Azure SQL database setup and server deployment',
        'Salinlahi & HanapLokal: responsive CSS fixes, UI bug fixes, and manual QA triage',
      ],
    },
    links: [
      { label: 'Salinlahi', url: 'https://salinlahi-eight.vercel.app/', kind: 'live' },
      { label: 'Gabay Halaman', url: 'https://gabay-halam.vercel.app/', kind: 'live' },
      { label: 'StarQueen', url: 'https://starqueen-web.vercel.app/', kind: 'live' },
      { label: 'HanapLokal', url: 'https://hanaplokal.vercel.app/', kind: 'live' },
    ],
  },
]

export const SIDE_WORK_ARCHIVE: SideWorkItem[] = [
  {
    id: 'advstat',
    title: 'ADVSTAT Regression Tool',
    role: 'Author, Web Utility',
    summary: 'Interactive linear regression calculator with plotted data controls.',
    image: '/assets/projects/adv-stat-finals.webp',
    links: [{ label: 'Live Tool', url: 'https://adv-stat-finals.vercel.app/', kind: 'live' }],
  },
  {
    id: 'calphy',
    title: 'Calphy Calculator',
    role: 'Co-Author, Physics 2 Web App',
    summary: 'Collaborative Physics 2 calculator and formula helper.',
    image: '/assets/projects/calphy.webp',
    links: [{ label: 'GitHub', url: 'https://github.com/divmendoza/CALPHY2_FinalProject', kind: 'github' }],
  },
  {
    id: 'gradeapp',
    title: 'GradeApp',
    role: 'Co-Author (Main: Axel0Tell)',
    summary: 'Grade computation and academic tracking utility.',
    image: '/assets/projects/gradeapp-github.webp',
    links: [
      { label: 'GitHub', url: 'https://github.com/Axel0Tell/GradeApp', kind: 'github' },
      { label: 'ZIP', url: 'https://github.com/Axel0Tell/GradeApp/archive/refs/heads/main.zip', kind: 'zip' },
    ],
  },
  {
    id: 'terrasync',
    title: 'TerraSync',
    role: 'Co-Author, Weather Dashboard',
    summary: 'Collaborative weather monitoring site deployed on Vercel.',
    image: '/assets/projects/terrasync.webp',
    links: [{ label: 'Live Site', url: 'https://terrasync-phi.vercel.app/', kind: 'live' }],
  },
  {
    id: 'rts-ai',
    title: 'Real-Time Strategy Game w/ AI Tools',
    role: 'Author, Browser Prototype',
    summary: 'HTML/JS strategy game prototype.',
    image: '/assets/projects/rts-ai-tools.webp',
    links: [{ label: 'GitHub', url: 'https://github.com/MichaelHans32116/Real-Time-Strategy-Game-w-AI-tools', kind: 'github' }],
  },
  {
    id: 'rps-real',
    title: 'Rock Paper Scissor Real',
    role: 'Author, Browser Game',
    summary: 'Interactive browser game build.',
    image: '/assets/projects/rock-paper-scissor-real.webp',
    links: [{ label: 'GitHub', url: 'https://github.com/MichaelHans32116/Rock-Paper-Scissor-Real', kind: 'github' }],
  },
  {
    id: 'jp-occ',
    title: 'Japanese Occupation',
    role: 'Author, History Web Project',
    summary: 'Structured historical web site hosted on Vercel.',
    image: '/assets/projects/japanese-occupation.webp',
    links: [{ label: 'Live Site', url: 'https://japanese-occupation.vercel.app/', kind: 'live' }],
  },
]
