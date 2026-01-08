import type { Task } from '../../types';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';

interface TaskCardProps {
  task: Task;
  onClick?: () => void;
  isDragging?: boolean;
}

export function TaskCard({ task, onClick, isDragging }: TaskCardProps) {
  const statusColors: Record<string, 'default' | 'success' | 'warning' | 'danger'> = {
    TODO: 'default',
    IN_PROGRESS: 'warning',
    DONE: 'success',
  };

  return (
    <Card
      className={`${onClick ? 'cursor-pointer hover:shadow-md' : ''} ${
        isDragging ? 'shadow-lg ring-2 ring-blue-400' : ''
      } transition-shadow`}
      onClick={onClick}
    >
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">{task.title}</CardTitle>
          <Badge variant={statusColors[task.status] || 'default'}>
            {task.status.replace('_', ' ')}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-600 line-clamp-2 mb-2">{task.description}</p>
        {task.assigneeEmail && (
          <p className="text-xs text-gray-500 mb-1">Assignee: {task.assigneeEmail}</p>
        )}
        {task.dueDate && (
          <p className="text-xs text-gray-500">
            Due: {new Date(task.dueDate).toLocaleDateString()}
          </p>
        )}
        {task.comments && task.comments.length > 0 && (
          <p className="text-xs text-gray-500 mt-2">
            {task.comments.length} comment{task.comments.length !== 1 ? 's' : ''}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
