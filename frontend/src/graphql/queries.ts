import { gql } from '@apollo/client';

export const GET_ORGANIZATIONS = gql`
  query GetOrganizations {
    organizations {
      id
      name
      slug
      contactEmail
      createdAt
    }
  }
`;

export const GET_PROJECTS = gql`
  query GetProjects($organizationSlug: String!) {
    projects(organizationSlug: $organizationSlug) {
      id
      name
      description
      status
      dueDate
      createdAt
      organization {
        id
        name
        slug
        contactEmail
      }
      tasks {
        id
        title
        description
        status
        assigneeEmail
        dueDate
        createdAt
        comments {
          id
          content
          authorEmail
          timestamp
        }
      }
    }
  }
`;

export const GET_PROJECT = gql`
  query GetProject($id: ID!, $organizationSlug: String!) {
    project(id: $id, organizationSlug: $organizationSlug) {
      id
      name
      description
      status
      dueDate
      createdAt
      tasks {
        id
        title
        description
        status
        assigneeEmail
        dueDate
        createdAt
        comments {
          id
          content
          authorEmail
          timestamp
        }
      }
    }
  }
`;

export const GET_TASKS = gql`
  query GetTasks($projectId: ID!, $organizationSlug: String!) {
    tasks(projectId: $projectId, organizationSlug: $organizationSlug) {
      id
      title
      description
      status
      assigneeEmail
      dueDate
      createdAt
      comments {
        id
        content
        authorEmail
        timestamp
      }
    }
  }
`;

export const GET_PROJECT_STATS = gql`
  query GetProjectStats($projectId: ID!, $organizationSlug: String!) {
    projectStats(projectId: $projectId, organizationSlug: $organizationSlug) {
      totalTasks
      todoTasks
      inProgressTasks
      doneTasks
      completionRate
    }
  }
`;
