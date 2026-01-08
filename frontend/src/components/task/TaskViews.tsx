import { ChevronRight } from 'lucide-react';
import type { Task } from '../../types';
import { getPriority } from './TaskCard';

type TaskWithProject = Task & { projectName?: string; projectId?: string };

const priorityColors = {
  high: { bg: 'bg-red-50', text: 'text-red-600' },
  medium: { bg: 'bg-orange-50', text: 'text-orange-600' },
  low: { bg: 'bg-green-50', text: 'text-green-600' },
};

interface ViewProps {
  tasks: TaskWithProject[];
  onTaskClick: (task: TaskWithProject) => void;
  showProjectName?: boolean;
}

export function TableView({ tasks, onTaskClick, showProjectName = false }: ViewProps) {
  return (
    <div className="overflow-x-auto -mx-3">
      <table className="w-full min-w-[400px]">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left py-2 px-2 text-[10px] sm:text-xs font-medium text-gray-500">Task</th>
            <th className="text-left py-2 px-2 text-[10px] sm:text-xs font-medium text-gray-500">Status</th>
            <th className="text-left py-2 px-2 text-[10px] sm:text-xs font-medium text-gray-500">Priority</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => {
            const priority = getPriority(task.id);
            const colors = priorityColors[priority];
            return (
              <tr key={task.id} onClick={() => onTaskClick(task)} className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer">
                <td className="py-2 px-2">
                  <div className="font-medium text-gray-900 text-xs sm:text-sm truncate max-w-[120px] sm:max-w-[200px]">{task.title}</div>
                  <div className="text-[10px] text-gray-500 truncate max-w-[120px] sm:max-w-[200px]">
                    {showProjectName && task.projectName ? task.projectName : task.description}
                  </div>
                </td>
                <td className="py-2 px-2">
                  <span className={`inline-flex px-1.5 py-0.5 rounded-full text-[10px] font-medium ${
                    task.status === 'DONE' ? 'bg-green-100 text-green-700' :
                    task.status === 'IN_PROGRESS' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'
                  }`}>{task.status === 'IN_PROGRESS' ? 'Progress' : task.status}</span>
                </td>
                <td className="py-2 px-2">
                  <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-medium ${colors.bg} ${colors.text}`}>
                    <span className="w-1 h-1 rounded-full bg-current" />
                  </span>
                </td>
              </tr>
            );
          })}
          {tasks.length === 0 && <tr><td colSpan={3} className="py-6 text-center text-gray-400 text-xs">No tasks</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

export function ListView({ tasks, onTaskClick, showProjectName = false }: ViewProps) {
  return (
    <div className="space-y-1.5">
      {tasks.map((task) => {
        const priority = getPriority(task.id);
        const colors = priorityColors[priority];
        return (
          <div key={task.id} onClick={() => onTaskClick(task)} className="flex items-center gap-2 p-2.5 bg-white rounded-lg border border-gray-100 hover:shadow-sm cursor-pointer">
            <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${task.status === 'DONE' ? 'bg-green-400' : task.status === 'IN_PROGRESS' ? 'bg-orange-400' : 'bg-blue-400'}`} />
            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-gray-900 truncate text-xs sm:text-sm">{task.title}</h4>
              <p className="text-[10px] sm:text-xs text-gray-500 truncate">
                {showProjectName && task.projectName ? task.projectName : (task.description || 'No description')}
              </p>
            </div>
            <span className={`hidden xs:inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-medium ${colors.bg} ${colors.text}`}>
              {priority.charAt(0).toUpperCase()}
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400 shrink-0" />
          </div>
        );
      })}
      {tasks.length === 0 && <div className="py-6 text-center text-gray-400 text-xs">No tasks</div>}
    </div>
  );
}

export function TimelineView({ tasks, onTaskClick }: ViewProps) {
  const sortedTasks = [...tasks].sort((a, b) => {
    if (!a.dueDate && !b.dueDate) return 0;
    if (!a.dueDate) return 1;
    if (!b.dueDate) return -1;
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
  });

  const groupedByDate = sortedTasks.reduce((acc, task) => {
    const date = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No Due Date';
    if (!acc[date]) acc[date] = [];
    acc[date].push(task);
    return acc;
  }, {} as Record<string, TaskWithProject[]>);

  return (
    <div className="space-y-4">
      {Object.entries(groupedByDate).map(([date, dateTasks]) => (
        <div key={date}>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-blue-500" />
            <h3 className="font-medium text-gray-700 text-xs sm:text-sm">{date}</h3>
            <span className="text-[10px] text-gray-400">({dateTasks.length})</span>
          </div>
          <div className="ml-3 border-l-2 border-gray-200 pl-3 space-y-2">
            {dateTasks.map((task) => {
              const priority = getPriority(task.id);
              const colors = priorityColors[priority];
              return (
                <div key={task.id} onClick={() => onTaskClick(task)} className="bg-white rounded-lg p-2.5 border border-gray-100 hover:shadow-sm cursor-pointer">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h4 className="font-medium text-gray-900 text-xs sm:text-sm truncate">{task.title}</h4>
                    <span className={`shrink-0 w-1.5 h-1.5 rounded-full ${colors.text.replace('text-', 'bg-')}`} />
                  </div>
                  <span className={`inline-flex px-1.5 py-0.5 rounded text-[10px] ${
                    task.status === 'DONE' ? 'bg-green-100 text-green-700' :
                    task.status === 'IN_PROGRESS' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'
                  }`}>{task.status.replace('_', ' ')}</span>
                </div>
              );
            })}
          </div>
        </div>
      ))}
      {tasks.length === 0 && <div className="py-6 text-center text-gray-400 text-xs">No tasks</div>}
    </div>
  );
}
