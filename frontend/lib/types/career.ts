export type TechCategory = 
  | 'AI' 
  | 'Cybersecurity' 
  | 'Cloud' 
  | 'DevOps' 
  | 'Programming' 
  | 'Data' 
  | 'Startup' 
  | 'Enterprise' 
  | 'Quantum' 
  | 'Open Source';

export interface TechNewsArticle {
  id: string;
  image: string;
  category: TechCategory;
  headline: string;
  summary: string;
  readMoreUrl: string;
  publishedDate: string;
  source: string;
  tags: string[];
  likesCount: number;
  isLiked?: boolean;
  isBookmarked?: boolean;
  isSaved?: boolean;
}

export interface HiringCompany {
  id: string;
  logo: string;
  companyName: string;
  currentlyHiringFor: string[];
  openPositionsCount: number;
  location: string;
  workMode: 'Remote' | 'Hybrid' | 'Office';
  experienceRequired: string;
  salaryRange?: string;
  applyUrl: string;
  companyPageUrl: string;
  featured?: boolean;
}

export interface SkillTrend {
  id: string;
  iconName: string;
  skillName: string;
  demandTrend: 'Rapid Growth' | 'High Demand' | 'Emerging' | 'Stable';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  averageSalary: string;
  learningTime: string;
  topCompaniesHiring: string[];
}

export interface LayoffReport {
  id: string;
  companyLogo: string;
  companyName: string;
  industry: string;
  departmentsAffected: string[];
  estimatedEmployees: number;
  reason: string;
  date: string;
  impactLevel: 'Low' | 'Moderate' | 'High';
  verifiedSource: string;
}

export interface CareerInsight {
  id: string;
  category: 'Salary' | 'Growth' | 'Remote' | 'Languages' | 'Certifications' | 'Govt' | 'Hackathon' | 'OpenSource' | 'Scholarship' | 'Internship' | 'CampusDrive';
  title: string;
  subtitle: string;
  badge: string;
  description: string;
  metrics: { label: string; value: string }[];
  actionText: string;
  actionUrl: string;
}

export interface UserCareerProfile {
  degree: string;
  branch: string;
  skills: string[];
  location: string;
  preferredCompanies: string[];
  experienceYears: number;
  bookmarks: string[];
  savedJobs: string[];
}
