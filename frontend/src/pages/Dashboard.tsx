import { useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { useOrganization } from '@/contexts/OrganizationContext';
import { GET_PROJECTS } from '../graphql/queries';
import { ProjectList } from '../components/project/ProjectList';
import { Container } from '../components/layout/Container';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import type { Project } from '../types';

export function Dashboard() {
  const { organizationSlug, setOrganizationSlug } = useOrganization();
  const [slugInput, setSlugInput] = useState(organizationSlug || '');

  const { data, loading, error} = useQuery<{ projects: Project[] }>(GET_PROJECTS, {
    variables: { organizationSlug: organizationSlug || '' },
    skip: !organizationSlug,
  });

  const handleSetOrganization = () => {
    if (slugInput.trim()) {
      setOrganizationSlug(slugInput.trim());
    }
  };

  if (!organizationSlug) {
    return (
      <Container>
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle>Select Organization</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Organization Slug
                </label>
                <Input
                  value={slugInput}
                  onChange={(e) => setSlugInput(e.target.value)}
                  placeholder="Enter organization slug"
                  onKeyPress={(e) => e.key === 'Enter' && handleSetOrganization()}
                />
              </div>
              <Button onClick={handleSetOrganization} className="w-full">
                Set Organization
              </Button>
            </div>
          </CardContent>
        </Card>
      </Container>
    );
  }

  if (error) {
    return (
      <Container>
        <div className="text-center text-red-600">
          Error loading projects: {error.message}
        </div>
      </Container>
    );
  }

  return (
    <Container>
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
        <p className="text-gray-600">Organization: {organizationSlug}</p>
      </div>
      <ProjectList projects={data?.projects || []} loading={loading} />
    </Container>
  );
}
