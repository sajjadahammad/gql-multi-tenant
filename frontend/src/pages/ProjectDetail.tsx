import { useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { useQuery, useMutation } from '@apollo/client/react';
import { useOrganization } from '@/contexts/OrganizationContext';
import { useToast } from '@/contexts/ToastContext';
import { GET_PROJECT, GET_PROJECT_STATS } from '../graphql/queries';
import { CREATE_TASK, UPDATE_TASK, ADD_TASK_COMMENT } from '../graphql/mutations';
import { TaskBoard } from '../components/task/TaskBoard';
import { TaskForm } from '../components/task/TaskForm';
import { ProjectStats as ProjectStatsComponent } from '../components/project/ProjectStats';
import { CommentList } from '../components/task/CommentList';
import { Container } from '../components/layout/Container';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Textarea } from '../components/ui/Textarea';
import type { Task, TaskInput, Project, ProjectStats } from '../types';

export function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { organizationSlug } = useOrganization();
  const { showToast } = useToast();
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [editingTask, setEditingTask] = useState<string | null>(null);
  const [commentContent, setCommentContent] = useState('');
  const [commentAuthor, setCommentAuthor] = useState('');

  const { data, loading, error, refetch } = useQuery<{ project: Project }>(GET_PROJECT, {
    variables: { id, organizationSlug: organizationSlug || '' },
    skip: !id || !organizationSlug,
  });

  const { data: statsData, refetch: refetchStats } = useQuery<{ projectStats: ProjectStats }>(GET_PROJECT_STATS, {
    variables: { projectId: id, organizationSlug: organizationSlug || '' },
    skip: !id || !organizationSlug,
  });

  const [createTask, { loading: creating }] = useMutation(CREATE_TASK, {
    onCompleted: () => {
      setIsTaskModalOpen(false);
      refetch();
      refetchStats();
      showToast('Task created successfully!', 'success');
    },
    onError: (err) => {
      showToast(err.message, 'error');
    },
  });

  const [updateTask, { loading: updating }] = useMutation(UPDATE_TASK, {
    onCompleted: () => {
      setIsTaskModalOpen(false);
      setEditingTask(null);
      refetch();
      refetchStats();
      showToast('Task updated successfully!', 'success');
    },
    onError: (err) => {
      showToast(err.message, 'error');
    },
  });

  const [addComment, { loading: addingComment }] = useMutation(ADD_TASK_COMMENT, {
    onCompleted: () => {
      setIsCommentModalOpen(false);
      setCommentContent('');
      setCommentAuthor('');
      setSelectedTask(null);
      refetch();
      showToast('Comment added successfully!', 'success');
    },
    onError: (err) => {
      showToast(err.message, 'error');
    },
  });

  const handleTaskSubmit = (input: TaskInput) => {
    if (!id || !organizationSlug) return;

    const graphqlInput = {
      title: input.title,
      description: input.description,
      status: input.status,
      assigneeEmail: input.assigneeEmail || null,
      dueDate: input.dueDate || null,
    };

    if (editingTask) {
      updateTask({
        variables: {
          id: editingTask,
          organizationSlug,
          input: graphqlInput,
        },
      });
    } else {
      createTask({
        variables: {
          projectId: id,
          organizationSlug,
          input: graphqlInput,
        },
      });
    }
  };

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
    setIsCommentModalOpen(true);
  };

  const handleTaskStatusChange = (taskId: string, newStatus: 'TODO' | 'IN_PROGRESS' | 'DONE') => {
    if (!organizationSlug) return;
    
    const task = data?.project?.tasks?.find((t) => t.id === taskId);
    if (!task) return;

    updateTask({
      variables: {
        id: taskId,
        organizationSlug,
        input: {
          title: task.title,
          description: task.description,
          status: newStatus,
          assigneeEmail: task.assigneeEmail || null,
          dueDate: task.dueDate || null,
        },
      },
    });
  };

  const handleAddComment = () => {
    if (!selectedTask || !commentContent || !commentAuthor || !organizationSlug) return;

    addComment({
      variables: {
        taskId: selectedTask.id,
        organizationSlug,
        content: commentContent,
        authorEmail: commentAuthor,
      },
    });
  };

  if (!organizationSlug) {
    return (
      <Container>
        <div className="text-center text-gray-500 py-12">
          Please select an organization first
        </div>
      </Container>
    );
  }

  if (error) {
    return (
      <Container>
        <div className="text-center text-red-600 py-12">Error: {error.message}</div>
      </Container>
    );
  }

  if (loading) {
    return (
      <Container>
        <div className="text-center text-gray-500 py-12">Loading project...</div>
      </Container>
    );
  }

  const project = data?.project;
  const stats = statsData?.projectStats;
  const taskToEdit = editingTask && project?.tasks
    ? project.tasks.find((t: Task) => t.id === editingTask)
    : undefined;

  return (
    <Container>
      <div className="mb-6">
        <Button variant="outline" onClick={() => navigate('/projects')} className="mb-4">
          ← Back to Projects
        </Button>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">{project?.name}</h1>
        <p className="text-gray-500 mb-4">{project?.description}</p>
        {stats && <ProjectStatsComponent stats={stats} />}
      </div>

      <div className="mb-6">
        <Button onClick={() => setIsTaskModalOpen(true)}>Create Task</Button>
      </div>

      <TaskBoard
        tasks={project?.tasks || []}
        onTaskClick={handleTaskClick}
        onTaskStatusChange={handleTaskStatusChange}
        loading={loading}
      />

      <Modal
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false);
          setEditingTask(null);
        }}
        title={editingTask ? 'Edit Task' : 'Create Task'}
      >
        <TaskForm
          initialData={taskToEdit}
          onSubmit={handleTaskSubmit}
          onCancel={() => {
            setIsTaskModalOpen(false);
            setEditingTask(null);
          }}
          isLoading={creating || updating}
        />
      </Modal>

      <Modal
        isOpen={isCommentModalOpen}
        onClose={() => {
          setIsCommentModalOpen(false);
          setSelectedTask(null);
          setCommentContent('');
          setCommentAuthor('');
        }}
        title={`Comments - ${selectedTask?.title}`}
      >
        <div className="space-y-4">
          <CommentList comments={selectedTask?.comments || []} />
          <div className="border-t pt-4">
            <h3 className="font-semibold mb-3">Add Comment</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Your Email
                </label>
                <Input
                  type="email"
                  value={commentAuthor}
                  onChange={(e) => setCommentAuthor(e.target.value)}
                  placeholder="your@email.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Comment
                </label>
                <Textarea
                  value={commentContent}
                  onChange={(e) => setCommentContent(e.target.value)}
                  rows={4}
                  placeholder="Write your comment..."
                />
              </div>
              <Button
                onClick={handleAddComment}
                disabled={!commentContent || !commentAuthor || addingComment}
                className="w-full"
              >
                {addingComment ? 'Adding...' : 'Add Comment'}
              </Button>
            </div>
          </div>
        </div>
      </Modal>
    </Container>
  );
}
