import { useState, useMemo, useCallback } from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import { 
  Eye, 
  Calendar, 
  Plus,
  Table,
  LayoutGrid,
  Clock,
  List,
  MoreHorizontal,
  Paperclip,
  MessageSquare,
  X,
  Send,
  ChevronRight
} from 'lucide-react';
import { useOrganization } from '@/contexts/OrganizationContext';
import { useToast } from '@/contexts/ToastContext';
import { logger } from '@/lib/logger';
import { GET_PROJECTS } from '../graphql/queries';
import { CREATE_TASK, UPDATE_TASK, ADD_TASK_COMMENT } from '../graphql/mutations';
import { TaskForm } from '../components/task/TaskForm';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import type { Project, Task, TaskInput } from '../types';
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
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useDroppable } from '@dnd-kit/core';

// Extended task type with project info
type TaskWithProject = Task & { projectName: string; projectId: string };

// View modes
type ViewMode = 'board' | 'table' | 'timeline' | 'list';

// Priority colors
const priorityColors = {
  high: { bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-200' },
  medium: { bg: 'bg-orange-50', text: 'text-orange-600', border: 'border-orange-200' },
  low: { bg: 'bg-green-50', text: 'text-green-600', border: 'border-green-200' },
};

// Get priority from task
const getPriority = (taskId: string) => {
  const priorities = ['high', 'medium', 'low'] as const;
  return priorities[parseInt(taskId) % 3];
};

// Column configuration - 3 columns only
const columns = [
  { id: 'TODO', title: 'To Do', color: 'bg-blue-400' },
  { id: 'IN_PROGRESS', title: 'In Progress', color: 'bg-orange-400' },
  { id: 'DONE', title: 'Need Review', color: 'bg-green-400' },
];

// Task Card Component for Board View
function TaskCard({ 
  task, 
  isDragging = false,
  onClick
}: { 
  task: TaskWithProject; 
  isDragging?: boolean;
  onClick?: () => void;
}) {
  const priority = getPriority(task.id);
  const colors = priorityColors[priority];

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-xl p-4 shadow-sm border border-gray-100 cursor-pointer ${
        isDragging ? 'shadow-xl ring-2 ring-blue-400 rotate-2' : 'hover:shadow-md'
      } transition-all`}
    >
      <div className="flex items-center justify-between mb-3">
        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${colors.bg} ${colors.text}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-current" />
          {priority.charAt(0).toUpperCase() + priority.slice(1)}
        </span>
        <button className="p-1 hover:bg-gray-100 rounded-lg" onClick={(e) => e.stopPropagation()}>
          <MoreHorizontal className="w-4 h-4 text-gray-400" />
        </button>
      </div>
      <h4 className="font-semibold text-gray-900 mb-1 line-clamp-1">{task.title}</h4>
      <p className="text-sm text-gray-500 mb-3 line-clamp-1">{task.description || task.projectName}</p>
      <div className="flex items-center justify-between">
        <div className="flex -space-x-2">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-orange-400 to-pink-500 border-2 border-white" />
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 border-2 border-white" />
        </div>
        <div className="flex items-center gap-3 text-gray-400 text-sm">
          <span className="flex items-center gap-1">
            <Paperclip className="w-3.5 h-3.5" />
            {(parseInt(task.id) % 20) + 1}
          </span>
          <span className="flex items-center gap-1">
            <MessageSquare className="w-3.5 h-3.5" />
            {task.comments?.length || 0}
          </span>
        </div>
      </div>
    </div>
  );
}

// Draggable Task Card
function DraggableTaskCard({ task, onTaskClick }: { task: TaskWithProject; onTaskClick: (task: TaskWithProject) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <TaskCard task={task} isDragging={isDragging} onClick={() => onTaskClick(task)} />
    </div>
  );
}

// Droppable Column
function DroppableColumn({ id, title, color, children, count }: { id: string; title: string; color: string; children: React.ReactNode; count: number }) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div ref={setNodeRef} className={`flex-1 min-w-[280px] ${isOver ? 'bg-blue-50' : ''} rounded-xl transition-colors`}>
      <div className="flex items-center gap-2 mb-4">
        <span className={`w-2 h-2 rounded-full ${color}`} />
        <h3 className="font-medium text-gray-700">{title}</h3>
        <span className="text-sm text-gray-400">({count})</span>
      </div>
      <div className="space-y-3 min-h-[200px]">{children}</div>
    </div>
  );
}

// Table View Component
function TableView({ tasks, onTaskClick }: { tasks: TaskWithProject[]; onTaskClick: (task: TaskWithProject) => void }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Task</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Project</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Status</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Priority</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Due Date</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Assignee</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => {
            const priority = getPriority(task.id);
            const colors = priorityColors[priority];
            return (
              <tr key={task.id} onClick={() => onTaskClick(task)} className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer">
                <td className="py-3 px-4">
                  <div className="font-medium text-gray-900">{task.title}</div>
                  <div className="text-sm text-gray-500 truncate max-w-xs">{task.description}</div>
                </td>
                <td className="py-3 px-4 text-sm text-gray-600">{task.projectName}</td>
                <td className="py-3 px-4">
                  <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                    task.status === 'DONE' ? 'bg-green-100 text-green-700' :
                    task.status === 'IN_PROGRESS' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'
                  }`}>{task.status.replace('_', ' ')}</span>
                </td>
                <td className="py-3 px-4">
                  <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${colors.bg} ${colors.text}`}>
                    <span className="w-1.5 h-1.5 rounded-full bg-current" />
                    {priority.charAt(0).toUpperCase() + priority.slice(1)}
                  </span>
                </td>
                <td className="py-3 px-4 text-sm text-gray-600">{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '-'}</td>
                <td className="py-3 px-4 text-sm text-gray-600">{task.assigneeEmail || '-'}</td>
              </tr>
            );
          })}
          {tasks.length === 0 && (
            <tr><td colSpan={6} className="py-8 text-center text-gray-400">No tasks found</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

// List View Component
function ListView({ tasks, onTaskClick }: { tasks: TaskWithProject[]; onTaskClick: (task: TaskWithProject) => void }) {
  return (
    <div className="space-y-2">
      {tasks.map((task) => {
        const priority = getPriority(task.id);
        const colors = priorityColors[priority];
        return (
          <div key={task.id} onClick={() => onTaskClick(task)} className="flex items-center gap-4 p-4 bg-white rounded-lg border border-gray-100 hover:shadow-md cursor-pointer transition-shadow">
            <div className={`w-2 h-2 rounded-full ${task.status === 'DONE' ? 'bg-green-400' : task.status === 'IN_PROGRESS' ? 'bg-orange-400' : 'bg-blue-400'}`} />
            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-gray-900 truncate">{task.title}</h4>
              <p className="text-sm text-gray-500 truncate">{task.projectName}</p>
            </div>
            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${colors.bg} ${colors.text}`}>
              {priority.charAt(0).toUpperCase() + priority.slice(1)}
            </span>
            {task.dueDate && <span className="text-sm text-gray-500">{new Date(task.dueDate).toLocaleDateString()}</span>}
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </div>
        );
      })}
      {tasks.length === 0 && <div className="py-8 text-center text-gray-400">No tasks found</div>}
    </div>
  );
}

// Timeline View Component
function TimelineView({ tasks, onTaskClick }: { tasks: TaskWithProject[]; onTaskClick: (task: TaskWithProject) => void }) {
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
    <div className="space-y-6">
      {Object.entries(groupedByDate).map(([date, dateTasks]) => (
        <div key={date}>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-3 h-3 rounded-full bg-blue-500" />
            <h3 className="font-medium text-gray-700">{date}</h3>
            <span className="text-sm text-gray-400">({dateTasks.length} tasks)</span>
          </div>
          <div className="ml-6 border-l-2 border-gray-200 pl-6 space-y-3">
            {dateTasks.map((task) => {
              const priority = getPriority(task.id);
              const colors = priorityColors[priority];
              return (
                <div key={task.id} onClick={() => onTaskClick(task)} className="bg-white rounded-lg p-4 border border-gray-100 hover:shadow-md cursor-pointer transition-shadow">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900">{task.title}</h4>
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${colors.bg} ${colors.text}`}>
                      {priority.charAt(0).toUpperCase() + priority.slice(1)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 mb-2">{task.description || task.projectName}</p>
                  <div className="flex items-center gap-4 text-sm text-gray-400">
                    <span className={`px-2 py-0.5 rounded text-xs ${
                      task.status === 'DONE' ? 'bg-green-100 text-green-700' :
                      task.status === 'IN_PROGRESS' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'
                    }`}>{task.status.replace('_', ' ')}</span>
                    {task.assigneeEmail && <span>{task.assigneeEmail}</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
      {tasks.length === 0 && <div className="py-8 text-center text-gray-400">No tasks found</div>}
    </div>
  );
}


export function Tasks() {
  const { organizationSlug } = useOrganization();
  const { showToast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('board');
  const [activeTask, setActiveTask] = useState<TaskWithProject | null>(null);
  const [selectedTask, setSelectedTask] = useState<TaskWithProject | null>(null);
  const [newComment, setNewComment] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor)
  );

  const { data, loading, error, refetch } = useQuery<{ projects: Project[] }>(GET_PROJECTS, {
    variables: { organizationSlug: organizationSlug || '' },
    skip: !organizationSlug,
  });

  const [createTask, { loading: creating }] = useMutation(CREATE_TASK, {
    onCompleted: () => {
      setIsModalOpen(false);
      setSelectedProjectId(null);
      refetch();
      showToast('Task created successfully!', 'success');
      logger.trackAction('task_created');
    },
    onError: (err) => {
      showToast(err.message, 'error');
      logger.error('Failed to create task', err);
    },
  });

  const [updateTask] = useMutation(UPDATE_TASK, {
    onCompleted: () => {
      refetch();
      showToast('Task updated successfully!', 'success');
      logger.trackAction('task_status_changed');
    },
    onError: (err) => {
      showToast(err.message, 'error');
      logger.error('Failed to update task', err);
    },
  });

  const [addComment, { loading: addingComment }] = useMutation(ADD_TASK_COMMENT, {
    onCompleted: () => {
      setNewComment('');
      refetch();
      showToast('Comment added!', 'success');
    },
    onError: (err) => {
      showToast(err.message, 'error');
    },
  });

  const allTasks: TaskWithProject[] = useMemo(() => {
    const tasks: TaskWithProject[] = [];
    data?.projects?.forEach((project) => {
      project.tasks?.forEach((task) => {
        tasks.push({ ...task, projectName: project.name, projectId: project.id });
      });
    });
    return tasks;
  }, [data?.projects]);

  const tasksByStatus = useMemo(() => {
    const grouped: Record<string, TaskWithProject[]> = { TODO: [], IN_PROGRESS: [], DONE: [] };
    allTasks.forEach((task) => {
      if (grouped[task.status]) grouped[task.status].push(task);
      else grouped.TODO.push(task);
    });
    return grouped;
  }, [allTasks]);

  const handleTaskSubmit = (input: TaskInput) => {
    if (!selectedProjectId || !organizationSlug) return;
    createTask({
      variables: {
        projectId: selectedProjectId,
        organizationSlug,
        input: { title: input.title, description: input.description, status: input.status, assigneeEmail: input.assigneeEmail || null, dueDate: input.dueDate || null },
      },
    });
  };

  const handleTaskStatusChange = useCallback((taskId: string, newStatus: string) => {
    if (!organizationSlug) return;
    const task = allTasks.find((t) => t.id === taskId);
    if (!task) return;
    const statusMap: Record<string, 'TODO' | 'IN_PROGRESS' | 'DONE'> = { TODO: 'TODO', IN_PROGRESS: 'IN_PROGRESS', DONE: 'DONE' };
    updateTask({
      variables: {
        id: taskId,
        organizationSlug,
        input: { title: task.title, description: task.description, status: statusMap[newStatus] || 'TODO', assigneeEmail: task.assigneeEmail || null, dueDate: task.dueDate || null },
      },
    });
  }, [organizationSlug, allTasks, updateTask]);

  const handleAddComment = () => {
    if (!selectedTask || !newComment.trim() || !organizationSlug) return;
    addComment({
      variables: { taskId: selectedTask.id, organizationSlug, content: newComment.trim(), authorEmail: 'user@example.com' },
    });
  };

  const handleTaskClick = (task: TaskWithProject) => {
    const project = data?.projects?.find(p => p.id === task.projectId);
    const fullTask = project?.tasks?.find(t => t.id === task.id);
    setSelectedTask(fullTask ? { ...fullTask, projectName: task.projectName, projectId: task.projectId } : task);
  };

  const handleDragStart = (event: DragStartEvent) => {
    const task = allTasks.find((t) => t.id === event.active.id);
    if (task) setActiveTask(task);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);
    if (!over) return;
    const column = columns.find((col) => col.id === over.id);
    if (column) handleTaskStatusChange(active.id as string, column.id);
  };

  const currentProject = data?.projects?.[0];

  if (!organizationSlug) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center text-gray-500 py-12" role="alert">Please select an organization first</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center text-red-600 py-12" role="alert">Error: {error.message}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Breadcrumb */}
      <div className="px-8 py-4 text-sm text-gray-500">Projects / {currentProject?.name || 'All Tasks'}</div>

      {/* Header */}
      <div className="px-8 pb-6 border-b border-gray-100">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">{currentProject?.name || 'All Tasks'}</h1>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2 text-gray-500">
            <Eye className="w-4 h-4" />
            <span>Visibility</span>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-pink-50 text-pink-600 rounded-full text-sm">
            <span className="w-4 h-4 bg-pink-200 rounded flex items-center justify-center text-xs">🔒</span>
            Private Board
          </span>
        </div>
      </div>

      {/* View Tabs & Actions */}
      <div className="px-8 py-4 flex items-center justify-between border-b border-gray-100">
        <div className="flex items-center gap-1">
          {[
            { mode: 'table' as ViewMode, icon: Table, label: 'Table' },
            { mode: 'board' as ViewMode, icon: LayoutGrid, label: 'Board' },
            { mode: 'timeline' as ViewMode, icon: Clock, label: 'Timeline' },
            { mode: 'list' as ViewMode, icon: List, label: 'List' },
          ].map(({ mode, icon: Icon, label }) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                viewMode === mode ? 'bg-gray-100 text-gray-900' : 'text-gray-500 hover:bg-gray-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <select
            value={selectedProjectId || ''}
            onChange={(e) => setSelectedProjectId(e.target.value || null)}
            className="h-10 px-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Select project for new task"
          >
            <option value="">Select Project</option>
            {data?.projects?.map((project) => (
              <option key={project.id} value={project.id}>{project.name}</option>
            ))}
          </select>
          <Button onClick={() => setIsModalOpen(true)} disabled={!selectedProjectId} className="bg-blue-500 hover:bg-blue-600">
            <Plus className="w-4 h-4 mr-2" />
            Add new task
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="px-8 py-6">
        {loading ? (
          <div className="flex gap-6">
            {columns.map((col) => (
              <div key={col.id} className="flex-1 min-w-[280px]">
                <div className="h-6 bg-gray-200 rounded w-24 mb-4 animate-pulse" />
                <div className="space-y-3">
                  <div className="h-32 bg-gray-100 rounded-xl animate-pulse" />
                  <div className="h-32 bg-gray-100 rounded-xl animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : viewMode === 'table' ? (
          <TableView tasks={allTasks} onTaskClick={handleTaskClick} />
        ) : viewMode === 'list' ? (
          <ListView tasks={allTasks} onTaskClick={handleTaskClick} />
        ) : viewMode === 'timeline' ? (
          <TimelineView tasks={allTasks} onTaskClick={handleTaskClick} />
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
            <div className="flex gap-6 overflow-x-auto pb-4">
              {columns.map((column) => (
                <DroppableColumn key={column.id} id={column.id} title={column.title} color={column.color} count={tasksByStatus[column.id]?.length || 0}>
                  <SortableContext items={(tasksByStatus[column.id] || []).map((t) => t.id)} strategy={verticalListSortingStrategy}>
                    {(tasksByStatus[column.id] || []).map((task) => (
                      <DraggableTaskCard key={task.id} task={task} onTaskClick={handleTaskClick} />
                    ))}
                    {(tasksByStatus[column.id] || []).length === 0 && <div className="text-center py-8 text-gray-400 text-sm">No tasks</div>}
                  </SortableContext>
                </DroppableColumn>
              ))}
            </div>
            <DragOverlay>{activeTask ? <TaskCard task={activeTask} isDragging /> : null}</DragOverlay>
          </DndContext>
        )}
      </div>

      {/* Create Task Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create Task">
        <TaskForm onSubmit={handleTaskSubmit} onCancel={() => setIsModalOpen(false)} isLoading={creating} />
      </Modal>

      {/* Task Detail Modal */}
      {selectedTask && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-bold text-gray-900">{selectedTask.title}</h2>
              <button onClick={() => setSelectedTask(null)} className="p-2 hover:bg-gray-100 rounded-lg" aria-label="Close">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">Description</h3>
                <p className="text-gray-700">{selectedTask.description || 'No description'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">Status</h3>
                <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${
                  selectedTask.status === 'DONE' ? 'bg-green-100 text-green-700' :
                  selectedTask.status === 'IN_PROGRESS' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'
                }`}>{selectedTask.status.replace('_', ' ')}</span>
              </div>
              {selectedTask.dueDate && (
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-2">Due Date</h3>
                  <div className="flex items-center gap-2 text-gray-700">
                    <Calendar className="w-4 h-4" />
                    {new Date(selectedTask.dueDate).toLocaleDateString()}
                  </div>
                </div>
              )}
              {selectedTask.assigneeEmail && (
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-2">Assignee</h3>
                  <p className="text-gray-700">{selectedTask.assigneeEmail}</p>
                </div>
              )}
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-3">Comments ({selectedTask.comments?.length || 0})</h3>
                <div className="space-y-3 mb-4 max-h-48 overflow-y-auto">
                  {selectedTask.comments && selectedTask.comments.length > 0 ? (
                    selectedTask.comments.map((comment) => (
                      <div key={comment.id} className="bg-gray-50 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-purple-500" />
                          <span className="text-sm font-medium text-gray-700">{comment.authorEmail}</span>
                          <span className="text-xs text-gray-400">{new Date(comment.timestamp).toLocaleString()}</span>
                        </div>
                        <p className="text-sm text-gray-600 ml-8">{comment.content}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-gray-400 text-center py-4">No comments yet</p>
                  )}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Add a comment..."
                    className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
                  />
                  <button
                    onClick={handleAddComment}
                    disabled={!newComment.trim() || addingComment}
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
