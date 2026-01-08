import type { TaskComment as TaskCommentType } from '../../types';
import { TaskComment } from './TaskComment';

interface CommentListProps {
  comments: TaskCommentType[];
}

export function CommentList({ comments }: CommentListProps) {
  if (comments.length === 0) {
    return <div className="text-center py-4 text-gray-500">No comments yet</div>;
  }

  return (
    <div className="space-y-3">
      {comments.map((comment) => (
        <TaskComment key={comment.id} comment={comment} />
      ))}
    </div>
  );
}
