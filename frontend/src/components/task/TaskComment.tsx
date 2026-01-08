import type { TaskComment } from '../../types';
import { Card, CardContent } from '../ui/Card';

interface TaskCommentProps {
  comment: TaskComment;
}

export function TaskComment({ comment }: TaskCommentProps) {
  return (
    <Card>
      <CardContent className="pt-4">
        <div className="flex items-start justify-between mb-2">
          <p className="text-sm font-medium text-gray-700">{comment.authorEmail}</p>
          <p className="text-xs text-gray-500">
            {new Date(comment.timestamp).toLocaleString()}
          </p>
        </div>
        <p className="text-sm text-gray-600">{comment.content}</p>
      </CardContent>
    </Card>
  );
}
