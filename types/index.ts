// ─── Job Data ─────────────────────────────────────────────────────────────────

export interface Job {
  id: string;
  title: string;
  company: string;
  url: string;
  email: string;
  location: string;
  category: string;
  skills: string[];
  salary: string;
  description: string;
  postedAt: string;
  scrapedAt: string;
  source: string;
  seniorityLevel: 'senior' | 'mid' | 'junior' | 'unknown';
}

// ─── Sync State ───────────────────────────────────────────────────────────────

export interface SyncRun {
  id: string;
  startedAt: string;
  completedAt: string | null;
  status: 'running' | 'completed' | 'failed';
  jobsFound: number;
  jobsSaved: number;
  error: string | null;
  excelFile: string | null;
}

export interface SyncIndex {
  lastSync: string | null;
  nextSync: string | null;
  runs: SyncRun[];
}

// ─── API Response Types ───────────────────────────────────────────────────────

export interface JobsResponse {
  jobs: Job[];
  total: number;
  lastSync: string | null;
}

export interface SyncResponse {
  success: boolean;
  message: string;
  jobsFound?: number;
}

// ─── Dashboard Stats ──────────────────────────────────────────────────────────

export interface DashboardStats {
  totalJobs: number;
  totalCompanies: number;
  topSkills: { skill: string; count: number }[];
  jobsByCategory: { category: string; count: number }[];
  jobsBySource: { source: string; count: number }[];
  recentJobs: Job[];
  lastSync: string | null;
  nextSync: string | null;
}
