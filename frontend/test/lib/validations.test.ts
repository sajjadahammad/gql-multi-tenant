import { describe, it, expect } from 'vitest';
import { projectSchema, taskSchema, loginSchema, organizationSchema } from '@/lib/validations';

describe('Validation Schemas', () => {
  describe('projectSchema', () => {
    it('validates a valid project', () => {
      const validProject = {
        name: 'Test Project',
        description: 'A test project description',
        status: 'ACTIVE',
      };
      const result = projectSchema.safeParse(validProject);
      expect(result.success).toBe(true);
    });

    it('rejects project with empty name', () => {
      const invalidProject = {
        name: '',
        description: 'Description',
        status: 'ACTIVE',
      };
      const result = projectSchema.safeParse(invalidProject);
      expect(result.success).toBe(false);
    });

    it('rejects project with name too short', () => {
      const invalidProject = {
        name: 'A',
        description: 'Description',
        status: 'ACTIVE',
      };
      const result = projectSchema.safeParse(invalidProject);
      expect(result.success).toBe(false);
    });

    it('accepts project without optional fields', () => {
      const minimalProject = {
        name: 'Minimal Project',
      };
      const result = projectSchema.safeParse(minimalProject);
      expect(result.success).toBe(true);
    });
  });

  describe('taskSchema', () => {
    it('validates a valid task', () => {
      const validTask = {
        title: 'Test Task',
        description: 'A test task description',
        status: 'TODO',
      };
      const result = taskSchema.safeParse(validTask);
      expect(result.success).toBe(true);
    });

    it('rejects task with empty title', () => {
      const invalidTask = {
        title: '',
        description: 'Description',
        status: 'TODO',
      };
      const result = taskSchema.safeParse(invalidTask);
      expect(result.success).toBe(false);
    });

    it('validates task with valid email', () => {
      const taskWithEmail = {
        title: 'Task with assignee',
        assigneeEmail: 'test@example.com',
        status: 'IN_PROGRESS',
      };
      const result = taskSchema.safeParse(taskWithEmail);
      expect(result.success).toBe(true);
    });

    it('rejects task with invalid email', () => {
      const taskWithInvalidEmail = {
        title: 'Task with bad email',
        assigneeEmail: 'not-an-email',
        status: 'TODO',
      };
      const result = taskSchema.safeParse(taskWithInvalidEmail);
      expect(result.success).toBe(false);
    });
  });

  describe('loginSchema', () => {
    it('validates valid login credentials', () => {
      const validLogin = {
        email: 'user@example.com',
        password: 'password123',
      };
      const result = loginSchema.safeParse(validLogin);
      expect(result.success).toBe(true);
    });

    it('rejects invalid email', () => {
      const invalidLogin = {
        email: 'not-an-email',
        password: 'password123',
      };
      const result = loginSchema.safeParse(invalidLogin);
      expect(result.success).toBe(false);
    });

    it('rejects short password', () => {
      const invalidLogin = {
        email: 'user@example.com',
        password: '123',
      };
      const result = loginSchema.safeParse(invalidLogin);
      expect(result.success).toBe(false);
    });
  });

  describe('organizationSchema', () => {
    it('validates a valid organization', () => {
      const validOrg = {
        name: 'Test Organization',
        contactEmail: 'contact@example.com',
      };
      const result = organizationSchema.safeParse(validOrg);
      expect(result.success).toBe(true);
    });

    it('rejects organization with invalid email', () => {
      const invalidOrg = {
        name: 'Test Organization',
        contactEmail: 'not-an-email',
      };
      const result = organizationSchema.safeParse(invalidOrg);
      expect(result.success).toBe(false);
    });

    it('rejects organization with short name', () => {
      const invalidOrg = {
        name: 'A',
        contactEmail: 'contact@example.com',
      };
      const result = organizationSchema.safeParse(invalidOrg);
      expect(result.success).toBe(false);
    });
  });
});
