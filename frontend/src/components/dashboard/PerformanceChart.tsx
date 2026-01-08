import { useState } from 'react';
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

interface PerformanceChartProps {
  data?: { date: string; thisMonth: number; lastMonth: number }[];
}

// Generate sample data if none provided
const generateSampleData = () => {
  const days = ['01', '02', '03', '04', '05', '06', '07'];
  return days.map((day) => ({
    date: day,
    thisMonth: Math.floor(Math.random() * 6) + 4,
    lastMonth: Math.floor(Math.random() * 6) + 3,
  }));
};

export function PerformanceChart({ data }: PerformanceChartProps) {
  const [dateRange, setDateRange] = useState('01-07 May');
  const chartData = data || generateSampleData();

  return (
    <div 
      className="bg-white rounded-2xl p-6 shadow-sm"
      role="region"
      aria-label="Performance chart"
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Performance</h3>
        <select
          value={dateRange}
          onChange={(e) => setDateRange(e.target.value)}
          className="px-3 py-2 text-sm border border-gray-200 rounded-full bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          aria-label="Select date range"
        >
          <option value="01-07 May">01-07 May</option>
          <option value="08-14 May">08-14 May</option>
          <option value="15-21 May">15-21 May</option>
        </select>
      </div>

      <div className="h-64" role="img" aria-label="Line chart showing performance over time">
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
              tickFormatter={(value) => `${value}h`}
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
              dataKey="thisMonth"
              name="This month"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey="lastMonth"
              name="Last month"
              stroke="#f97316"
              strokeWidth={2}
              dot={{ fill: '#f97316', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
