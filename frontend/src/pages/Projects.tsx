import { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import { useOrganization } from '@/contexts/OrganizationContext';
import { GET_PROJECTS } from '../graphql/queries';
import { CREATE_PROJECT, UPDATE_PROJECT } from '../graphql/mutations';
import { ProjectList } from '../components/project/ProjectList';
import { ProjectForm } from '../components/project/ProjectForm';
import { Container } from '../components/layout/Container';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import type { ProjectInput, Project } from '../types';

export function Projects() {
  const { organizationSlug } = useOrganization();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<string | null>(null);

  const { data, loading, error, refetch } = useQuery<{ projects: Project[] }>(GET_PROJECTS, {
    variables: { organizationSlug: organizationSlug || '' },
    skip: !organizationSlug,
  });

  const [createProject, { loading: creating }] = useMutation(CREATE_PROJECT, {
    onCompleted: () => {
      setIsModalOpen(false);
      refetch();
    },
  });

  const [updateProject, { loading: updating }] = useMutation(UPDATE_PROJECT, {
    onCompleted: () => {
      setIsModalOpen(false);
      setEditingProject(null);
      refetch();
    },
  });

  const handleSubmit = (input: ProjectInput) => {
    if (!organizationSlug) return;

    // Convert camelCase to snake_case for GraphQL
    const graphqlInput = {
      name: input.name,
      description: input.description,
      status: input.status,
      due_date: input.dueDate || null,
    };

    if (editingProject) {
      updateProject({
        variables: {
          id: editingProject,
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

  if (!organizationSlug) {
    return (
      <Container>
        <div className="text-center text-gray-500">Please select an organization first</div>
      </Container>
    );
  }

  if (error) {
    return (
      <Container>
        <div className="text-center text-red-600">Error: {error.message}</div>
      </Container>
    );
  }

  const projectToEdit: Partial<ProjectInput> | undefined = editingProject
    ? (() => {
        const project = data?.projects.find((p: Project) => p.id === editingProject);
        return project ? {
          name: project.name,
          description: project.description,
          status: project.status,
          dueDate: project.dueDate,
        } : undefined;
      })()
    : undefined;

  return (
    <Container>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Projects</h1>
        <Button onClick={() => setIsModalOpen(true)}>Create Project</Button>
      </div>

      <ProjectList projects={data?.projects || []} loading={loading} />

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
    </Container>
  );
}
