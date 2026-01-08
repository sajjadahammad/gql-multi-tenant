import { useNavigate } from 'react-router';
import { MoreVertical } from 'lucide-react';
import type { Project } from '../../types';

interface ProjectCardProps {
  project: Project;
  onEdit?: (project: Project) => void;
  onDelete?: (project: Project) => void;
}

// Color schemes for different projects
const colorSchemes = [
  { bg: 'bg-amber-50', progress: 'bg-blue-400', accent: 'text-amber-600' },
  { bg: 'bg-green-50', progress: 'bg-green-400', accent: 'text-green-600' },
  { bg: 'bg-blue-50', progress: 'bg-blue-400', accent: 'text-blue-600' },
  { bg: 'bg-purple-50', progress: 'bg-purple-400', accent: 'text-purple-600' },
  { bg: 'bg-pink-50', progress: 'bg-pink-400', accent: 'text-pink-600' },
  { bg: 'bg-orange-50', progress: 'bg-orange-400', accent: 'text-orange-600' },
];

export function ProjectCard({ project }: ProjectCardProps) {
  const navigate = useNavigate();
  
  // Get color scheme based on project id
  const colorIndex = parseInt(project.id) % colorSchemes.length;
  const colors = colorSchemes[colorIndex];

  // Calculate progress based on tasks
  const totalTasks = project.tasks?.length || 0;
  const completedTasks = project.tasks?.filter((t) => t.status === 'DONE').length || 0;
  const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Calculate days left
  const getDaysLeft = () => {
    if (!project.dueDate) return null;
    const due = new Date(project.dueDate);
    const now = new Date();
    const diff = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (diff < 0) return 'Overdue';
    if (diff === 0) return 'Due today';
    if (diff === 1) return '1 Day Left';
    if (diff <= 7) return `${diff} Days Left`;
    if (diff <= 14) return '2 week left';
    return `${Math.ceil(diff / 7)} week left`;
  };

  const daysLeft = getDaysLeft();
  const isOverdue = daysLeft === 'Overdue';

  const handleClick = () => {
    navigate(`/projects/${project.name.toLowerCase().replace(/\s+/g, '-')}`);
  };

  const handleMenuClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Could show a dropdown menu here
  };

  return (
    <div
      className={`${colors.bg} rounded-2xl p-5 cursor-pointer hover:shadow-lg transition-all duration-200`}
      onClick={handleClick}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs text-gray-500">
          {project.createdAt ? new Date(project.createdAt).toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
          }) : 'No date'}
        </span>
        <button
          onClick={handleMenuClick}
          className="p-1 hover:bg-white/50 rounded-lg transition-colors"
        >
          <MoreVertical className="w-4 h-4 text-gray-500" />
        </button>
      </div>

      {/* Title & Description */}
      <h3 className="font-semibold text-gray-900 mb-1">{project.name}</h3>
      <p className="text-sm text-gray-500 mb-4 line-clamp-1">
        {project.description || 'No description'}
      </p>

      {/* Progress */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className={`text-xs font-medium ${colors.accent}`}>Progress</span>
          <span className="text-xs text-gray-600">{progress}%</span>
        </div>
        <div className="h-1.5 bg-white rounded-full overflow-hidden">
          <div
            className={`h-full ${colors.progress} rounded-full transition-all duration-300`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between">
        {/* Avatars */}
        <div className="flex -space-x-2">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-orange-400 to-pink-500 border-2 border-white" />
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 border-2 border-white" />
          <div className="w-7 h-7 rounded-full bg-green-400 border-2 border-white flex items-center justify-center">
            <span className="text-[10px] text-white font-medium">+</span>
          </div>
        </div>

        {/* Due Date Badge */}
        {daysLeft && (
          <span
            className={`text-xs px-3 py-1.5 rounded-full font-medium ${
              isOverdue
                ? 'bg-red-100 text-red-600'
                : 'bg-green-100 text-green-600'
            }`}
          >
            {daysLeft}
          </span>
        )}
      </div>
    </div>
  );
}
