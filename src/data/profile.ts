import buildbidHomeImg from '../images/buildbid/01-home.webp'
import codechumSirAdeImg from '../images/web/codechum-sir-ade.jpg'
import codechumVictoryImg from '../images/web/codechum-victory.jpg'
import hackforgovNationalsScoreboardImg from '../images/web/hackforgov-nationals-scoreboard.jpg'
import hackforgovNationalsSoloImg from '../images/web/hackforgov-nationals-solo.jpg'
import hackforgovNationalsStageImg from '../images/web/hackforgov-nationals-stage.jpg'
import hackforgovNationalsTimelineImg from '../images/web/hackforgov-nationals-timeline.jpg'
import hackforgovOfficialImg from '../images/web/hackforgov-official.jpg'
import hackforgovTeamImg from '../images/web/hackforgov-team.jpg'
import ojtMorirokuTeamImg from '../images/web/ojt-moriroku-team.jpg'
import topcitExamImg from '../images/web/topcit-exam.jpg'
import { StandoutHighlight, TopAchievementShowcaseItem } from './types'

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
  heroEyebrow: 'BSIT 4th Year · DOST-SEI Scholar · Open for 600-Hr OJT',
  heroHook:
    'I help engineering teams ship real .NET, Next.js, and SQL systems fast, backed by the same rigor that tied #1 at HackForGov Nationals.',
  heroBio:
    "I'm a 4th-year BSIT student at FAITH Colleges (95.36% GWA, DOST-SEI scholar) who likes building things that actually get used. Most recently, our team took 1st Runner-Up nationwide at DICT HackForGov 5 National Finals after tying for #1 at 3,450 points. Before that, I spent my internship shipping internal ASP.NET Core and MariaDB systems at Moriroku Philippines, and I keep building practical web, mobile, and AWS cloud apps on the side.",
}

export const TOP_ACHIEVEMENT_SHOWCASE: TopAchievementShowcaseItem[] = [
  {
    id: 'top-hackforgov-nationals',
    cardId: 'hackforgov-nationals',
    shortLabel: 'Nationals',
    title: 'DICT HackForGov 5 National Finals: 1st Runner-Up',
    subtitle: 'Tied #1 (3,450 pts) · Team 0x0FFBY0N3',
    issuer: 'DICT CERT-PH, Novotel Manila Araneta City, QC',
    period: 'Dec 17, 2026',
    accent: '#0f766e',
    primaryBadge: 'TIED #1 · 3,450 PTS',
    secondaryBadges: ['DICT CERT-PH NATIONALS'],
    cardSummary:
      'Represented Region IV-A across 46 CTF challenges and placed 1st Runner-Up nationwide on submission speed alone.',
    detailSegments: [
      { text: 'After finishing as the ' },
      { text: '#1 Top Individual Scorer in CALABARZON', highlight: true },
      { text: ' (Oct 15, 2026) to earn a wildcard slot, I competed with ' },
      { text: 'Team 0x0FFBY0N3', highlight: true },
      { text: ' at the DICT HackForGov 5 National Finals hosted by DICT CERT-PH at Novotel Manila Araneta City, QC on Dec 17, 2026. Battling 22+ regional champion and wildcard teams across ' },
      { text: '46 Web, OSINT, Binary/RE, and Forensics challenges', highlight: true },
      { text: ', we ' },
      { text: 'tied for #1 at 3,450 points', highlight: true },
      { text: ' with NullBytez (145 points ahead of #3 MISF1Ts) and took home ' },
      { text: '1st Runner-Up nationwide', highlight: true },
      { text: ' on submission speed alone.' },
    ],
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
    externalLink: {
      label: 'GitHub Writeups',
      url: 'https://github.com/Llenoxinn/H4G5-Nationals',
    },
  },
  {
    id: 'top-hackforgov-regionals',
    cardId: 'hackforgov',
    shortLabel: 'Regionals #1',
    title: 'DICT HackForGov 5 CALABARZON: Top Individual Scorer',
    subtitle: 'CALABARZON #1 · National Finals Wildcard',
    issuer: 'DICT Region IV-A Cybersecurity Bureau',
    period: 'Oct 15, 2026',
    accent: '#0f766e',
    primaryBadge: '#1 INDIVIDUAL SCORER',
    secondaryBadges: ['REGION IV-A WILDCARD'],
    cardSummary:
      'Finished #1 solo across Region IV-A in the Capture-The-Flag regional round to earn a National Finals wildcard slot.',
    detailSegments: [
      { text: 'Competed in the ' },
      { text: 'DICT HackForGov 5 CALABARZON', highlight: true },
      { text: ' Capture-The-Flag cybersecurity competition at Splendido Tagaytay Hotel and Country Club on Oct 15, 2026. I finished as the ' },
      { text: '#1 Top Individual Scorer', highlight: true },
      { text: ' across Region IV-A, earning an automatic ' },
      { text: 'National Finals Wildcard', highlight: true },
      { text: ' slot representing CALABARZON.' },
    ],
    photos: [
      {
        src: hackforgovOfficialImg,
        alt: 'Michael Hans Magbojos competing at DICT HackForGov 5 CALABARZON regionals',
        label: 'CALABARZON Regional Action',
      },
      {
        src: '/assets/achievements/hackforgov-stage.webp',
        alt: 'DICT HackForGov 5 CALABARZON regional awarding stage',
        label: 'Regional Awarding Stage',
      },
      {
        src: '/assets/achievements/hackforgov.webp',
        alt: 'DICT HackForGov 5 CALABARZON regional certificates',
        label: 'Regional Certificates',
      },
      {
        src: hackforgovTeamImg,
        alt: 'Regional competition team table at HackForGov 5 CALABARZON',
        label: 'Regional Team Table',
      },
    ],
  },
  {
    id: 'top-topcit',
    cardId: 'topcit',
    shortLabel: 'TOPCIT',
    title: 'TOPCIT Level 3 Certified',
    subtitle: 'Score 410 / 1000 (#TL2603001540)',
    issuer: 'IITP, Republic of Korea',
    period: 'Jul 23, 2026',
    accent: '#2563eb',
    primaryBadge: 'TOPCIT LEVEL 3 · 410/1000',
    secondaryBadges: ['IITP SOUTH KOREA'],
    cardSummary:
      'International practical ICT exam validating software architecture, SQL data management, networking, and security.',
    detailSegments: [
      { text: 'Earned ' },
      { text: 'Level 3 certification', highlight: true },
      { text: ' with a verified score of ' },
      { text: '410 / 1000', highlight: true },
      { text: ' (#TL2603001540) in the Test of Practical Competency in ICT administered by ' },
      { text: 'IITP, Republic of Korea', highlight: true },
      { text: '. The exam tests real-world competency across ' },
      { text: 'software architecture, SQL data management, networking, and security', highlight: true },
      { text: ' plus IT project management.' },
    ],
    photos: [
      {
        src: '/assets/achievements/topcit-certificate.webp',
        alt: 'Official TOPCIT Level 3 Certificate for Michael Hans Magbojos',
        label: 'Official TOPCIT Certificate',
      },
      {
        src: topcitExamImg,
        alt: 'TOPCIT exam day photo',
        label: 'Exam Day',
      },
    ],
  },
  {
    id: 'top-isite-java',
    cardId: 'isite-java',
    shortLabel: 'CodeChum',
    title: 'ISITE-CodeChum National Java Competition',
    subtitle: '100% Score (65/65) · 6th Overall',
    issuer: 'iSITE National Programming Competition',
    period: 'Apr 2026',
    accent: '#b45309',
    primaryBadge: '100% SCORE · 65/65',
    secondaryBadges: ['6TH PLACE NATIONWIDE'],
    cardSummary:
      'Cleared every single algorithmic test case nationwide in Java representing FAITH Colleges.',
    detailSegments: [
      { text: 'Represented FAITH Colleges in a timed nationwide Java competition focused on clean algorithms, time complexity, and tricky edge cases. I hit a ' },
      { text: '100% perfect score (65/65)', highlight: true },
      { text: ' across every hidden test case in ' },
      { text: '56:17', highlight: true },
      { text: ', finishing ' },
      { text: '6th place overall nationwide', highlight: true },
      { text: '.' },
    ],
    photos: [
      {
        src: '/assets/achievements/isite-java.webp',
        alt: 'ISITE-CodeChum National Java Competition 6th place result',
        label: '6th Overall (65/65)',
      },
      {
        src: codechumVictoryImg,
        alt: 'Post-competition celebration after CodeChum Nationals',
        label: 'Victory Celebration',
      },
      {
        src: codechumSirAdeImg,
        alt: 'Briefing with coach Sir Ade before CodeChum Nationals',
        label: 'Briefing w/ Sir Ade',
      },
    ],
  },
]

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
