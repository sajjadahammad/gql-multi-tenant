import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { taskSchema } from '../../lib/validations';
import type { TaskInput } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';

interface TaskFormProps {
  initialData?: Partial<TaskInput>;
  onSubmit: (data: TaskInput) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function TaskForm({ initialData, onSubmit, onCancel, isLoading }: TaskFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm({
    resolver: zodResolver(taskSchema),
    mode: 'onChange',
    defaultValues: {
      title: initialData?.title || '',
      description: initialData?.description || '',
      status: initialData?.status || 'TODO',
      assigneeEmail: initialData?.assigneeEmail || '',
      dueDate: initialData?.dueDate || '',
    },
  });

  const onFormSubmit = (data: { title: string; description?: string; status: 'TODO' | 'IN_PROGRESS' | 'DONE'; assigneeEmail?: string; dueDate?: string }) => {
    onSubmit({
      title: data.title,
      description: data.description || '',
      status: data.status,
      assigneeEmail: data.assigneeEmail || undefined,
      dueDate: data.dueDate || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4" noValidate>
      <div>
        <label htmlFor="task-title" className="block text-sm font-medium text-gray-700 mb-1">
          Title <span className="text-red-500" aria-hidden="true">*</span>
        </label>
        <Input
          id="task-title"
          {...register('title')}
          aria-invalid={errors.title ? 'true' : 'false'}
          aria-describedby={errors.title ? 'title-error' : undefined}
        />
        {errors.title && (
          <p id="title-error" className="mt-1 text-sm text-red-600" role="alert">
            {errors.title.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="task-description" className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <Textarea
          id="task-description"
          {...register('description')}
          rows={4}
          aria-invalid={errors.description ? 'true' : 'false'}
          aria-describedby={errors.description ? 'description-error' : undefined}
        />
        {errors.description && (
          <p id="description-error" className="mt-1 text-sm text-red-600" role="alert">
            {errors.description.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="task-status" className="block text-sm font-medium text-gray-700 mb-1">
          Status
        </label>
        <select
          id="task-status"
          {...register('status')}
          className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="TODO">To Do</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="DONE">Done</option>
        </select>
      </div>

      <div>
        <label htmlFor="task-assignee" className="block text-sm font-medium text-gray-700 mb-1">
          Assignee Email
        </label>
        <Input
          id="task-assignee"
          type="email"
          {...register('assigneeEmail')}
          aria-invalid={errors.assigneeEmail ? 'true' : 'false'}
          aria-describedby={errors.assigneeEmail ? 'assignee-error' : undefined}
        />
        {errors.assigneeEmail && (
          <p id="assignee-error" className="mt-1 text-sm text-red-600" role="alert">
            {errors.assigneeEmail.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="task-due-date" className="block text-sm font-medium text-gray-700 mb-1">
          Due Date
        </label>
        <Input
          id="task-due-date"
          type="date"
          {...register('dueDate')}
        />
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading || !isValid}>
          {isLoading ? 'Saving...' : 'Save'}
        </Button>
      </div>
    </form>
  );
}
