import { z } from 'zod';

// Organization validation schema
export const organizationSchema = z.object({
  name: z.string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be less than 100 characters'),
  contactEmail: z.string()
    .email('Please enter a valid email address'),
  slug: z.string().optional(),
});

export type OrganizationFormData = z.infer<typeof organizationSchema>;

// Project validation schema
export const projectSchema = z.object({
  name: z.string()
    .min(2, 'Name must be at least 2 characters')
    .max(200, 'Name must be less than 200 characters'),
  description: z.string()
    .max(1000, 'Description must be less than 1000 characters')
    .optional()
    .default(''),
  status: z.enum(['ACTIVE', 'COMPLETED', 'ON_HOLD']).default('ACTIVE'),
  dueDate: z.string().optional().default(''),
});

export type ProjectFormData = z.infer<typeof projectSchema>;

// Task validation schema
export const taskSchema = z.object({
  title: z.string()
    .min(2, 'Title must be at least 2 characters')
    .max(200, 'Title must be less than 200 characters'),
  description: z.string()
    .max(1000, 'Description must be less than 1000 characters')
    .optional()
    .default(''),
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).default('TODO'),
  assigneeEmail: z.string()
    .email('Please enter a valid email')
    .optional()
    .or(z.literal('')),
  dueDate: z.string().optional().default(''),
});

export type TaskFormData = z.infer<typeof taskSchema>;

// Login validation schema
export const loginSchema = z.object({
  email: z.string()
    .email('Please enter a valid email address'),
  password: z.string()
    .min(6, 'Password must be at least 6 characters'),
});

export type LoginFormData = z.infer<typeof loginSchema>;

// Comment validation schema
export const commentSchema = z.object({
  content: z.string()
    .min(1, 'Comment cannot be empty')
    .max(500, 'Comment must be less than 500 characters'),
  authorEmail: z.string()
    .email('Please enter a valid email address'),
});

export type CommentFormData = z.infer<typeof commentSchema>;
