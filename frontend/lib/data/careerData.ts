import { TechNewsArticle, HiringCompany, SkillTrend, LayoffReport, CareerInsight } from '../types/career';

export const MOCK_TECH_NEWS: TechNewsArticle[] = [
  {
    id: 'news-1',
    image: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&w=800&q=80',
    category: 'AI',
    headline: 'Anthropic Unveils Claude 3.7 Sonnet with Hybrid Reasoning Engine',
    summary: 'Anthropic announces Claude 3.7 Sonnet featuring instantaneous response capability combined with extended step-by-step reasoning logic for complex software engineering and architectural tasks.',
    readMoreUrl: 'https://anthropic.com',
    publishedDate: '2 hours ago',
    source: 'Anthropic AI Blog',
    tags: ['LLM', 'Sonnet', 'Reasoning', 'AI Agents'],
    likesCount: 1420
  },
  {
    id: 'news-2',
    image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80',
    category: 'Cloud',
    headline: 'AWS Expands Multi-Region Serverless Database Clusters for Low-Latency AI',
    summary: 'Amazon Web Services expands Aurora Serverless v2 zero-ETL integrations with Amazon Bedrock, enabling real-time vector indexing across global regions within single-digit millisecond thresholds.',
    readMoreUrl: 'https://aws.amazon.com/blogs/aws',
    publishedDate: '5 hours ago',
    source: 'AWS Architecture Blog',
    tags: ['AWS', 'Aurora', 'Serverless', 'VectorDB'],
    likesCount: 890
  },
  {
    id: 'news-3',
    image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80',
    category: 'Cybersecurity',
    headline: 'Zero-Trust Protocol Standard Adopted by Top 500 Enterprise Systems',
    summary: 'The Cybersecurity and Infrastructure Security Agency (CISA) approves new passwordless identity assertions using WebAuthn 3.0, driving massive enterprise migration towards hardware-backed keys.',
    readMoreUrl: 'https://cisa.gov',
    publishedDate: '1 day ago',
    source: 'Security Week',
    tags: ['ZeroTrust', 'WebAuthn', 'Passkeys', 'InfoSec'],
    likesCount: 650
  },
  {
    id: 'news-4',
    image: 'https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?auto=format&fit=crop&w=800&q=80',
    category: 'Open Source',
    headline: 'LangGraph & CrewAI Standardize Agentic Communication Frameworks',
    summary: 'Leading open-source AI agent frameworks announce cross-interoperability protocols, allowing autonomous LLM agents to hand off task graphs seamlessly across disparate runtime environments.',
    readMoreUrl: 'https://github.com/explore',
    publishedDate: '1 day ago',
    source: 'GitHub Engineering',
    tags: ['OpenSource', 'LangGraph', 'CrewAI', 'MCP'],
    likesCount: 1840
  },
  {
    id: 'news-5',
    image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
    category: 'Programming',
    headline: 'FastAPI 0.115 Introduces Native Async WebSockets and Rust Parser Engine',
    summary: 'FastAPI releases major performance upgrades powered by PyO3 and Rust bindings, cutting JSON serialization benchmarks by 40% while preserving Pydantic v2 strict type validation.',
    readMoreUrl: 'https://fastapi.tiangolo.com',
    publishedDate: '2 days ago',
    source: 'Python Pulse',
    tags: ['Python', 'FastAPI', 'Rust', 'Backend'],
    likesCount: 1120
  },
  {
    id: 'news-6',
    image: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=800&q=80',
    category: 'Quantum',
    headline: 'Google Quantum AI Achieves Fault-Tolerant Logical Qubit Milestone',
    summary: 'Google Quantum AI team demonstrates error-corrected surface code execution with physical qubits, demonstrating scaling beyond quantum supreme thresholds for molecular chemistry modeling.',
    readMoreUrl: 'https://blog.google/technology/ai',
    publishedDate: '3 days ago',
    source: 'Google AI Research',
    tags: ['Quantum', 'LogicalQubits', 'GoogleAI', 'Physics'],
    likesCount: 2100
  }
];

export const MOCK_HIRING_COMPANIES: HiringCompany[] = [
  {
    id: 'comp-1',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg',
    companyName: 'Microsoft',
    currentlyHiringFor: ['AI Agent Engineer', 'Azure Cloud Architect', 'Senior C# / .NET Developer'],
    openPositionsCount: 420,
    location: 'Hyderabad / Bengaluru / Remote',
    workMode: 'Hybrid',
    experienceRequired: '2 - 8 Years',
    salaryRange: '₹24L - ₹65L PA',
    applyUrl: 'https://careers.microsoft.com',
    companyPageUrl: '/careers/company/microsoft',
    featured: true
  },
  {
    id: 'comp-2',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg',
    companyName: 'Google',
    currentlyHiringFor: ['Staff ML Engineer', 'Site Reliability Engineer', 'Android Platform Lead'],
    openPositionsCount: 310,
    location: 'Bengaluru / Hyderabad',
    workMode: 'Hybrid',
    experienceRequired: '3 - 10 Years',
    salaryRange: '₹35L - ₹95L PA',
    applyUrl: 'https://careers.google.com',
    companyPageUrl: '/careers/company/google',
    featured: true
  },
  {
    id: 'comp-3',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg',
    companyName: 'Amazon',
    currentlyHiringFor: ['AWS Solutions Architect', 'Frontend Engineer (Next.js)', 'Data Engineer II'],
    openPositionsCount: 650,
    location: 'Hyderabad / Chennai / Remote',
    workMode: 'Hybrid',
    experienceRequired: '1 - 6 Years',
    salaryRange: '₹22L - ₹55L PA',
    applyUrl: 'https://amazon.jobs',
    companyPageUrl: '/careers/company/amazon'
  },
  {
    id: 'comp-4',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/2/21/Nvidia_logo.svg',
    companyName: 'NVIDIA',
    currentlyHiringFor: ['CUDA Kernel Optimizer', 'Deep Learning Systems Engineer', 'Autonomous Vehicles AI Lead'],
    openPositionsCount: 180,
    location: 'Bengaluru / Pune',
    workMode: 'Office',
    experienceRequired: '3 - 12 Years',
    salaryRange: '₹40L - ₹1.2Cr PA',
    applyUrl: 'https://nvidia.wd5.myworkdayjobs.com/NVIDIAExternalCareerSite',
    companyPageUrl: '/careers/company/nvidia',
    featured: true
  },
  {
    id: 'comp-5',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/4/4d/OpenAI_Logo.svg',
    companyName: 'OpenAI',
    currentlyHiringFor: ['Research Engineer (Alignment)', 'Fullstack Product Developer', 'Security Platform Engineer'],
    openPositionsCount: 45,
    location: 'San Francisco / Remote (Global)',
    workMode: 'Remote',
    experienceRequired: '4 - 10 Years',
    salaryRange: '$180,000 - $450,000 USD',
    applyUrl: 'https://openai.com/careers',
    companyPageUrl: '/careers/company/openai',
    featured: true
  },
  {
    id: 'comp-6',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/7/78/Anthropic_logo.svg',
    companyName: 'Anthropic',
    currentlyHiringFor: ['Prompt Security Auditor', 'Infrastructure Engineer (Kubernetes)', 'Developer Relations'],
    openPositionsCount: 32,
    location: 'Remote (Global)',
    workMode: 'Remote',
    experienceRequired: '3 - 8 Years',
    salaryRange: '$160,000 - $380,000 USD',
    applyUrl: 'https://anthropic.com/careers',
    companyPageUrl: '/careers/company/anthropic'
  }
];

export const MOCK_SKILL_TRENDS: SkillTrend[] = [
  {
    id: 'sk-1',
    iconName: 'Bot',
    skillName: 'Prompt Engineering & MCP',
    demandTrend: 'Rapid Growth',
    difficulty: 'Intermediate',
    averageSalary: '₹28L - ₹50L PA',
    learningTime: '3 - 6 Weeks',
    topCompaniesHiring: ['OpenAI', 'Anthropic', 'Microsoft', 'Google']
  },
  {
    id: 'sk-2',
    iconName: 'Cpu',
    skillName: 'AI Agents (LangGraph / CrewAI)',
    demandTrend: 'Rapid Growth',
    difficulty: 'Intermediate',
    averageSalary: '₹32L - ₹65L PA',
    learningTime: '6 - 8 Weeks',
    topCompaniesHiring: ['NVIDIA', 'Amazon', 'Meta', 'UiPath']
  },
  {
    id: 'sk-3',
    iconName: 'Code',
    skillName: 'FastAPI & Python System Architecture',
    demandTrend: 'High Demand',
    difficulty: 'Beginner',
    averageSalary: '₹18L - ₹40L PA',
    learningTime: '4 - 8 Weeks',
    topCompaniesHiring: ['Uber', 'DoorDash', 'Razorpay', 'Swiggy']
  },
  {
    id: 'sk-4',
    iconName: 'Layers',
    skillName: 'Next.js 15 & React Server Components',
    demandTrend: 'High Demand',
    difficulty: 'Intermediate',
    averageSalary: '₹20L - ₹45L PA',
    learningTime: '4 - 6 Weeks',
    topCompaniesHiring: ['Vercel', 'Stripe', 'Airbnb', 'Flipkart']
  },
  {
    id: 'sk-5',
    iconName: 'Shield',
    skillName: 'Zero Trust & Cloud Cybersecurity',
    demandTrend: 'Emerging',
    difficulty: 'Advanced',
    averageSalary: '₹30L - ₹70L PA',
    learningTime: '12 - 16 Weeks',
    topCompaniesHiring: ['Palo Alto', 'CrowdStrike', 'Cloudflare', 'Cisco']
  }
];

export const MOCK_LAYOFF_REPORTS: LayoffReport[] = [
  {
    id: 'layoff-1',
    companyLogo: 'https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg',
    companyName: 'Amazon Web Services',
    industry: 'Cloud Infrastructure',
    departmentsAffected: ['Physical Store Tech', 'Sales & Training'],
    estimatedEmployees: 180,
    reason: 'Strategic reallocation towards Generative AI datacenters',
    date: 'July 2026',
    impactLevel: 'Moderate',
    verifiedSource: 'Amazon Official Press Room'
  },
  {
    id: 'layoff-2',
    companyLogo: 'https://upload.wikimedia.org/wikipedia/commons/0/08/Cisco_logo_blue_2016.svg',
    companyName: 'Cisco Systems',
    industry: 'Networking & Hardware',
    departmentsAffected: ['Legacy Hardware Routing', 'Regional Sales'],
    estimatedEmployees: 350,
    reason: 'Restructuring focused on AI Data Center Switches & Security',
    date: 'July 2026',
    impactLevel: 'Moderate',
    verifiedSource: 'SEC Form 8-K Filing'
  }
];

export const MOCK_CAREER_INSIGHTS: CareerInsight[] = [
  {
    id: 'ins-1',
    category: 'Salary',
    title: 'Highest Paying Tech Skills in 2026',
    subtitle: 'Market Compensation Intelligence',
    badge: 'Hot Salary Trend',
    description: 'LLM Fine-tuning and CUDA Kernel Optimization engineers are commanding top 1% compensation packages globally.',
    metrics: [
      { label: 'CUDA Kernel Engineers', value: '₹55L - ₹1.2Cr' },
      { label: 'Agent Architects', value: '₹40L - ₹85L' }
    ],
    actionText: 'Explore Salary Rankings',
    actionUrl: '#salary'
  },
  {
    id: 'ins-2',
    category: 'Internship',
    title: 'AP & TS Top AI Summer Internships 2026',
    subtitle: 'For B.Tech / M.Tech Students',
    badge: 'Verification Open',
    description: 'NVIDIA, Microsoft Hyderabad, and Vizag AI Innovation Hub are accepting applications for 6-month stipend internships.',
    metrics: [
      { label: 'Average Stipend', value: '₹45,000 / mo' },
      { label: 'Open Slots', value: '140+ Positions' }
    ],
    actionText: 'View Remote Internships',
    actionUrl: '#internships'
  },
  {
    id: 'ins-3',
    category: 'Hackathon',
    title: 'National AI Agents Hackathon Vizag Edition',
    subtitle: 'Prize Pool: ₹10,000,000',
    badge: 'Registration Open',
    description: 'Build production-ready MCP toolings and multi-agent workflows. Direct interview calls from top hiring startups.',
    metrics: [
      { label: 'Registration Closes', value: 'Aug 15, 2026' },
      { label: 'Teams Registered', value: '1,240 Teams' }
    ],
    actionText: 'Register Team Now',
    actionUrl: '#hackathon'
  }
];
