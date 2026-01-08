import type { Task } from '../../types';
import { TaskCard } from './TaskCard';

interface TaskBoardProps {
  tasks: Task[];
  onTaskClick?: (task: Task) => void;
  loading?: boolean;
}

export function TaskBoard({ tasks, onTaskClick, loading }: TaskBoardProps) {
  if (loading) {
    return <div className="text-center py-8">Loading tasks...</div>;
  }

  const tasksByStatus = {
    TODO: tasks.filter((t) => t.status === 'TODO'),
    IN_PROGRESS: tasks.filter((t) => t.status === 'IN_PROGRESS'),
    DONE: tasks.filter((t) => t.status === 'DONE'),
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div>
        <h3 className="font-semibold mb-3 text-gray-700">To Do ({tasksByStatus.TODO.length})</h3>
        <div className="space-y-3">
          {tasksByStatus.TODO.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onClick={onTaskClick ? () => onTaskClick(task) : undefined}
            />
          ))}
          {tasksByStatus.TODO.length === 0 && (
            <p className="text-sm text-gray-400 text-center py-4">No tasks</p>
          )}
        </div>
      </div>
      <div>
        <h3 className="font-semibold mb-3 text-gray-700">
          In Progress ({tasksByStatus.IN_PROGRESS.length})
        </h3>
        <div className="space-y-3">
          {tasksByStatus.IN_PROGRESS.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onClick={onTaskClick ? () => onTaskClick(task) : undefined}
            />
          ))}
          {tasksByStatus.IN_PROGRESS.length === 0 && (
            <p className="text-sm text-gray-400 text-center py-4">No tasks</p>
          )}
        </div>
      </div>
      <div>
        <h3 className="font-semibold mb-3 text-gray-700">Done ({tasksByStatus.DONE.length})</h3>
        <div className="space-y-3">
          {tasksByStatus.DONE.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onClick={onTaskClick ? () => onTaskClick(task) : undefined}
            />
          ))}
          {tasksByStatus.DONE.length === 0 && (
            <p className="text-sm text-gray-400 text-center py-4">No tasks</p>
          )}
        </div>
      </div>
    </div>
  );
}
