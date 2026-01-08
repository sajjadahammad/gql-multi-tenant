import { useDroppable } from '@dnd-kit/core';
import type { ReactNode } from 'react';

interface DroppableColumnProps {
  id: string;
  title: string;
  count?: number;
  children: ReactNode;
}

export function DroppableColumn({ id, title, count = 0, children }: DroppableColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={`p-4 rounded-lg transition-colors ${
        isOver ? 'bg-blue-50 ring-2 ring-blue-300' : 'bg-gray-50'
      }`}
      role="region"
      aria-label={`${title} column with ${count} tasks`}
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-700">{title}</h3>
        <span 
          className="text-sm text-gray-500 bg-white px-2 py-0.5 rounded-full"
          aria-label={`${count} tasks`}
        >
          {count}
        </span>
      </div>
      {children}
    </div>
  );
}
