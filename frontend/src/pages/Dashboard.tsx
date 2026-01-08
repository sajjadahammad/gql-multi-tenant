import { useState, useMemo } from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import { Calendar } from 'lucide-react';
import { useOrganization } from '@/contexts/OrganizationContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { GET_ORGANIZATIONS, GET_PROJECTS } from '../graphql/queries';
import { CREATE_ORGANIZATION } from '../graphql/mutations';
import { Container } from '../components/layout/Container';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { StatsCards } from '../components/dashboard/StatsCards';
import { PerformanceChart } from '../components/dashboard/PerformanceChart';
import { CurrentTasks } from '../components/dashboard/CurrentTasks';
import type { Project, Organization, Task } from '../types';

export function Dashboard() {
  const { organizationSlug, setOrganizationSlug } = useOrganization();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newOrgName, setNewOrgName] = useState('');
  const [newOrgEmail, setNewOrgEmail] = useState('');

  const { data: orgsData, loading: orgsLoading, refetch: refetchOrgs } = useQuery<{ organizations: Organization[] }>(GET_ORGANIZATIONS);

  const { data, loading } = useQuery<{ projects: Project[] }>(GET_PROJECTS, {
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
      showToast('Organization created successfully!', 'success');
    },
    onError: (error) => {
      showToast(error.message, 'error');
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
    showToast(`Switched to ${slug}`, 'info');
  };

  // Calculate stats
  const projects = data?.projects || [];
  const allTasks: (Task & { projectName: string })[] = useMemo(() => {
    return projects.flatMap((p) => 
      (p.tasks || []).map((t) => ({ ...t, projectName: p.name }))
    );
  }, [projects]);
  
  const completedTasks = allTasks.filter((t) => t.status === 'DONE');
  const pendingTasks = allTasks.filter((t) => t.status !== 'DONE');
  const inProgressProjects = projects.filter((p) => p.status === 'ACTIVE');
  const completionRate = allTasks.length > 0 
    ? Math.round((completedTasks.length / allTasks.length) * 100) 
    : 0;

  // Format current date
  const currentDate = new Date().toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  if (!organizationSlug) {
    return (
      <Container>
        <Card className="max-w-md mx-auto mt-12 shadow-xl">
          <CardHeader>
            <CardTitle className="text-xl">Select or Create Organization</CardTitle>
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
                  <div className="space-y-2" role="listbox" aria-label="Select organization">
                    {orgsData.organizations.map((org) => (
                      <button
                        key={org.id}
                        onClick={() => handleSelectOrganization(org.slug)}
                        className="w-full text-left p-3 border rounded-lg hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
                        role="option"
                        aria-selected="false"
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
                  <label htmlFor="org-name" className="block text-sm font-medium text-gray-700 mb-1">
                    Organization Name
                  </label>
                  <Input
                    id="org-name"
                    value={newOrgName}
                    onChange={(e) => setNewOrgName(e.target.value)}
                    placeholder="My Company"
                    aria-required="true"
                  />
                </div>
                <div>
                  <label htmlFor="org-email" className="block text-sm font-medium text-gray-700 mb-1">
                    Contact Email
                  </label>
                  <Input
                    id="org-email"
                    type="email"
                    value={newOrgEmail}
                    onChange={(e) => setNewOrgEmail(e.target.value)}
                    placeholder="contact@company.com"
                    aria-required="true"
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

  return (
    <Container>
      {/* Header Section */}
      <header className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Hello, {user?.name || 'User'}
            </h1>
            <p className="text-gray-500 mt-1">
              Track team progress here. You almost reach a goal!
            </p>
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <span>{currentDate}</span>
            <Calendar className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>
      </header>

      {/* Stats Cards */}
      <StatsCards
        totalProjects={projects.length}
        inProgressProjects={inProgressProjects.length}
        totalTasks={allTasks.length}
        completedTasks={completedTasks.length}
        pendingTasks={pendingTasks.length}
      />

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        <PerformanceChart />
        <CurrentTasks tasks={allTasks} completionRate={completionRate} />
      </div>

      {/* Loading State */}
      {loading && (
        <div className="text-center py-12 text-gray-500" role="status" aria-live="polite">
          Loading dashboard data...
        </div>
      )}
    </Container>
  );
}
