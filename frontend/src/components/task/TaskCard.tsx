import { MoreHorizontal, MessageSquare } from 'lucide-react';
import type { Task } from '../../types';

type TaskWithProject = Task & { projectName?: string; projectId?: string };

const priorityColors = {
  high: { bg: 'bg-red-50', text: 'text-red-600' },
  medium: { bg: 'bg-orange-50', text: 'text-orange-600' },
  low: { bg: 'bg-green-50', text: 'text-green-600' },
};

export const getPriority = (taskId: string) => {
  const priorities = ['high', 'medium', 'low'] as const;
  return priorities[parseInt(taskId) % 3];
};

interface TaskCardProps {
  task: TaskWithProject;
  isDragging?: boolean;
  onClick?: () => void;
  showProjectName?: boolean;
}

export function TaskCard({ task, isDragging = false, onClick, showProjectName = false }: TaskCardProps) {
  const priority = getPriority(task.id);
  const colors = priorityColors[priority];

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-lg p-3 shadow-sm border border-gray-100 cursor-pointer ${
        isDragging ? 'shadow-xl ring-2 ring-blue-400 rotate-2' : 'hover:shadow-md'
      } transition-all`}
    >
      <div className="flex items-center justify-between mb-2">
        <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-medium ${colors.bg} ${colors.text}`}>
          <span className="w-1 h-1 rounded-full bg-current" />
          {priority.charAt(0).toUpperCase() + priority.slice(1)}
        </span>
        <button className="p-0.5 hover:bg-gray-100 rounded" onClick={(e) => e.stopPropagation()}>
          <MoreHorizontal className="w-3.5 h-3.5 text-gray-400" />
        </button>
      </div>
      <h4 className="font-medium text-gray-900 mb-1 line-clamp-1 text-sm">{task.title}</h4>
      <p className="text-xs text-gray-500 mb-2 line-clamp-1">
        {task.description || (showProjectName && task.projectName) || 'No description'}
      </p>
      <div className="flex items-center justify-between">
        <div className="flex -space-x-1.5">
          <div className="w-5 h-5 rounded-full bg-linear-to-br from-orange-400 to-pink-500 border border-white" />
          <div className="w-5 h-5 rounded-full bg-linear-to-br from-blue-400 to-purple-500 border border-white" />
        </div>
        <span className="flex items-center gap-1 text-gray-400 text-[10px]">
          <MessageSquare className="w-3 h-3" />
          {task.comments?.length || 0}
        </span>
      </div>
    </div>
  );
}
