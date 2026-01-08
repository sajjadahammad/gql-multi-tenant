import type { Project } from '../../types';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { useNavigate } from 'react-router';

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const navigate = useNavigate();

  const statusColors: Record<string, 'default' | 'success' | 'warning' | 'danger'> = {
    ACTIVE: 'default',
    COMPLETED: 'success',
    ON_HOLD: 'warning',
  };

  return (
    <Card
      className="cursor-pointer hover:shadow-md transition-shadow"
      onClick={() => navigate(`/projects/${project.id}`)}
    >
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{project.name}</CardTitle>
          <Badge variant={statusColors[project.status] || 'default'}>
            {project.status.replace('_', ' ')}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-600 line-clamp-2 mb-2">{project.description}</p>
        {project.dueDate && (
          <p className="text-xs text-gray-500">
            Due: {new Date(project.dueDate).toLocaleDateString()}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
