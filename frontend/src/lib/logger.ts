// Performance monitoring and logging utility

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  data?: unknown;
}

interface PerformanceMetric {
  name: string;
  duration: number;
  timestamp: string;
}

class Logger {
  private logs: LogEntry[] = [];
  private metrics: PerformanceMetric[] = [];
  private isProduction = import.meta.env.PROD;

  private formatTimestamp(): string {
    return new Date().toISOString();
  }

  private log(level: LogLevel, message: string, data?: unknown) {
    const entry: LogEntry = {
      level,
      message,
      timestamp: this.formatTimestamp(),
      data,
    };

    this.logs.push(entry);

    // Keep only last 100 logs in memory
    if (this.logs.length > 100) {
      this.logs.shift();
    }

    // Console output in development
    if (!this.isProduction) {
      const consoleMethod = level === 'error' ? console.error : 
                           level === 'warn' ? console.warn : 
                           level === 'debug' ? console.debug : console.log;
      consoleMethod(`[${level.toUpperCase()}] ${message}`, data || '');
    }

    // In production, you could send to a logging service
    if (this.isProduction && (level === 'error' || level === 'warn')) {
      // TODO: Send to logging service (e.g., Sentry, LogRocket)
      // this.sendToLoggingService(entry);
    }
  }

  debug(message: string, data?: unknown) {
    this.log('debug', message, data);
  }

  info(message: string, data?: unknown) {
    this.log('info', message, data);
  }

  warn(message: string, data?: unknown) {
    this.log('warn', message, data);
  }

  error(message: string, data?: unknown) {
    this.log('error', message, data);
  }

  // Performance tracking
  startTimer(name: string): () => void {
    const start = performance.now();
    return () => {
      const duration = performance.now() - start;
      this.trackMetric(name, duration);
    };
  }

  trackMetric(name: string, duration: number) {
    const metric: PerformanceMetric = {
      name,
      duration,
      timestamp: this.formatTimestamp(),
    };

    this.metrics.push(metric);

    // Keep only last 50 metrics
    if (this.metrics.length > 50) {
      this.metrics.shift();
    }

    if (!this.isProduction) {
      console.log(`[PERF] ${name}: ${duration.toFixed(2)}ms`);
    }
  }

  // Track API response times
  trackApiCall(endpoint: string, duration: number, status: number) {
    this.info(`API Call: ${endpoint}`, { duration: `${duration.toFixed(2)}ms`, status });
    this.trackMetric(`api:${endpoint}`, duration);
  }

  // Track user actions
  trackAction(action: string, details?: unknown) {
    this.info(`User Action: ${action}`, details);
  }

  // Get logs for debugging
  getLogs(): LogEntry[] {
    return [...this.logs];
  }

  // Get metrics for analysis
  getMetrics(): PerformanceMetric[] {
    return [...this.metrics];
  }

  // Clear all logs and metrics
  clear() {
    this.logs = [];
    this.metrics = [];
  }
}

// Singleton instance
export const logger = new Logger();

// React error boundary helper
export function logError(error: Error, errorInfo?: { componentStack?: string }) {
  logger.error('React Error', {
    message: error.message,
    stack: error.stack,
    componentStack: errorInfo?.componentStack,
  });
}

// Apollo Client link for tracking GraphQL operations
export function createLoggingLink() {
  return {
    request: (operation: { operationName: string }) => {
      const startTime = performance.now();
      return {
        operationName: operation.operationName,
        startTime,
      };
    },
    response: (
      response: unknown, 
      context: { operationName: string; startTime: number }
    ) => {
      const duration = performance.now() - context.startTime;
      logger.trackApiCall(`graphql:${context.operationName}`, duration, 200);
      return response;
    },
  };
}
