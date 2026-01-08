import { useState } from 'react';
import { CheckCircle, Search, MessageSquare, MoreHorizontal } from 'lucide-react';
import type { Task } from '../../types';

interface CurrentTasksProps {
  tasks: (Task & { projectName?: string })[];
  completionRate: number;
}

const statusColors: Record<string, { dot: string; text: string }> = {
  TODO: { dot: 'bg-gray-400', text: 'To do' },
  IN_PROGRESS: { dot: 'bg-orange-400', text: 'In progress' },
  DONE: { dot: 'bg-green-400', text: 'Done' },
  ON_HOLD: { dot: 'bg-blue-400', text: 'On hold' },
};

const taskIcons = [CheckCircle, Search, MessageSquare];

export function CurrentTasks({ tasks, completionRate }: CurrentTasksProps) {
  const [timeRange, setTimeRange] = useState('Week');

  return (
    <div 
      className="bg-white rounded-2xl p-6 shadow-sm"
      role="region"
      aria-label="Current tasks"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <h3 className="text-lg font-semibold text-gray-900">Current Tasks</h3>
          <span className="text-sm text-gray-500">
            Done {completionRate}%
          </span>
        </div>
        <select
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value)}
          className="px-3 py-2 text-sm border border-gray-200 rounded-full bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          aria-label="Select time range"
        >
          <option value="Day">Day</option>
          <option value="Week">Week</option>
          <option value="Month">Month</option>
        </select>
      </div>

      <ul className="space-y-4" role="list" aria-label="Task list">
        {tasks.slice(0, 5).map((task, index) => {
          const Icon = taskIcons[index % taskIcons.length];
          const status = statusColors[task.status] || statusColors.TODO;
          
          return (
            <li 
              key={task.id}
              className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0"
              role="listitem"
            >
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  index === 0 ? 'bg-blue-50' : index === 1 ? 'bg-orange-50' : 'bg-green-50'
                }`}>
                  <Icon className={`w-5 h-5 ${
                    index === 0 ? 'text-blue-500' : index === 1 ? 'text-orange-500' : 'text-green-500'
                  }`} aria-hidden="true" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{task.title}</p>
                  {task.projectName && (
                    <p className="text-sm text-gray-500">{task.projectName}</p>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${status.dot}`} aria-hidden="true" />
                  <span className="text-sm text-gray-600">{status.text}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-400">
                  <span className="text-sm">{Math.floor(Math.random() * 10) + 2}h</span>
                </div>
                <button 
                  className="p-1 hover:bg-gray-100 rounded"
                  aria-label={`More options for ${task.title}`}
                >
                  <MoreHorizontal className="w-5 h-5 text-gray-400" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {tasks.length === 0 && (
        <p className="text-center text-gray-500 py-8">No tasks yet</p>
      )}
    </div>
  );
}
