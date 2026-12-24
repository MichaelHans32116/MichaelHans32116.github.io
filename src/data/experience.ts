import ojtMorirokuTeamImg from '../images/web/ojt-moriroku-team.jpg'
import sirLyndonImg from '../images/web/sir-lyndon.jpg'
import { ExperienceHighlight, ExperiencePhotoHighlight } from './types'

export const EXPERIENCE_HIGHLIGHTS: ExperienceHighlight[] = [
  {
    id: 'exp-moriroku',
    role: 'Information Technology Intern / Software Developer',
    company: 'Moriroku Philippines, Inc.',
    location: 'Laguna Technopark, Biñan, Laguna',
    period: 'June 8 – August 8, 2026 (248 Hours)',
    badge: 'Rated Outstanding',
    points: [
      'Built the Gate Pass Request System (88 hrs, rated 1 - Outstanding) in ASP.NET Core 8, MariaDB & Docker for approvals, digital signatures, A6 slips, and QR gate scans.',
      'Co-developed the HRAD Monitoring & Ticketing System (32 hrs, rated 1 - Outstanding) with ASP.NET Core 8, Dapper, 15 MariaDB stored procedures & JWT (HS256) auth.',
      'Handled daily plant IT operations & helpdesk support (128 hrs, rated 1 - Outstanding) covering DNS, Wi-Fi, LAN/Cat6 cabling, printers, office PCs, and local servers.',
    ],
  },
  {
    id: 'exp-buildbid',
    role: 'Lead UI/UX & Full-Stack Infrastructure Developer',
    company: 'BuildBid (thebuildbid.com)',
    location: 'Calamba City, Laguna (Hybrid)',
    period: 'June – August 2026',
    badge: 'Live Pilot',
    points: [
      'Architected a sealed-bid construction marketplace with Next.js 16, React 19, TypeScript, Tailwind v4, and Supabase PostgreSQL.',
      'Enforced rival bid secrecy and PII protection directly in SQL Row Level Security policies verified by automated probe scripts.',
      'Delivered Leaflet/PSGC proximity search, Excel BOQ import (SheetJS), AI BOQ extraction, and GitHub Actions CI + Vitest.',
    ],
  },
]

export const OJT_EXPERIENCE_PHOTOS: ExperiencePhotoHighlight[] = [
  {
    id: 'ojt-team',
    src: ojtMorirokuTeamImg,
    label: 'Moriroku IT Crew',
    caption: 'Quick coffee break with Sir Lyndon & Moriroku IT teammates in Laguna',
    cardId: 'ref-lyndon',
  },
  {
    id: 'ojt-cert',
    src: '/assets/achievements/moriroku-ojt.png',
    label: '248-Hour Certificate',
    caption: 'Moriroku Philippines, Inc. internship completion (Rated Outstanding)',
    cardId: 'gatepass',
  },
  {
    id: 'ojt-lyndon',
    src: sirLyndonImg,
    label: 'Sir Lyndon Balois',
    caption: 'IT Senior Supervisor who reviewed GatePass & HRAD sprints',
    cardId: 'ref-lyndon',
  },
]
