import { Calendar, X, Send } from 'lucide-react';
import type { Task } from '../../types';

interface TaskDetailModalProps {
  task: Task;
  onClose: () => void;
  newComment: string;
  onCommentChange: (value: string) => void;
  onAddComment: () => void;
  addingComment?: boolean;
}

export function TaskDetailModal({ 
  task, 
  onClose, 
  newComment, 
  onCommentChange, 
  onAddComment,
  addingComment 
}: TaskDetailModalProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50">
      <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-md max-h-[85vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-3 border-b">
          <h2 className="text-sm sm:text-base font-bold text-gray-900 truncate pr-2">{task.title}</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg" aria-label="Close">
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-3">
          <div>
            <h3 className="text-[10px] font-medium text-gray-500 mb-1">Description</h3>
            <p className="text-xs text-gray-700">{task.description || 'No description'}</p>
          </div>
          <div className="flex items-center gap-3">
            <div>
              <h3 className="text-[10px] font-medium text-gray-500 mb-1">Status</h3>
              <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-medium ${
                task.status === 'DONE' ? 'bg-green-100 text-green-700' :
                task.status === 'IN_PROGRESS' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'
              }`}>{task.status.replace('_', ' ')}</span>
            </div>
            {task.dueDate && (
              <div>
                <h3 className="text-[10px] font-medium text-gray-500 mb-1">Due</h3>
                <div className="flex items-center gap-1 text-xs text-gray-700">
                  <Calendar className="w-3 h-3" />
                  {new Date(task.dueDate).toLocaleDateString()}
                </div>
              </div>
            )}
          </div>
          {task.assigneeEmail && (
            <div>
              <h3 className="text-[10px] font-medium text-gray-500 mb-1">Assignee</h3>
              <p className="text-xs text-gray-700">{task.assigneeEmail}</p>
            </div>
          )}
          <div>
            <h3 className="text-[10px] font-medium text-gray-500 mb-2">Comments ({task.comments?.length || 0})</h3>
            <div className="space-y-2 mb-2 max-h-32 overflow-y-auto">
              {task.comments && task.comments.length > 0 ? (
                task.comments.map((comment) => (
                  <div key={comment.id} className="bg-gray-50 rounded-lg p-2">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <div className="w-4 h-4 rounded-full bg-linear-to-br from-blue-400 to-purple-500" />
                      <span className="text-[10px] font-medium text-gray-700 truncate">{comment.authorEmail}</span>
                    </div>
                    <p className="text-[10px] text-gray-600 ml-5">{comment.content}</p>
                  </div>
                ))
              ) : (
                <p className="text-[10px] text-gray-400 text-center py-2">No comments</p>
              )}
            </div>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={newComment}
                onChange={(e) => onCommentChange(e.target.value)}
                placeholder="Add comment..."
                className="flex-1 px-2 py-1.5 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                onKeyDown={(e) => e.key === 'Enter' && onAddComment()}
              />
              <button
                onClick={onAddComment}
                disabled={!newComment.trim() || addingComment}
                className="px-2.5 py-1.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
