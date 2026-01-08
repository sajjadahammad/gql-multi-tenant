import { Link } from 'react-router';
import { useOrganization } from '@/contexts/OrganizationContext';
import { Button } from '../ui/Button';

export function Header() {
  const { organizationSlug } = useOrganization();

  return (
    <header className="border-b bg-white">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-blue-600">
          Project Manager
        </Link>
        <nav className="flex items-center space-x-4">
          <Link to="/" className="text-gray-600 hover:text-gray-900">
            Dashboard
          </Link>
          <Link to="/projects" className="text-gray-600 hover:text-gray-900">
            Projects
          </Link>
          {organizationSlug && (
            <span className="text-sm text-gray-500">Org: {organizationSlug}</span>
          )}
        </nav>
      </div>
    </header>
  );
}
