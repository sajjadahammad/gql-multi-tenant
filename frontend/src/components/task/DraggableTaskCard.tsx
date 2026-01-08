import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { TaskCard } from './TaskCard';
import type { Task } from '../../types';

type TaskWithProject = Task & { projectName?: string; projectId?: string };

interface DraggableTaskCardProps {
  task: TaskWithProject;
  onTaskClick: (task: TaskWithProject) => void;
  showProjectName?: boolean;
}

export function DraggableTaskCard({ task, onTaskClick, showProjectName }: DraggableTaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <TaskCard task={task} isDragging={isDragging} onClick={() => onTaskClick(task)} showProjectName={showProjectName} />
    </div>
  );
}
