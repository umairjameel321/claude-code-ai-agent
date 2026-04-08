'use client';

import type { DashboardStats } from '@/types';

interface StatsCardsProps {
  stats: DashboardStats;
}

interface Card {
  label: string;
  value: string | number;
  sub: string;
  icon: string;
  color: string;
}

export function StatsCards({ stats }: StatsCardsProps) {
  const cards: Card[] = [
    {
      label: 'Total Jobs',
      value: stats.totalJobs.toLocaleString(),
      sub: 'in latest sync',
      icon: '💼',
      color: 'bg-blue-50 border-blue-200 text-blue-700',
    },
    {
      label: 'Companies',
      value: stats.totalCompanies.toLocaleString(),
      sub: 'unique employers',
      icon: '🏢',
      color: 'bg-purple-50 border-purple-200 text-purple-700',
    },
    {
      label: 'Top Skill',
      value: stats.topSkills[0]?.skill ?? '—',
      sub: `${stats.topSkills[0]?.count ?? 0} jobs require it`,
      icon: '⚡',
      color: 'bg-amber-50 border-amber-200 text-amber-700',
    },
    {
      label: 'Last Sync',
      value: stats.lastSync
        ? new Date(stats.lastSync).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })
        : 'Never',
      sub: stats.lastSync
        ? new Date(stats.lastSync).toLocaleDateString()
        : 'Run a sync first',
      icon: '🔄',
      color: 'bg-green-50 border-green-200 text-green-700',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`border rounded-xl p-4 ${card.color}`}
        >
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xl">{card.icon}</span>
            <span className="text-xs font-semibold uppercase tracking-wide opacity-70">
              {card.label}
            </span>
          </div>
          <div className="text-2xl font-bold truncate">{card.value}</div>
          <div className="text-xs opacity-60 mt-0.5">{card.sub}</div>
        </div>
      ))}
    </div>
  );
}
