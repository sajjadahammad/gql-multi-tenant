import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { Task } from '../../types';
import { TaskCard } from './TaskCard';
import { DroppableColumn } from './DroppableColumn';
import { DraggableTaskCard } from './DraggableTaskCard';

// Extended task type with project info
type TaskWithProject = Task & { projectName?: string; projectId?: string };

interface TaskBoardProps {
  tasks: TaskWithProject[];
  onTaskClick?: (task: TaskWithProject) => void;
  onTaskStatusChange?: (taskId: string, newStatus: 'TODO' | 'IN_PROGRESS' | 'DONE') => void;
  loading?: boolean;
}

type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';

const columns: { id: TaskStatus; title: string }[] = [
  { id: 'TODO', title: 'To Do' },
  { id: 'IN_PROGRESS', title: 'In Progress' },
  { id: 'DONE', title: 'Done' },
];

export function TaskBoard({ tasks, onTaskClick, onTaskStatusChange, loading }: TaskBoardProps) {
  const [activeTask, setActiveTask] = useState<TaskWithProject | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor)
  );

  if (loading) {
    return (
      <div 
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
        role="status"
        aria-label="Loading tasks"
      >
        {columns.map((column) => (
          <div key={column.id} className="bg-gray-50 rounded-lg p-4 animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-24 mb-4" />
            <div className="space-y-3">
              <div className="h-24 bg-gray-200 rounded" />
              <div className="h-24 bg-gray-200 rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  const tasksByStatus: Record<TaskStatus, TaskWithProject[]> = {
    TODO: tasks.filter((t) => t.status === 'TODO'),
    IN_PROGRESS: tasks.filter((t) => t.status === 'IN_PROGRESS'),
    DONE: tasks.filter((t) => t.status === 'DONE'),
  };

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find((t) => t.id === event.active.id);
    if (task) setActiveTask(task);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const taskId = active.id as string;
    const overId = over.id as string;

    // Check if dropped on a column
    const newStatus = columns.find((col) => col.id === overId)?.id;
    if (newStatus && onTaskStatusChange) {
      const task = tasks.find((t) => t.id === taskId);
      if (task && task.status !== newStatus) {
        onTaskStatusChange(taskId, newStatus);
      }
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div 
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
        role="region"
        aria-label="Task board"
      >
        {columns.map((column) => (
          <DroppableColumn 
            key={column.id} 
            id={column.id} 
            title={column.title}
            count={tasksByStatus[column.id].length}
          >
            <SortableContext
              items={tasksByStatus[column.id].map((t) => t.id)}
              strategy={verticalListSortingStrategy}
            >
              <ul 
                className="space-y-3 min-h-[100px]"
                role="list"
                aria-label={`${column.title} tasks`}
              >
                {tasksByStatus[column.id].map((task) => (
                  <li key={task.id}>
                    <DraggableTaskCard
                      task={task}
                      onClick={onTaskClick ? () => onTaskClick(task) : undefined}
                    />
                  </li>
                ))}
                {tasksByStatus[column.id].length === 0 && (
                  <li className="text-sm text-gray-400 text-center py-4">
                    No tasks
                  </li>
                )}
              </ul>
            </SortableContext>
          </DroppableColumn>
        ))}
      </div>
      <DragOverlay>
        {activeTask ? <TaskCard task={activeTask} isDragging /> : null}
      </DragOverlay>
    </DndContext>
  );
}
