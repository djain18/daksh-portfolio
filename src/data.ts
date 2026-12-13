// Every fact on the site lives here. Sources: LinkedIn export (E:\Profile.pdf,
// 13 Dec 2026), resumes/RESUME-REBUILD.md, and Daksh's confirmations (13 Dec 2026:
// Ravure dropped, email dakshjainn02@gmail.com, existing figures kept).

export const EMAIL = 'dakshjainn02@gmail.com';
export const LINKEDIN = 'https://www.linkedin.com/in/daksh-jain-growth-engineer';
export const GITHUB = 'https://github.com/djain18';
export const PHONE = '+91 9380066165';

export type Area = 'growth' | 'ops' | 'ai';

export interface Role {
  company: string;
  role: string;
  dates: string;
  summary: string;
  points: string[];
  stat?: { value: string; label: string };
  tags: Area[];
}

export const ROLES: Role[] = [
  {
    company: 'Multibagg AI',
    tags: ['growth'],
    role: 'Growth',
    dates: 'Nov 2026 - Now',
    summary:
      'Growth for an AI stock research app: Instagram reels and carousels built for reach and engagement, plus SEO, AEO and GEO work on the site.',
    points: [],
  },
  {
    company: 'Godel Earth',
    tags: ['ai', 'ops'],
    role: "Founder's Office, AI Infrastructure & Tooling",
    dates: 'Aug 2026 - Oct 2026',
    summary:
      'Connected Jan, an open-source LLM desktop app, to AWS Bedrock to run open-source models as a lower-cost alternative to proprietary APIs.',
    points: [
      'Benchmarked 5 low-cost Bedrock models on search, research and code generation, then ran a knowledge-transfer session so the team could cut inference costs.',
      'Built internal tools: a LinkedIn post scheduler and an automated email and newsletter sender for client outreach.',
    ],
    stat: { value: '5', label: 'Bedrock models benchmarked' },
  },
  {
    company: 'SUPR',
    tags: ['ai'],
    role: 'AI Video Production Intern',
    dates: 'May 2026 - Jun 2026',
    summary:
      'Produced UGC AI videos end to end, from storyboard prompts to the final cut.',
    points: [
      'Condensed 7 to 8 scenes into single reference images to guide each production.',
      'Integrated Claude with Higgsfield over MCP to automate parts of the prompt-to-video pipeline.',
    ],
    stat: { value: 'MCP', label: 'Claude wired to Higgsfield' },
  },
  {
    company: 'Fleetooo',
    tags: ['ops'],
    role: 'Tech Intern',
    dates: 'Apr 2026 - May 2026',
    summary:
      'Built an internal job-tracking system: employee-ID login, a form for job details, and files tied to each job ID.',
    points: [
      'Google Sheets backend storing every submission in real time, with auto-fill to cut manual entry.',
      'Role-restricted admin dashboard with job records, profit calculations and controlled edit access.',
    ],
  },
  {
    company: 'Fire In The Belly',
    tags: ['ai', 'ops'],
    role: "Founder's Office, AI Automation",
    dates: 'Jan 2026 - Apr 2026',
    summary:
      'Built a pipeline that scrapes internship opportunities from LinkedIn hiring posts, extracts the details with LLMs, verifies them and publishes to the platform.',
    points: [
      'Added an aggregation pipeline for fellowships, hackathons and competitions from sites across the web.',
      'Validation and verification steps so nothing unchecked reached the platform.',
    ],
    stat: { value: '80%', label: 'Less manual collection' },
  },
  {
    company: 'Stratezic',
    tags: ['growth', 'ai'],
    role: 'AI Automation Marketing',
    dates: 'Dec 2025 - Mar 2026',
    summary:
      'Generated leads for AI automation services with web-scraping pipelines and personalised cold-email workflows.',
    points: [
      'Sales outreach over cold email, Google Maps prospecting and cold calls.',
      'Ran discovery meetings with prospects to find where automation would help.',
    ],
    stat: { value: '200+', label: 'Leads a week' },
  },
  {
    company: 'ClapNow',
    tags: ['growth', 'ops'],
    role: "Founder's Office, Growth & Ops",
    dates: 'Aug 2025 - Dec 2025',
    summary:
      'Influencer lead generation and day-to-day marketplace operations.',
    points: [
      'Researched pricing models (slab vs fixed rates) and fee structures for platform strategy.',
      'Kept the central trackers for seller inventory, orders and payouts accurate, and owned all seller communication.',
    ],
    stat: { value: '50+', label: 'Influencers reached' },
  },
];

export interface Project {
  number: string;
  category: string;
  name: string;
  description: string;
  /** shown under the results only when it adds something they do not say */
  impact?: string;
  tech: string[];
  github?: string;
  live?: string;
  cards: { label: string; value: string; note?: string }[];
  /** the system as four steps, each taken from the description above */
  steps: { label: string; note: string; icon: StepIcon }[];
  image?: { src: string; alt: string; video?: string };
}

export type StepIcon = 'collect' | 'filter' | 'shield' | 'publish' | 'find' | 'scrape' | 'write' | 'send' | 'doc' | 'parse' | 'extract' | 'rows';

export const PROJECTS: Project[] = [
  {
    number: '01',
    category: 'AI platform',
    name: 'Rise, AI internship discovery',
    description:
      'Finding real internships meant hours of scrolling LinkedIn posts full of scams and roles students cannot apply to. Rise collects hiring posts every night and filters out the scams and ineligible roles with a multi-model LLM pipeline.',
    impact:
      'FastAPI backend and React frontend, with an evaluation set checked by CI on every push, so the filter cannot quietly get worse.',
    tech: ['Python + FastAPI', 'React', 'OpenRouter, Gemini, OpenAI, Groq'],
    github: 'https://github.com/djain18/internship-automation-pipeline',
    live: 'https://rise-web-kappa.vercel.app',
    image: { src: 'rise.jpg', video: 'rise.mp4', alt: 'The Rise home page, live on Vercel, with its animated sky and trees' },
    cards: [
      { label: 'Pipeline', value: 'Nightly', note: 'Runs on its own' },
      { label: 'Quality gate', value: 'CI eval set', note: 'Runs on every push' },
    ],
    steps: [
      { label: 'Collect', note: 'LinkedIn hiring posts', icon: 'collect' },
      { label: 'Filter', note: '4 providers, regex', icon: 'filter' },
      { label: 'Remove', note: 'Scams, ineligible roles', icon: 'shield' },
      { label: 'Publish', note: 'To the live site', icon: 'publish' },
    ],
  },
  {
    number: '02',
    category: 'Sales',
    name: 'A sales pipeline that fills itself',
    description:
      'A sales team was burning most of its time hunting for leads and writing cold emails one by one. This system finds the right businesses and reaches out with personalised messages at scale.',
    tech: ['Web scraping', 'LLM personalisation', 'Outreach automation'],
    github: 'https://github.com/djain18/lead-generation-pipeline',
    cards: [
      { label: 'Manual effort', value: '-60%' },
      { label: 'Cold-email responses', value: '+35%' },
      { label: 'Leads', value: '200+', note: 'A week' },
    ],
    steps: [
      { label: 'Find', note: 'The right businesses', icon: 'find' },
      { label: 'Scrape', note: 'Their details', icon: 'scrape' },
      { label: 'Personalise', note: 'LLM-written emails', icon: 'write' },
      { label: 'Reach out', note: 'At scale', icon: 'send' },
    ],
  },
  {
    number: '03',
    category: 'Operations',
    name: 'Product catalog, on autopilot',
    description:
      'A team was copying product details from brochures into catalogs by hand: slow, tedious and easy to get wrong. This AI system reads any brochure and pulls out clean, structured product information on its own.',
    tech: ['Document parsing', 'Structured extraction', 'AI automation'],
    cards: [
      { label: 'Input', value: 'Any brochure' },
      { label: 'Manual entry', value: 'Zero', note: 'Structured rows out' },
    ],
    steps: [
      { label: 'Read', note: 'Any brochure', icon: 'doc' },
      { label: 'Parse', note: 'The document', icon: 'parse' },
      { label: 'Extract', note: 'Product details', icon: 'extract' },
      { label: 'List', note: 'Structured rows', icon: 'rows' },
    ],
  },
];

export const CREDENTIALS = [
  'Christ University, Bengaluru: BCA, Computer Science (2024 to 2027)',
  'Generative AI Mastermind: certification',
];
