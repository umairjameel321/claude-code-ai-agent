/**
 * Dashboard page — Server Component.
 *
 * Fetches job data server-side, computes stats, passes to client components.
 * Charts and interactive components are in separate 'use client' components.
 */

import Link from 'next/link';
import { readLatestJobs, readIndex } from '@/lib/excelStore';
import { StatsCards } from '@/components/StatsCards';
import { SkillsChart } from '@/components/SkillsChart';
import { CategoryChart } from '@/components/CategoryChart';
import { SyncController } from '@/components/SyncController';
import type { DashboardStats, Job } from '@/types';

// ─── Stats Computation (server-side) ─────────────────────────────────────────

function computeStats(jobs: Job[], lastSync: string | null, nextSync: string | null): DashboardStats {
  const companies = new Set(jobs.map((j) => j.company));

  // Skill frequency count
  const skillCount: Record<string, number> = {};
  for (const job of jobs) {
    for (const skill of job.skills) {
      if (skill.trim()) skillCount[skill] = (skillCount[skill] ?? 0) + 1;
    }
  }
  const topSkills = Object.entries(skillCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([skill, count]) => ({ skill, count }));

  // Category breakdown
  const catCount: Record<string, number> = {};
  for (const job of jobs) {
    catCount[job.category] = (catCount[job.category] ?? 0) + 1;
  }
  const jobsByCategory = Object.entries(catCount)
    .sort((a, b) => b[1] - a[1])
    .map(([category, count]) => ({ category, count }));

  // Source breakdown
  const srcCount: Record<string, number> = {};
  for (const job of jobs) {
    srcCount[job.source] = (srcCount[job.source] ?? 0) + 1;
  }
  const jobsBySource = Object.entries(srcCount)
    .map(([source, count]) => ({ source, count }));

  return {
    totalJobs: jobs.length,
    totalCompanies: companies.size,
    topSkills,
    jobsByCategory,
    jobsBySource,
    recentJobs: jobs.slice(0, 5),
    lastSync,
    nextSync,
  };
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function DashboardPage() {
  const [jobs, index] = await Promise.all([
    readLatestJobs(),
    Promise.resolve(readIndex()),
  ]);

  const stats = computeStats(jobs, index.lastSync, index.nextSync);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🤖</span>
            <div>
              <h1 className="text-base font-bold text-gray-900">Remote IT Job Hunter</h1>
              <p className="text-xs text-gray-500">Autonomous AI Agent — syncs every 12 hours</p>
            </div>
          </div>
          <nav className="flex items-center gap-3">
            <Link
              href="/jobs"
              className="text-sm px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Browse Jobs →
            </Link>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Sync control bar */}
        <SyncController lastSync={stats.lastSync} nextSync={stats.nextSync} />

        {/* KPI cards */}
        <StatsCards stats={stats} />

        {/* Charts row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-gray-700 mb-4">
              ⚡ Top Required Skills
            </h2>
            <SkillsChart skills={stats.topSkills} />
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-gray-700 mb-4">
              📂 Jobs by Category
            </h2>
            <CategoryChart categories={stats.jobsByCategory} />
          </div>
        </div>

        {/* Recent jobs preview */}
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-700">🆕 Recent Jobs</h2>
            <Link href="/jobs" className="text-xs text-blue-600 hover:underline">
              View all {stats.totalJobs} →
            </Link>
          </div>
          {stats.recentJobs.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">
              No jobs yet. Click &quot;Sync Now&quot; to fetch jobs.
            </p>
          ) : (
            <div className="divide-y divide-gray-100">
              {stats.recentJobs.map((job) => (
                <div key={job.id} className="py-3 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{job.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {job.company} · {job.location}
                    </p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {job.skills.slice(0, 5).map((s) => (
                        <span key={s} className="text-xs bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  <a
                    href={job.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-600 hover:underline whitespace-nowrap font-medium shrink-0"
                  >
                    Apply →
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer note */}
        <p className="text-center text-xs text-gray-400 pb-4">
          Built with Claude Code · Next.js 16 · Anthropic Claude AI ·{' '}
          <a href="https://remotive.com" target="_blank" rel="noopener noreferrer" className="hover:underline">
            Remotive API
          </a>
        </p>
      </main>
    </div>
  );
}
