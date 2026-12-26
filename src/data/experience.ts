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
      'Spent 88 hours building the Gate Pass Request System (rated 1, Outstanding) in ASP.NET Core 8, MariaDB, and Docker so plant supervisors could approve requests digitally and print A6 QR slips straight for the guard house.',
      'Teamed up for 32 hours on the HRAD Monitoring & Ticketing System (rated 1, Outstanding), wiring ASP.NET Core 8, Dapper, 15 MariaDB stored procedures, and JWT (HS256) auth.',
      'Covered 128 hours of daily plant IT ops and helpdesk support (rated 1, Outstanding), keeping DNS, Wi-Fi, Cat6/LAN runs, printers, office PCs, and local servers running smoothly.',
    ],
    cardId: 'gatepass',
  },
  {
    id: 'exp-buildbid',
    role: 'Lead UI/UX & Full-Stack Infrastructure Developer',
    company: 'BuildBid (thebuildbid.com)',
    location: 'Calamba City, Laguna (Hybrid)',
    period: 'June - August 2026',
    badge: 'Live Pilot',
    points: [
      'Took BuildBid to live pilot as a sealed-bid construction marketplace on Next.js 16, React 19, TypeScript, Tailwind v4, and Supabase PostgreSQL.',
      'Locked rival bid secrecy and private business contacts right inside SQL Row Level Security policies, then hammered them with automated probe scripts to be sure nothing leaked.',
      'Shipped Leaflet/PSGC supplier proximity search, Excel BOQ import via SheetJS, AI BOQ extraction, and GitHub Actions CI with Vitest.',
    ],
    cardId: 'buildbid',
    links: [
      { label: 'thebuildbid.com', url: 'https://thebuildbid.com', kind: 'live' },
      { label: 'GitHub', url: 'https://github.com/MichaelHans32116/BuildBid', kind: 'github' },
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
    src: '/assets/achievements/moriroku-ojt.webp',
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
