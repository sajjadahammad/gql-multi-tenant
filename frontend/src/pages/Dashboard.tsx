import { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import { useOrganization } from '@/contexts/OrganizationContext';
import { GET_ORGANIZATIONS, GET_PROJECTS } from '../graphql/queries';
import { CREATE_ORGANIZATION } from '../graphql/mutations';
import { ProjectList } from '../components/project/ProjectList';
import { Container } from '../components/layout/Container';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import type { Project, Organization } from '../types';

export function Dashboard() {
  const { organizationSlug, setOrganizationSlug } = useOrganization();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newOrgName, setNewOrgName] = useState('');
  const [newOrgEmail, setNewOrgEmail] = useState('');

  const { data: orgsData, loading: orgsLoading, refetch: refetchOrgs } = useQuery<{ organizations: Organization[] }>(GET_ORGANIZATIONS);

  const { data, loading, error } = useQuery<{ projects: Project[] }>(GET_PROJECTS, {
    variables: { organizationSlug: organizationSlug || '' },
    skip: !organizationSlug,
  });

  const [createOrganization, { loading: creating }] = useMutation<{
    createOrganization: { organization: Organization };
  }>(CREATE_ORGANIZATION, {
    onCompleted: (data) => {
      const slug = data.createOrganization.organization.slug;
      setOrganizationSlug(slug);
      setShowCreateForm(false);
      setNewOrgName('');
      setNewOrgEmail('');
      refetchOrgs();
    },
    onError: (error) => {
      alert(error.message);
    },
  });

  const handleCreateOrganization = () => {
    if (!newOrgName.trim() || !newOrgEmail.trim()) return;
    createOrganization({
      variables: {
        input: {
          name: newOrgName.trim(),
          contactEmail: newOrgEmail.trim(),
        },
      },
    });
  };

  const handleSelectOrganization = (slug: string) => {
    setOrganizationSlug(slug);
  };

  if (!organizationSlug) {
    return (
      <Container>
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle>Select or Create Organization</CardTitle>
          </CardHeader>
          <CardContent>
            {orgsLoading ? (
              <p className="text-gray-500">Loading organizations...</p>
            ) : orgsData?.organizations && orgsData.organizations.length > 0 ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Existing Organizations
                  </label>
                  <div className="space-y-2">
                    {orgsData.organizations.map((org) => (
                      <button
                        key={org.id}
                        onClick={() => handleSelectOrganization(org.slug)}
                        className="w-full text-left p-3 border rounded-md hover:bg-gray-50 transition-colors"
                      >
                        <div className="font-medium">{org.name}</div>
                        <div className="text-sm text-gray-500">{org.slug}</div>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="border-t pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setShowCreateForm(!showCreateForm)}
                    className="w-full"
                  >
                    {showCreateForm ? 'Cancel' : 'Create New Organization'}
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-gray-500 mb-4">No organizations found. Create one to get started.</p>
            )}

            {(showCreateForm || !orgsData?.organizations?.length) && (
              <div className="space-y-4 mt-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Organization Name
                  </label>
                  <Input
                    value={newOrgName}
                    onChange={(e) => setNewOrgName(e.target.value)}
                    placeholder="My Company"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Contact Email
                  </label>
                  <Input
                    type="email"
                    value={newOrgEmail}
                    onChange={(e) => setNewOrgEmail(e.target.value)}
                    placeholder="contact@company.com"
                  />
                </div>
                <Button
                  onClick={handleCreateOrganization}
                  disabled={creating || !newOrgName.trim() || !newOrgEmail.trim()}
                  className="w-full"
                >
                  {creating ? 'Creating...' : 'Create Organization'}
                </Button>
              </div>
            )}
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
