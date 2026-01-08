import { useState, useMemo, useCallback } from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import { useOrganization } from '@/contexts/OrganizationContext';
import { useToast } from '@/contexts/ToastContext';
import { logger } from '@/lib/logger';
import { GET_PROJECTS } from '../graphql/queries';
import { CREATE_PROJECT, UPDATE_PROJECT, DELETE_PROJECT } from '../graphql/mutations';
import { ProjectList } from '../components/project/ProjectList';
import { ProjectForm } from '../components/project/ProjectForm';
import { SearchFilter, type FilterConfig } from '../components/ui/SearchFilter';
import { Container } from '../components/layout/Container';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import type { ProjectInput, Project } from '../types';

const projectFilters: FilterConfig[] = [
  {
    key: 'status',
    label: 'Status',
    options: [
      { label: 'Active', value: 'ACTIVE' },
      { label: 'Completed', value: 'COMPLETED' },
      { label: 'On Hold', value: 'ON_HOLD' },
    ],
  },
];

export function Projects() {
  const { organizationSlug } = useOrganization();
  const { showToast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<Project | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({});

  const { data, loading, error, refetch } = useQuery<{ projects: Project[] }>(GET_PROJECTS, {
    variables: { organizationSlug: organizationSlug || '' },
    skip: !organizationSlug,
  });

  const [createProject, { loading: creating }] = useMutation(CREATE_PROJECT, {
    onCompleted: () => {
      setIsModalOpen(false);
      refetch();
      showToast('Project created successfully!', 'success');
      logger.trackAction('project_created');
    },
    onError: (err) => {
      showToast(err.message, 'error');
      logger.error('Failed to create project', err);
    },
  });

  const [updateProject, { loading: updating }] = useMutation(UPDATE_PROJECT, {
    onCompleted: () => {
      setIsModalOpen(false);
      setEditingProject(null);
      refetch();
      showToast('Project updated successfully!', 'success');
      logger.trackAction('project_updated');
    },
    onError: (err) => {
      showToast(err.message, 'error');
      logger.error('Failed to update project', err);
    },
  });

  const [deleteProject, { loading: deleting }] = useMutation(DELETE_PROJECT, {
    onCompleted: () => {
      setDeleteConfirm(null);
      refetch();
      showToast('Project deleted successfully!', 'success');
      logger.trackAction('project_deleted');
    },
    onError: (err) => {
      showToast(err.message, 'error');
      logger.error('Failed to delete project', err);
    },
  });

  // Filter and search projects
  const filteredProjects = useMemo(() => {
    let projects = data?.projects || [];

    // Apply search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      projects = projects.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.description?.toLowerCase().includes(query)
      );
    }

    // Apply filters
    if (activeFilters.status) {
      projects = projects.filter((p) => p.status === activeFilters.status);
    }

    return projects;
  }, [data?.projects, searchQuery, activeFilters]);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    logger.trackAction('project_search', { query });
  }, []);

  const handleFilterChange = useCallback((filters: Record<string, string>) => {
    setActiveFilters(filters);
    logger.trackAction('project_filter', { filters });
  }, []);

  const handleSubmit = (input: ProjectInput) => {
    if (!organizationSlug) return;

    const graphqlInput = {
      name: input.name,
      description: input.description,
      status: input.status,
      dueDate: input.dueDate || null,
    };

    if (editingProject) {
      updateProject({
        variables: {
          id: editingProject.id,
          organizationSlug,
          input: graphqlInput,
        },
      });
    } else {
      createProject({
        variables: {
          organizationSlug,
          input: graphqlInput,
        },
      });
    }
  };

  const handleEdit = (project: Project) => {
    setEditingProject(project);
    setIsModalOpen(true);
  };

  const handleDelete = (project: Project) => {
    setDeleteConfirm(project);
  };

  const confirmDelete = () => {
    if (!deleteConfirm || !organizationSlug) return;
    deleteProject({
      variables: {
        id: deleteConfirm.id,
        organizationSlug,
      },
    });
  };

  if (!organizationSlug) {
    return (
      <Container>
        <div className="text-center text-gray-500 py-12" role="alert">
          Please select an organization first
        </div>
      </Container>
    );
  }

  if (error) {
    return (
      <Container>
        <div className="text-center text-red-600 py-12" role="alert">
          Error: {error.message}
        </div>
      </Container>
    );
  }

  const projectToEdit: Partial<ProjectInput> | undefined = editingProject
    ? {
        name: editingProject.name,
        description: editingProject.description,
        status: editingProject.status,
        dueDate: editingProject.dueDate,
      }
    : undefined;

  return (
    <Container>
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
            <p className="text-gray-500 text-sm mt-1">
              Manage your projects and track progress
            </p>
          </div>
          <Button onClick={() => setIsModalOpen(true)}>
            Create Project
          </Button>
        </div>

        {/* Search and Filters */}
        <SearchFilter
          placeholder="Search projects..."
          filters={projectFilters}
          onSearch={handleSearch}
          onFilterChange={handleFilterChange}
        />
      </div>

      {/* Results count */}
      {!loading && (
        <p className="text-sm text-gray-500 mb-4" aria-live="polite">
          Showing {filteredProjects.length} of {data?.projects?.length || 0} projects
        </p>
      )}

      <ProjectList
        projects={filteredProjects}
        loading={loading}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* Create/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingProject(null);
        }}
        title={editingProject ? 'Edit Project' : 'Create Project'}
      >
        <ProjectForm
          initialData={projectToEdit}
          onSubmit={handleSubmit}
          onCancel={() => {
            setIsModalOpen(false);
            setEditingProject(null);
          }}
          isLoading={creating || updating}
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Delete Project"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            Are you sure you want to delete <strong>{deleteConfirm?.name}</strong>? 
            This action cannot be undone and will also delete all associated tasks.
          </p>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
              Cancel
            </Button>
            <Button
              onClick={confirmDelete}
              disabled={deleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </Button>
          </div>
        </div>
      </Modal>
    </Container>
  );
}
