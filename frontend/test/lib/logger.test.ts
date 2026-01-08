import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { logger } from '@/lib/logger';

describe('Logger', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(console, 'debug').mockImplementation(() => {});
    logger.clear();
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

  it('measures performance with startTimer', () => {
    const end = logger.startTimer('test_operation');
    end();
    expect(console.log).toHaveBeenCalled();
  });

  it('tracks metrics', () => {
    logger.trackMetric('test_metric', 100);
    expect(console.log).toHaveBeenCalled();
  });

  it('stores logs in memory', () => {
    logger.info('Test message');
    const logs = logger.getLogs();
    expect(logs.length).toBeGreaterThan(0);
    expect(logs[logs.length - 1].message).toBe('Test message');
  });

  it('stores metrics in memory', () => {
    logger.trackMetric('test', 50);
    const metrics = logger.getMetrics();
    expect(metrics.length).toBeGreaterThan(0);
    expect(metrics[metrics.length - 1].name).toBe('test');
  });

  it('clears logs and metrics', () => {
    logger.info('Test');
    logger.trackMetric('test', 50);
    logger.clear();
    expect(logger.getLogs().length).toBe(0);
    expect(logger.getMetrics().length).toBe(0);
  });
});
