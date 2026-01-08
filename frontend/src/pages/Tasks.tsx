import { useState, useMemo, useCallback } from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import { Eye, Plus, Table, LayoutGrid, Clock, List } from 'lucide-react';
import { useOrganization } from '@/contexts/OrganizationContext';
import { useToast } from '@/contexts/ToastContext';
import { logger } from '@/lib/logger';
import { GET_PROJECTS } from '../graphql/queries';
import { CREATE_TASK, UPDATE_TASK, ADD_TASK_COMMENT } from '../graphql/mutations';
import {
  TaskCard,
  DraggableTaskCard,
  DroppableColumn,
  TableView,
  ListView,
  TimelineView,
  TaskDetailModal,
  TaskForm,
} from '../components/task';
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
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';

type TaskWithProject = Task & { projectName?: string; projectId?: string };
type ViewMode = 'board' | 'table' | 'timeline' | 'list';

const columns = [
  { id: 'TODO', title: 'To Do', color: 'bg-blue-400' },
  { id: 'IN_PROGRESS', title: 'In Progress', color: 'bg-orange-400' },
  { id: 'DONE', title: 'Done', color: 'bg-green-400' },
];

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
      showToast('Task updated!', 'success');
      logger.trackAction('task_status_changed');
    },
    onError: (err) => {
      showToast(err.message, 'error');
      logger.error('Failed to update task', err);
    },
  });

  const [addComment, { loading: addingComment }] = useMutation(ADD_TASK_COMMENT, {
    onCompleted: async () => {
      setNewComment('');
      const { data: refreshedData } = await refetch();
      // Update selectedTask with fresh data
      if (selectedTask && refreshedData?.projects) {
        const project = refreshedData.projects.find(p => p.id === selectedTask.projectId);
        const updatedTask = project?.tasks?.find(t => t.id === selectedTask.id);
        if (updatedTask) {
          setSelectedTask({ ...updatedTask, projectName: selectedTask.projectName, projectId: selectedTask.projectId });
        }
      }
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

  const filteredTasks: TaskWithProject[] = useMemo(() => {
    if (!selectedProjectId) return allTasks;
    return allTasks.filter((task) => task.projectId === selectedProjectId);
  }, [allTasks, selectedProjectId]);

  const tasksByStatus = useMemo(() => {
    const grouped: Record<string, TaskWithProject[]> = { TODO: [], IN_PROGRESS: [], DONE: [] };
    filteredTasks.forEach((task) => {
      if (grouped[task.status]) grouped[task.status].push(task);
      else grouped.TODO.push(task);
    });
    return grouped;
  }, [filteredTasks]);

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

  const currentProject = selectedProjectId 
    ? data?.projects?.find(p => p.id === selectedProjectId) 
    : null;

  const showProjectName = !selectedProjectId;

  if (!organizationSlug) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-3">
        <div className="text-center text-gray-500 text-sm" role="alert">Select an organization first</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-3">
        <div className="text-center text-red-600 text-sm" role="alert">Error: {error.message}</div>
      </div>
    );
  }

  return (
    <div className='p-4 sm:p-6 overflow-hidden'>
      <div className="min-h-screen bg-white p-4 sm:p-8 rounded-xl overflow-hidden">
        {/* Top Actions Bar */}
        <div className="flex items-center gap-2 mb-4">
          <select
            value={selectedProjectId || ''}
            onChange={(e) => setSelectedProjectId(e.target.value || null)}
            className="w-40 h-8 px-2 rounded-lg border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
            aria-label="Select project"
          >
            <option value="">All Projects</option>
            {data?.projects?.map((project) => (
              <option key={project.id} value={project.id}>{project.name}</option>
            ))}
          </select>
          <Button onClick={() => setIsModalOpen(true)} disabled={!selectedProjectId} className="bg-blue-500 hover:bg-blue-600 h-8 px-2 text-xs">
            <Plus className="w-4 h-4" />
          </Button>
        </div>

        {/* Breadcrumb */}
        <div className="text-[10px] sm:text-xs text-gray-500 mb-2">
          Projects / {currentProject?.name || 'All Tasks'}
        </div>
        {/* Header */}
        <div className="pb-3 border-b border-gray-100 mb-3">
          <h1 className="text-base sm:text-xl font-bold text-gray-900 mb-2">{currentProject?.name || 'All Tasks'}</h1>
          <div className="flex items-center gap-2 text-[10px] sm:text-xs">
            <Eye className="w-3 h-3 text-gray-400" />
            <span className="px-1.5 py-0.5 bg-pink-50 text-pink-600 rounded-full">🔒 Private</span>
          </div>
        </div>
        {/* View Tabs */}
        <div className="py-2 border-b border-gray-100 mb-3">
          <div className="flex items-center gap-0.5">
            {[
              { mode: 'table' as ViewMode, icon: Table },
              { mode: 'board' as ViewMode, icon: LayoutGrid },
              { mode: 'timeline' as ViewMode, icon: Clock },
              { mode: 'list' as ViewMode, icon: List },
            ].map(({ mode, icon: Icon }) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === mode ? 'bg-gray-100 text-gray-900' : 'text-gray-400 hover:bg-gray-50'
                }`}
                aria-label={mode}
              >
                <Icon className="w-4 h-4" />
              </button>
            ))}
          </div>
        </div>
        {/* Content */}
        <div className="overflow-hidden">
          {loading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : viewMode === 'table' ? (
            <div className="overflow-x-auto">
              <TableView tasks={filteredTasks} onTaskClick={handleTaskClick} showProjectName={showProjectName} />
            </div>
          ) : viewMode === 'list' ? (
            <ListView tasks={filteredTasks} onTaskClick={handleTaskClick} showProjectName={showProjectName} />
          ) : viewMode === 'timeline' ? (
            <TimelineView tasks={filteredTasks} onTaskClick={handleTaskClick} />
          ) : (
            <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
              <div className="overflow-x-auto -mx-4 px-4 sm:-mx-8 sm:px-8">
                <div className="flex gap-2 sm:gap-3 pb-2 min-w-max">
                  {columns.map((column) => (
                    <DroppableColumn key={column.id} id={column.id} title={column.title} color={column.color} count={tasksByStatus[column.id]?.length || 0}>
                      <SortableContext items={(tasksByStatus[column.id] || []).map((t) => t.id)} strategy={verticalListSortingStrategy}>
                        {(tasksByStatus[column.id] || []).map((task) => (
                          <DraggableTaskCard key={task.id} task={task} onTaskClick={handleTaskClick} showProjectName={showProjectName} />
                        ))}
                        {(tasksByStatus[column.id] || []).length === 0 && <div className="text-center py-4 text-gray-400 text-[10px]">No tasks</div>}
                      </SortableContext>
                    </DroppableColumn>
                  ))}
                </div>
              </div>
              <DragOverlay>{activeTask ? <TaskCard task={activeTask} isDragging showProjectName={showProjectName} /> : null}</DragOverlay>
            </DndContext>
          )}
        </div>
        {/* Create Task Modal */}
        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create Task">
          <TaskForm onSubmit={handleTaskSubmit} onCancel={() => setIsModalOpen(false)} isLoading={creating} />
        </Modal>
        {/* Task Detail Modal */}
        {selectedTask && (
          <TaskDetailModal
            task={selectedTask}
            onClose={() => setSelectedTask(null)}
            newComment={newComment}
            onCommentChange={setNewComment}
            onAddComment={handleAddComment}
            addingComment={addingComment}
          />
        )}
      </div>
    </div>
  );
}
