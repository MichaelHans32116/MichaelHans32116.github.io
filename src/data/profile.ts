import buildbidHomeImg from '../images/buildbid/01-home.webp'
import hackforgovNationalsScoreboardImg from '../images/web/hackforgov-nationals-scoreboard.jpg'
import hackforgovNationalsSoloImg from '../images/web/hackforgov-nationals-solo.jpg'
import hackforgovNationalsStageImg from '../images/web/hackforgov-nationals-stage.jpg'
import hackforgovNationalsTimelineImg from '../images/web/hackforgov-nationals-timeline.jpg'
import ojtMorirokuTeamImg from '../images/web/ojt-moriroku-team.jpg'
import { StandoutHighlight } from './types'

export const DECK_BOX_COVERS = {
  projects: buildbidHomeImg,
  achievements: hackforgovNationalsStageImg,
  references: ojtMorirokuTeamImg,
  side: '/assets/projects/salinlahi.webp',
} as const

export const PROFILE = {
  fullName: 'Michael Hans G. Magbojos',
  shortName: 'Michael Hans',
  role: 'Cybersecurity & Full-Stack Software Developer',
  location: 'Calamba City, Laguna, Philippines',
  school: 'FAITH Colleges, BS Information Technology (4th Year, 95.36% GWA)',
  ojtWindow: 'Available for 600-hour OJT (Dec 2026 – Apr 2027)',
  emailPersonal: 'magbojosmichaelhans@gmail.com',
  emailSchool: 's2023101036@firstasia.edu.ph',
  phone: '09947140891',
  phoneTel: '+639947140891',
  githubMain: 'https://github.com/MichaelHans32116',
  githubAlt: 'https://github.com/hans32116',
  linkedin: 'https://www.linkedin.com/in/hans-magbojos/',
  resumeUrl: '/assets/Magbojos_MichaelHans_Resume_CV.pdf',
  heroHeadline: 'Michael Hans Magbojos',
  heroBio:
    "I'm a 4th-year BSIT student at FAITH Colleges (95.36% GWA, DOST-SEI scholar) who likes building things that actually get used. Most recently, our team took 1st Runner-Up nationwide at DICT HackForGov 5 National Finals after tying for #1 at 3,450 points. Before that, I spent my internship shipping internal ASP.NET Core and MariaDB systems at Moriroku Philippines, and I keep building practical web, mobile, and AWS cloud apps on the side.",
}

export const LATEST_ACHIEVEMENT_SPOTLIGHT = {
  cardId: 'hackforgov-nationals',
  eyebrow: 'Latest Achievement · Dec 17, 2026',
  title: 'DICT HackForGov 5 National Finals: 1st Runner-Up',
  metric: 'Tied #1 (3,450 pts) · 22+ Teams · Team 0x0FFBY0N3',
  issuer: 'DICT CERT-PH · Novotel Manila Araneta City, QC',
  summary:
    'After finishing as the #1 Top Individual Scorer in CALABARZON (Oct 15, 2026) to earn a wildcard slot, I competed with Team 0x0FFBY0N3 at the DICT HackForGov 5 National Finals hosted by DICT CERT-PH at Novotel Manila Araneta City, QC on Dec 17, 2026. Battling 22+ regional champion and wildcard teams across 46 Web, OSINT, Binary/RE, and Forensics challenges, we tied for #1 at 3,450 points with NullBytez (145 points ahead of #3 MISF1Ts) and took home 1st Runner-Up nationwide on submission speed alone.',
  photos: [
    {
      src: hackforgovNationalsSoloImg,
      alt: 'Michael Hans Magbojos holding the DICT HackForGov 5 National Finals 1st Runner-Up plaque',
      label: 'Nationals 1st Runner-Up Plaque',
    },
    {
      src: hackforgovNationalsStageImg,
      alt: 'Team 0x0FFBY0N3 on the DICT HackForGov 5 National Finals awarding stage',
      label: 'Nationals Awarding Stage',
    },
    {
      src: hackforgovNationalsScoreboardImg,
      alt: 'DICT HackForGov 5 National Finals scoreboard showing Team 0x0FFBY0N3 tied #1 at 3,450 pts',
      label: 'Final Scoreboard (Tied #1 · 3,450 pts)',
    },
    {
      src: hackforgovNationalsTimelineImg,
      alt: 'DICT HackForGov 5 National Finals top 10 teams score timeline graph',
      label: 'Top 10 Teams Score Graph',
    },
  ],
} as const

export const STANDOUT_HIGHLIGHTS: StandoutHighlight[] = [
  {
    id: 'st-hackforgov-nationals',
    cardId: 'hackforgov-nationals',
    title: 'DICT HackForGov 5 National Finals: 1st Runner-Up',
    metric: 'Tied #1 (3,450 pts), 22+ Teams',
    issuer: 'DICT CERT-PH, Novotel Manila Araneta City (Dec 17, 2026)',
  },
  {
    id: 'st-hackforgov',
    cardId: 'hackforgov',
    title: 'DICT HackForGov 5 CTF (CALABARZON): Top Individual Scorer',
    metric: 'CALABARZON #1, Finals Wildcard',
    issuer: 'DICT Region IV-A (Oct 15, 2026)',
  },
  {
    id: 'st-topcit',
    cardId: 'topcit',
    title: 'TOPCIT Level 3 Certified',
    metric: '410 / 1000',
    issuer: 'IITP, Republic of Korea (Jul 2026)',
  },
  {
    id: 'st-isite',
    cardId: 'isite-java',
    title: 'ISITE-CodeChum National Java Competition',
    metric: '100% Score (65/65), 6th Overall',
    issuer: 'iSITE National (Apr 2026)',
  },
  {
    id: 'st-dost',
    cardId: 'dost-scholar',
    title: 'DOST-SEI Undergraduate Merit Scholar',
    metric: 'Batch 2023 Qualifier',
    issuer: 'Department of Science and Technology',
  },
  {
    id: 'st-adastra',
    cardId: 'ad-astra',
    title: 'Ad Astra Manuel Quezon Scholar',
    metric: '95.36% GWA, Magna Cum Laude Track',
    issuer: "FAITH Colleges, 5x President's & Dean's Lister",
  },
]

export const EDUCATION_INFO = {
  institution: 'FAITH Colleges (First Asia Institute of Technology and Humanities)',
  location: 'Tanauan City, Batangas',
  degree: 'Bachelor of Science in Information Technology, 4th Year (Aug 2023 - May 2027 Expected)',
  honors: [
    '95.36% Cumulative GWA (140 Units, 0 Failed), running for Magna Cum Laude',
    "5x President's Lister (1Y1S-3Y1S) & Dean's Lister (3Y2S)",
    'DOST-SEI Undergraduate Merit Scholar (2023-2027)',
    'Ad Astra Manuel Quezon Scholar (100% Tuition + 50% Misc, FAITH Colleges)',
    'Key Coursework: InfoSec 1 & 2 (97, 98), Networking 1 & 2 (94, 99), Cloud Sec (94), SysAdmin (95), Web Systems (97)',
  ],
}
