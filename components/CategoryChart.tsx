'use client';

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { DashboardStats } from '@/types';

const COLORS = ['#1d4ed8', '#7c3aed', '#0891b2', '#059669', '#d97706', '#dc2626'];

interface CategoryChartProps {
  categories: DashboardStats['jobsByCategory'];
}

export function CategoryChart({ categories }: CategoryChartProps) {
  const data = categories.slice(0, 6);

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-gray-400 text-sm">
        No category data yet
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={data}
          dataKey="count"
          nameKey="category"
          cx="50%"
          cy="45%"
          outerRadius={90}
          label={({ percent }) => percent != null ? `${(percent * 100).toFixed(0)}%` : ''}
          labelLine={false}
        >
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value, name) => [value ?? 0, name]}
          contentStyle={{ fontSize: 12, borderRadius: 8 }}
        />
        <Legend
          iconSize={10}
          formatter={(value) => (
            <span style={{ fontSize: 11 }}>{value}</span>
          )}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
