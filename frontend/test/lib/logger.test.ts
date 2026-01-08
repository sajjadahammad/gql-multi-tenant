import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { logger } from '@/lib/logger';

describe('Logger', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('logs info messages', () => {
    logger.info('Test info message');
    expect(console.log).toHaveBeenCalled();
  });

  it('logs warning messages', () => {
    logger.warn('Test warning message');
    expect(console.warn).toHaveBeenCalled();
  });

  it('logs error messages', () => {
    logger.error('Test error message');
    expect(console.error).toHaveBeenCalled();
  });

  it('tracks actions', () => {
    logger.trackAction('test_action');
    expect(console.log).toHaveBeenCalled();
  });

  it('measures performance', () => {
    const end = logger.startPerformance('test_operation');
    end();
    expect(console.log).toHaveBeenCalled();
  });
});
