import { gql } from '@apollo/client';

// Task Subscriptions
export const TASK_CREATED_SUBSCRIPTION = gql`
  subscription OnTaskCreated($projectId: ID!, $organizationSlug: String!) {
    taskCreated(projectId: $projectId, organizationSlug: $organizationSlug) {
      id
      title
      description
      status
      assigneeEmail
      dueDate
      createdAt
      project {
        id
        name
      }
    }
  }
`;

export const TASK_UPDATED_SUBSCRIPTION = gql`
  subscription OnTaskUpdated($organizationSlug: String!, $projectId: ID) {
    taskUpdated(organizationSlug: $organizationSlug, projectId: $projectId) {
      id
      title
      description
      status
      assigneeEmail
      dueDate
      createdAt
      project {
        id
        name
      }
    }
  }
`;

export const TASK_DELETED_SUBSCRIPTION = gql`
  subscription OnTaskDeleted($organizationSlug: String!, $projectId: ID) {
    taskDeleted(organizationSlug: $organizationSlug, projectId: $projectId)
  }
`;

// Project Subscriptions
export const PROJECT_CREATED_SUBSCRIPTION = gql`
  subscription OnProjectCreated($organizationSlug: String!) {
    projectCreated(organizationSlug: $organizationSlug) {
      id
      name
      description
      status
      dueDate
      createdAt
      organization {
        id
        slug
        name
      }
    }
  }
`;

export const PROJECT_UPDATED_SUBSCRIPTION = gql`
  subscription OnProjectUpdated($organizationSlug: String!) {
    projectUpdated(organizationSlug: $organizationSlug) {
      id
      name
      description
      status
      dueDate
      createdAt
    }
  }
`;

// Comment Subscriptions
export const COMMENT_ADDED_SUBSCRIPTION = gql`
  subscription OnCommentAdded($taskId: ID!, $organizationSlug: String!) {
    commentAdded(taskId: $taskId, organizationSlug: $organizationSlug) {
      id
      content
      authorEmail
      timestamp
      task {
        id
        title
      }
    }
  }
`;
