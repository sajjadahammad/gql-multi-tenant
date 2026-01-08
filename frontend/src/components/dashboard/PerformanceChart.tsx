import { useState, useMemo } from 'react';
import { useQuery } from '@apollo/client/react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { useOrganization } from '@/contexts/OrganizationContext';
import { useProjectSubscriptions, useTaskSubscriptions } from '@/hooks/useSubscriptions';
import { GET_ALL_TASKS } from '@/graphql/queries';
import type { Task } from '@/types';

interface PerformanceChartProps {
  projectId?: string;
}

interface ChartDataPoint {
  date: string;
  completed: number;
  created: number;
}

export function PerformanceChart({ projectId }: PerformanceChartProps) {
  const { organizationSlug } = useOrganization();
  const [dateRange, setDateRange] = useState<'7d' | '14d' | '30d'>('7d');

  // Fetch all tasks
  const { data, loading, refetch } = useQuery<{ allTasks: Task[] }>(GET_ALL_TASKS, {
    variables: { organizationSlug },
    skip: !organizationSlug,
  });

  // Subscribe to real-time task updates
  useProjectSubscriptions({
    onProjectCreated: () => refetch(),
    onProjectUpdated: () => refetch(),
  });

  // If projectId is provided, subscribe to that project's tasks
  useTaskSubscriptions({
    projectId: projectId ?? '',
    onTaskCreated: () => refetch(),
    onTaskUpdated: () => refetch(),
    onTaskDeleted: () => refetch(),
  });

  // Calculate chart data from tasks
  const chartData = useMemo(() => {
    const tasks = data?.allTasks ?? [];
    const days = dateRange === '7d' ? 7 : dateRange === '14d' ? 14 : 30;
    const result: ChartDataPoint[] = [];
    
    const now = new Date();
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const displayDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      
      // Count tasks completed on this day (based on status change - approximated by createdAt for DONE tasks)
      const completedOnDay = tasks.filter((t: Task) => {
        if (t.status !== 'DONE') return false;
        const taskDate = new Date(t.createdAt).toISOString().split('T')[0];
        return taskDate === dateStr;
      }).length;
      
      // Count tasks created on this day
      const createdOnDay = tasks.filter((t: Task) => {
        const taskDate = new Date(t.createdAt).toISOString().split('T')[0];
        return taskDate === dateStr;
      }).length;
      
      result.push({
        date: displayDate,
        completed: completedOnDay,
        created: createdOnDay,
      });
    }
    
    return result;
  }, [data?.allTasks, dateRange]);

  // Calculate totals for display
  const totals = useMemo(() => {
    const tasks = data?.allTasks ?? [];
    return {
      total: tasks.length,
      completed: tasks.filter((t: Task) => t.status === 'DONE').length,
      inProgress: tasks.filter((t: Task) => t.status === 'IN_PROGRESS').length,
      todo: tasks.filter((t: Task) => t.status === 'TODO').length,
    };
  }, [data?.allTasks]);

  return (
    <div 
      className="bg-white rounded-2xl p-6 shadow-sm"
      role="region"
      aria-label="Performance chart"
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Task Activity</h3>
          <p className="text-sm text-gray-500">
            {totals.completed} completed · {totals.inProgress} in progress · {totals.todo} todo
          </p>
        </div>
        <select
          value={dateRange}
          onChange={(e) => setDateRange(e.target.value as '7d' | '14d' | '30d')}
          className="px-3 py-2 text-sm border border-gray-200 rounded-full bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          aria-label="Select date range"
        >
          <option value="7d">Last 7 days</option>
          <option value="14d">Last 14 days</option>
          <option value="30d">Last 30 days</option>
        </select>
      </div>

      {loading ? (
        <div className="h-64 flex items-center justify-center text-gray-500">
          Loading chart data...
        </div>
      ) : (
        <div className="h-64" role="img" aria-label="Line chart showing task activity over time">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey="date" 
                axisLine={false} 
                tickLine={false}
                tick={{ fill: '#9ca3af', fontSize: 12 }}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false}
                tick={{ fill: '#9ca3af', fontSize: 12 }}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1f2937',
                  border: 'none',
                  borderRadius: '8px',
                  color: 'white',
                }}
                labelStyle={{ color: 'white' }}
              />
              <Legend 
                verticalAlign="top" 
                align="right"
                iconType="circle"
              />
              <Line
                type="monotone"
                dataKey="completed"
                name="Completed"
                stroke="#22c55e"
                strokeWidth={2}
                dot={{ fill: '#22c55e', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6 }}
              />
              <Line
                type="monotone"
                dataKey="created"
                name="Created"
                stroke="#3b82f6"
                strokeWidth={2}
                dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
