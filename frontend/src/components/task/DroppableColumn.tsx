import { useDroppable } from '@dnd-kit/core';
import type { ReactNode } from 'react';

interface DroppableColumnProps {
  id: string;
  title: string;
  children: ReactNode;
}

export function DroppableColumn({ id, title, children }: DroppableColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={`p-4 rounded-lg transition-colors ${
        isOver ? 'bg-blue-50 border-2 border-blue-300' : 'bg-gray-50'
      }`}
    >
      <h3 className="font-semibold mb-3 text-gray-700">{title}</h3>
      {children}
    </div>
  );
}
