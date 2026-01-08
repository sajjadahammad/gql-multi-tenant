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
  query GetProjects($organizationSlug: String!, $filter: ProjectFilterInput, $sortBy: ProjectSortField, $sortOrder: SortOrder, $limit: Int, $offset: Int) {
    projects(organizationSlug: $organizationSlug, filter: $filter, sortBy: $sortBy, sortOrder: $sortOrder, limit: $limit, offset: $offset) {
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
  query GetProject($id: ID, $name: String, $organizationSlug: String!) {
    project(id: $id, name: $name, organizationSlug: $organizationSlug) {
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
  query GetTasks($projectId: ID!, $organizationSlug: String!, $filter: TaskFilterInput, $sortBy: TaskSortField, $sortOrder: SortOrder, $limit: Int, $offset: Int) {
    tasks(projectId: $projectId, organizationSlug: $organizationSlug, filter: $filter, sortBy: $sortBy, sortOrder: $sortOrder, limit: $limit, offset: $offset) {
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

export const GET_ALL_TASKS = gql`
  query GetAllTasks($organizationSlug: String!, $filter: TaskFilterInput, $sortBy: TaskSortField, $sortOrder: SortOrder, $limit: Int, $offset: Int) {
    allTasks(organizationSlug: $organizationSlug, filter: $filter, sortBy: $sortBy, sortOrder: $sortOrder, limit: $limit, offset: $offset) {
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


export const SEARCH = gql`
  query Search($organizationSlug: String!, $query: String!, $limit: Int) {
    search(organizationSlug: $organizationSlug, query: $query, limit: $limit) {
      projects {
        id
        name
        description
        status
        dueDate
      }
      tasks {
        id
        title
        description
        status
        assigneeEmail
        project {
          id
          name
        }
      }
      totalCount
    }
  }
`;
