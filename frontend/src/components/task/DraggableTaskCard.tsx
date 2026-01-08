import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Task } from '../../types';
import { TaskCard } from './TaskCard';

// Extended task type with project info
type TaskWithProject = Task & { projectName?: string };

interface DraggableTaskCardProps {
  task: TaskWithProject;
  onClick?: () => void;
}

export function DraggableTaskCard({ task, onClick }: DraggableTaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      {...attributes} 
      {...listeners}
      role="button"
      aria-roledescription="draggable task"
      aria-describedby={`task-${task.id}-description`}
    >
      <TaskCard task={task} onClick={onClick} isDragging={isDragging} />
      <span id={`task-${task.id}-description`} className="sr-only">
        Press space or enter to start dragging. Use arrow keys to move. Press space or enter again to drop.
      </span>
    </div>
  );
}
