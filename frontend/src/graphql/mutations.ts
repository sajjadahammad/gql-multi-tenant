import { gql } from '@apollo/client';

export const CREATE_ORGANIZATION = gql`
  mutation CreateOrganization($input: OrganizationInput!) {
    createOrganization(input: $input) {
      organization {
        id
        name
        slug
        contactEmail
      }
    }
  }
`;

export const CREATE_PROJECT = gql`
  mutation CreateProject($organizationSlug: String!, $input: ProjectInput!) {
    createProject(organizationSlug: $organizationSlug, input: $input) {
      project {
        id
        name
        description
        status
        dueDate
        createdAt
      }
    }
  }
`;

export const UPDATE_PROJECT = gql`
  mutation UpdateProject($id: ID!, $organizationSlug: String!, $input: ProjectInput!) {
    updateProject(id: $id, organizationSlug: $organizationSlug, input: $input) {
      project {
        id
        name
        description
        status
        dueDate
        createdAt
      }
    }
  }
`;

export const CREATE_TASK = gql`
  mutation CreateTask($projectId: ID!, $organizationSlug: String!, $input: TaskInput!) {
    createTask(projectId: $projectId, organizationSlug: $organizationSlug, input: $input) {
      task {
        id
        title
        description
        status
        assigneeEmail
        dueDate
        createdAt
      }
    }
  }
`;

export const UPDATE_TASK = gql`
  mutation UpdateTask($id: ID!, $organizationSlug: String!, $input: TaskInput!) {
    updateTask(id: $id, organizationSlug: $organizationSlug, input: $input) {
      task {
        id
        title
        description
        status
        assigneeEmail
        dueDate
        createdAt
      }
    }
  }
`;

export const ADD_TASK_COMMENT = gql`
  mutation AddTaskComment($taskId: ID!, $organizationSlug: String!, $content: String!, $authorEmail: String!) {
    addTaskComment(taskId: $taskId, organizationSlug: $organizationSlug, content: $content, authorEmail: $authorEmail) {
      comment {
        id
        content
        authorEmail
        timestamp
      }
    }
  }
`;

export const DELETE_PROJECT = gql`
  mutation DeleteProject($id: ID!, $organizationSlug: String!) {
    deleteProject(id: $id, organizationSlug: $organizationSlug) {
      success
    }
  }
`;

export const DELETE_TASK = gql`
  mutation DeleteTask($id: ID!, $organizationSlug: String!) {
    deleteTask(id: $id, organizationSlug: $organizationSlug) {
      success
    }
  }
`;
