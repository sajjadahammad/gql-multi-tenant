import { useSubscription } from '@apollo/client/react';
import { useOrganization } from '../contexts/OrganizationContext';
import {
  TASK_CREATED_SUBSCRIPTION,
  TASK_UPDATED_SUBSCRIPTION,
  TASK_DELETED_SUBSCRIPTION,
  PROJECT_CREATED_SUBSCRIPTION,
  PROJECT_UPDATED_SUBSCRIPTION,
  COMMENT_ADDED_SUBSCRIPTION,
} from '../graphql/subscriptions';
import type { Task, Project, TaskComment } from '../types';
import { logger } from '../lib/logger';
import { useEffect } from 'react';

interface UseTaskSubscriptionsOptions {
  projectId: string;
  onTaskCreated?: (task: Task) => void;
  onTaskUpdated?: (task: Task) => void;
  onTaskDeleted?: (taskId: string) => void;
}

/**
 * Hook to subscribe to task changes for a specific project.
 */
export function useTaskSubscriptions({
  projectId,
  onTaskCreated,
  onTaskUpdated,
  onTaskDeleted,
}: UseTaskSubscriptionsOptions) {
  const { organizationSlug } = useOrganization();

  // Subscribe to task created
  const { data: createdData } = useSubscription<{ taskCreated: Task }>(TASK_CREATED_SUBSCRIPTION, {
    variables: { projectId, organizationSlug },
    skip: !organizationSlug || !projectId,
  });

  // Subscribe to task updated
  const { data: updatedData } = useSubscription<{ taskUpdated: Task }>(TASK_UPDATED_SUBSCRIPTION, {
    variables: { organizationSlug, projectId },
    skip: !organizationSlug,
  });

  // Subscribe to task deleted
  const { data: deletedData } = useSubscription<{ taskDeleted: string }>(TASK_DELETED_SUBSCRIPTION, {
    variables: { organizationSlug, projectId },
    skip: !organizationSlug,
  });

  // Handle callbacks via useEffect
  useEffect(() => {
    if (createdData?.taskCreated) {
      logger.info('Task created via subscription', createdData.taskCreated);
      onTaskCreated?.(createdData.taskCreated);
    }
  }, [createdData?.taskCreated, onTaskCreated]);

  useEffect(() => {
    if (updatedData?.taskUpdated) {
      logger.info('Task updated via subscription', updatedData.taskUpdated);
      onTaskUpdated?.(updatedData.taskUpdated);
    }
  }, [updatedData?.taskUpdated, onTaskUpdated]);

  useEffect(() => {
    if (deletedData?.taskDeleted) {
      logger.info('Task deleted via subscription', deletedData.taskDeleted);
      onTaskDeleted?.(deletedData.taskDeleted);
    }
  }, [deletedData?.taskDeleted, onTaskDeleted]);

  return {
    taskCreated: createdData?.taskCreated,
    taskUpdated: updatedData?.taskUpdated,
    taskDeleted: deletedData?.taskDeleted,
  };
}

interface UseProjectSubscriptionsOptions {
  onProjectCreated?: (project: Project) => void;
  onProjectUpdated?: (project: Project) => void;
}

/**
 * Hook to subscribe to project changes for the current organization.
 */
export function useProjectSubscriptions({
  onProjectCreated,
  onProjectUpdated,
}: UseProjectSubscriptionsOptions = {}) {
  const { organizationSlug } = useOrganization();

  // Subscribe to project created
  const { data: createdData } = useSubscription<{ projectCreated: Project }>(PROJECT_CREATED_SUBSCRIPTION, {
    variables: { organizationSlug },
    skip: !organizationSlug,
  });

  // Subscribe to project updated
  const { data: updatedData } = useSubscription<{ projectUpdated: Project }>(PROJECT_UPDATED_SUBSCRIPTION, {
    variables: { organizationSlug },
    skip: !organizationSlug,
  });

  // Handle callbacks via useEffect
  useEffect(() => {
    if (createdData?.projectCreated) {
      logger.info('Project created via subscription', createdData.projectCreated);
      onProjectCreated?.(createdData.projectCreated);
    }
  }, [createdData?.projectCreated, onProjectCreated]);

  useEffect(() => {
    if (updatedData?.projectUpdated) {
      logger.info('Project updated via subscription', updatedData.projectUpdated);
      onProjectUpdated?.(updatedData.projectUpdated);
    }
  }, [updatedData?.projectUpdated, onProjectUpdated]);

  return {
    projectCreated: createdData?.projectCreated,
    projectUpdated: updatedData?.projectUpdated,
  };
}

interface UseCommentSubscriptionsOptions {
  taskId: string;
  onCommentAdded?: (comment: TaskComment) => void;
}

/**
 * Hook to subscribe to new comments on a specific task.
 */
export function useCommentSubscriptions({
  taskId,
  onCommentAdded,
}: UseCommentSubscriptionsOptions) {
  const { organizationSlug } = useOrganization();

  const { data } = useSubscription<{ commentAdded: TaskComment }>(COMMENT_ADDED_SUBSCRIPTION, {
    variables: { taskId, organizationSlug },
    skip: !organizationSlug || !taskId,
  });

  // Handle callback via useEffect
  useEffect(() => {
    if (data?.commentAdded) {
      logger.info('Comment added via subscription', data.commentAdded);
      onCommentAdded?.(data.commentAdded);
    }
  }, [data?.commentAdded, onCommentAdded]);

  return {
    commentAdded: data?.commentAdded,
  };
}
