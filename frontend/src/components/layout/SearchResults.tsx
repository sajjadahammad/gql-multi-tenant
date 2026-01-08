import { Link } from 'react-router';
import { Folder, CheckSquare, X } from 'lucide-react';
import type { Project, Task } from '@/types';

interface SearchResultsProps {
  projects: Project[];
  tasks: Task[];
  totalCount: number;
  loading: boolean;
  query: string;
  onClose: () => void;
}

export function SearchResults({ 
  projects, 
  tasks, 
  totalCount, 
  loading, 
  query,
  onClose 
}: SearchResultsProps) {
  if (!query) return null;

  return (
    <div 
      className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-lg border border-gray-200 max-h-96 overflow-y-auto z-50"
      role="listbox"
      aria-label="Search results"
    >
      <div className="p-3 border-b border-gray-100 flex items-center justify-between">
        <span className="text-sm text-gray-500">
          {loading ? 'Searching...' : `${totalCount} results for "${query}"`}
        </span>
        <button 
          onClick={onClose}
          className="p-1 hover:bg-gray-100 rounded"
          aria-label="Close search results"
        >
          <X className="w-4 h-4 text-gray-400" />
        </button>
      </div>

      {loading ? (
        <div className="p-4 text-center text-gray-500">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto" />
        </div>
      ) : totalCount === 0 ? (
        <div className="p-4 text-center text-gray-500">
          No results found for "{query}"
        </div>
      ) : (
        <div>
          {/* Projects Section */}
          {projects.length > 0 && (
            <div>
              <div className="px-3 py-2 bg-gray-50 text-xs font-medium text-gray-500 uppercase tracking-wider">
                Projects ({projects.length})
              </div>
              {projects.map((project) => (
                <Link
                  key={project.id}
                  to={`/projects/${project.name.toLowerCase().replace(/\s+/g, '-')}`}
                  onClick={onClose}
                  className="flex items-center gap-3 px-3 py-2 hover:bg-gray-50 transition-colors"
                  role="option"
                >
                  <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                    <Folder className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {project.name}
                    </p>
                    {project.description && (
                      <p className="text-xs text-gray-500 truncate">
                        {project.description}
                      </p>
                    )}
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    project.status === 'ACTIVE' ? 'bg-green-100 text-green-700' :
                    project.status === 'COMPLETED' ? 'bg-blue-100 text-blue-700' :
                    'bg-yellow-100 text-yellow-700'
                  }`}>
                    {project.status}
                  </span>
                </Link>
              ))}
            </div>
          )}

          {/* Tasks Section */}
          {tasks.length > 0 && (
            <div>
              <div className="px-3 py-2 bg-gray-50 text-xs font-medium text-gray-500 uppercase tracking-wider">
                Tasks ({tasks.length})
              </div>
              {tasks.map((task) => (
                <Link
                  key={task.id}
                  to={`/projects/${(task as Task & { project?: { name: string } }).project?.name?.toLowerCase().replace(/\s+/g, '-') || ''}`}
                  onClick={onClose}
                  className="flex items-center gap-3 px-3 py-2 hover:bg-gray-50 transition-colors"
                  role="option"
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    task.status === 'DONE' ? 'bg-green-100' :
                    task.status === 'IN_PROGRESS' ? 'bg-yellow-100' :
                    'bg-gray-100'
                  }`}>
                    <CheckSquare className={`w-4 h-4 ${
                      task.status === 'DONE' ? 'text-green-600' :
                      task.status === 'IN_PROGRESS' ? 'text-yellow-600' :
                      'text-gray-600'
                    }`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {task.title}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      in {(task as Task & { project?: { name: string } }).project?.name || 'Unknown Project'}
                    </p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    task.status === 'DONE' ? 'bg-green-100 text-green-700' :
                    task.status === 'IN_PROGRESS' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {task.status.replace('_', ' ')}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
