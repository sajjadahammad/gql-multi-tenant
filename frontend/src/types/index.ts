export interface Organization {
  id: string;
  name: string;
  slug: string;
  contactEmail: string;
  createdAt: string;
}

export interface Project {
  id: string;
  organization: Organization;
  name: string;
  description: string;
  status: 'ACTIVE' | 'COMPLETED' | 'ON_HOLD';
  dueDate?: string;
  createdAt: string;
  tasks?: Task[];
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  assigneeEmail?: string;
  dueDate?: string;
  createdAt: string;
  comments?: TaskComment[];
}

export interface TaskComment {
  id: string;
  taskId: string;
  content: string;
  authorEmail: string;
  timestamp: string;
}

export interface ProjectStats {
  totalTasks: number;
  todoTasks: number;
  inProgressTasks: number;
  doneTasks: number;
  completionRate: number;
}

export interface ProjectInput {
  name: string;
  description?: string;
  status?: 'ACTIVE' | 'COMPLETED' | 'ON_HOLD';
  dueDate?: string;
}

export interface TaskInput {
  title: string;
  description?: string;
  status?: 'TODO' | 'IN_PROGRESS' | 'DONE';
  assigneeEmail?: string;
  dueDate?: string;
}

export interface SearchResult {
  projects: Project[];
  tasks: Task[];
  totalCount: number;
}
