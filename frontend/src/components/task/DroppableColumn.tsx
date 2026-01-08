import { useDroppable } from '@dnd-kit/core';

interface DroppableColumnProps {
  id: string;
  title: string;
  color: string;
  children: React.ReactNode;
  count: number;
}

export function DroppableColumn({ id, title, color, children, count }: DroppableColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div ref={setNodeRef} className={`shrink-0 w-[160px] sm:w-[240px] md:w-[280px] ${isOver ? 'bg-blue-50' : ''} rounded-lg transition-colors`}>
      <div className="flex items-center gap-1.5 mb-2">
        <span className={`w-1.5 h-1.5 rounded-full ${color}`} />
        <h3 className="font-medium text-gray-700 text-xs sm:text-sm">{title}</h3>
        <span className="text-[10px] sm:text-xs text-gray-400">({count})</span>
      </div>
      <div className="space-y-2 min-h-[120px]">{children}</div>
    </div>
  );
}
