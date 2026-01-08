import { FolderKanban, MessageSquare, Calendar, User } from 'lucide-react';
import type { Task } from '../../types';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';

// Extended task type with project info
type TaskWithProject = Task & { projectName?: string };

interface TaskCardProps {
  task: TaskWithProject;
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
        isDragging ? 'shadow-lg ring-2 ring-blue-400 rotate-2' : ''
      } transition-all bg-white`}
      onClick={onClick}
      role="article"
      aria-label={`Task: ${task.title}`}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-sm font-medium line-clamp-2">{task.title}</CardTitle>
          <Badge 
            variant={statusColors[task.status] || 'default'}
            className="shrink-0 text-xs"
          >
            {task.status.replace('_', ' ')}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {task.description && (
          <p className="text-sm text-gray-500 line-clamp-2 mb-3">{task.description}</p>
        )}
        
        <div className="space-y-2 text-xs text-gray-500">
          {/* Project Name */}
          {task.projectName && (
            <div className="flex items-center gap-2">
              <FolderKanban className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="truncate">{task.projectName}</span>
            </div>
          )}
          
          {/* Assignee */}
          {task.assigneeEmail && (
            <div className="flex items-center gap-2">
              <User className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="truncate">{task.assigneeEmail}</span>
            </div>
          )}
          
          {/* Due Date */}
          {task.dueDate && (
            <div className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{new Date(task.dueDate).toLocaleDateString()}</span>
            </div>
          )}
          
          {/* Comments Count */}
          {task.comments && task.comments.length > 0 && (
            <div className="flex items-center gap-2">
              <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{task.comments.length} comment{task.comments.length !== 1 ? 's' : ''}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
