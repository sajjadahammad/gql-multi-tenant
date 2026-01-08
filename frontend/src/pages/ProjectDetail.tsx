import { useState, useMemo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router';
import { useQuery, useMutation } from '@apollo/client/react';
import { Eye, Plus, Table, LayoutGrid, Clock, List, ChevronLeft } from 'lucide-react';
import { useOrganization } from '@/contexts/OrganizationContext';
import { useToast } from '@/contexts/ToastContext';
import { logger } from '@/lib/logger';
import { GET_PROJECT, GET_PROJECT_STATS } from '../graphql/queries';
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
import { ProjectStats as ProjectStatsComponent } from '../components/project/ProjectStats';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import type { Project, Task, TaskInput, ProjectStats } from '../types';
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

type ViewMode = 'board' | 'table' | 'timeline' | 'list';

const columns = [
  { id: 'TODO', title: 'To Do', color: 'bg-blue-400' },
  { id: 'IN_PROGRESS', title: 'In Progress', color: 'bg-orange-400' },
  { id: 'DONE', title: 'Done', color: 'bg-green-400' },
];

export function ProjectDetail() {
  const { projectName } = useParams<{ projectName: string }>();
  const navigate = useNavigate();
  const { organizationSlug } = useOrganization();
  const { showToast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('board');
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [newComment, setNewComment] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor)
  );

  const decodedProjectName = projectName?.replace(/-/g, ' ') || '';

  const { data, loading, error, refetch } = useQuery<{ project: Project }>(GET_PROJECT, {
    variables: { name: decodedProjectName, organizationSlug: organizationSlug || '' },
    skip: !projectName || !organizationSlug,
  });

  const { data: statsData, refetch: refetchStats } = useQuery<{ projectStats: ProjectStats }>(GET_PROJECT_STATS, {
    variables: { projectId: data?.project?.id, organizationSlug: organizationSlug || '' },
    skip: !data?.project?.id || !organizationSlug,
  });

  const [createTask, { loading: creating }] = useMutation(CREATE_TASK, {
    onCompleted: () => {
      setIsModalOpen(false);
      refetch();
      refetchStats();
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
      refetchStats();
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
      if (selectedTask && refreshedData?.project?.tasks) {
        const updatedTask = refreshedData.project.tasks.find(t => t.id === selectedTask.id);
        if (updatedTask) {
          setSelectedTask(updatedTask);
        }
      }
      showToast('Comment added!', 'success');
    },
    onError: (err) => {
      showToast(err.message, 'error');
    },
  });

  const project = data?.project;
  const tasks = project?.tasks || [];
  const stats = statsData?.projectStats;

  const tasksByStatus = useMemo(() => {
    const grouped: Record<string, Task[]> = { TODO: [], IN_PROGRESS: [], DONE: [] };
    tasks.forEach((task) => {
      if (grouped[task.status]) grouped[task.status].push(task);
      else grouped.TODO.push(task);
    });
    return grouped;
  }, [tasks]);

  const handleTaskSubmit = (input: TaskInput) => {
    if (!project?.id || !organizationSlug) return;
    createTask({
      variables: {
        projectId: project.id,
        organizationSlug,
        input: { title: input.title, description: input.description, status: input.status, assigneeEmail: input.assigneeEmail || null, dueDate: input.dueDate || null },
      },
    });
  };

  const handleTaskStatusChange = useCallback((taskId: string, newStatus: string) => {
    if (!organizationSlug) return;
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    const statusMap: Record<string, 'TODO' | 'IN_PROGRESS' | 'DONE'> = { TODO: 'TODO', IN_PROGRESS: 'IN_PROGRESS', DONE: 'DONE' };
    updateTask({
      variables: {
        id: taskId,
        organizationSlug,
        input: { title: task.title, description: task.description, status: statusMap[newStatus] || 'TODO', assigneeEmail: task.assigneeEmail || null, dueDate: task.dueDate || null },
      },
    });
  }, [organizationSlug, tasks, updateTask]);

  const handleAddComment = () => {
    if (!selectedTask || !newComment.trim() || !organizationSlug) return;
    addComment({
      variables: { taskId: selectedTask.id, organizationSlug, content: newComment.trim(), authorEmail: 'user@example.com' },
    });
  };

  const handleTaskClick = (task: Task) => {
    const fullTask = tasks.find(t => t.id === task.id);
    setSelectedTask(fullTask || task);
  };

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find((t) => t.id === event.active.id);
    if (task) setActiveTask(task);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);
    if (!over) return;
    const column = columns.find((col) => col.id === over.id);
    if (column) handleTaskStatusChange(active.id as string, column.id);
  };

  if (!organizationSlug) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-6">
        <div className="text-center text-gray-500 text-sm" role="alert">Select an organization first</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-6">
        <div className="text-center text-red-600 text-sm" role="alert">Error: {error.message}</div>
      </div>
    );
  }

  return (
    <div className='p-4 sm:p-6 overflow-hidden'>
      <div className="min-h-screen bg-white rounded-xl p-4 sm:p-6 overflow-hidden">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-[10px] sm:text-xs text-gray-500 mb-2">
          <button onClick={() => navigate('/projects')} className="hover:text-gray-700 flex items-center gap-1">
            <ChevronLeft className="w-3 h-3" />
            Projects
          </button>
          <span>/</span>
          <span className="text-gray-700">{project?.name || decodedProjectName}</span>
        </div>
        {/* Header */}
        <div className="pb-4 border-b border-gray-100 mb-4">
          <h1 className="text-lg sm:text-2xl font-bold text-gray-900 mb-2">{project?.name || 'Loading...'}</h1>
          {project?.description && (
            <p className="text-xs sm:text-sm text-gray-500 mb-3">{project.description}</p>
          )}
          <div className="flex items-center gap-2 text-[10px] sm:text-xs">
            <Eye className="w-3 h-3 text-gray-400" />
            <span className="px-1.5 py-0.5 bg-pink-50 text-pink-600 rounded-full">🔒 Private</span>
            {stats && (
              <span className="text-gray-500">
                {stats.totalTasks} tasks · {stats.completionRate.toFixed(0)}% complete
              </span>
            )}
          </div>
        </div>
        {/* Stats */}
        {stats && <ProjectStatsComponent stats={stats} />}
        {/* View Tabs & Actions */}
        <div className="py-3 border-b border-gray-100 mb-4">
          <div className="flex items-center justify-between gap-2">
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
            <Button onClick={() => setIsModalOpen(true)} className="bg-blue-500 hover:bg-blue-600 h-8 px-3 text-xs">
              <Plus className="w-4 h-4 mr-1" />
              Add Task
            </Button>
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
              <TableView tasks={tasks} onTaskClick={handleTaskClick} />
            </div>
          ) : viewMode === 'list' ? (
            <ListView tasks={tasks} onTaskClick={handleTaskClick} />
          ) : viewMode === 'timeline' ? (
            <TimelineView tasks={tasks} onTaskClick={handleTaskClick} />
          ) : (
            <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
              <div className="overflow-x-auto -mx-4 px-4 sm:-mx-6 sm:px-6">
                <div className="flex gap-2 sm:gap-3 pb-2 min-w-max">
                  {columns.map((column) => (
                    <DroppableColumn key={column.id} id={column.id} title={column.title} color={column.color} count={tasksByStatus[column.id]?.length || 0}>
                      <SortableContext items={(tasksByStatus[column.id] || []).map((t) => t.id)} strategy={verticalListSortingStrategy}>
                        {(tasksByStatus[column.id] || []).map((task) => (
                          <DraggableTaskCard key={task.id} task={task} onTaskClick={handleTaskClick} />
                        ))}
                        {(tasksByStatus[column.id] || []).length === 0 && <div className="text-center py-4 text-gray-400 text-[10px]">No tasks</div>}
                      </SortableContext>
                    </DroppableColumn>
                  ))}
                </div>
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
