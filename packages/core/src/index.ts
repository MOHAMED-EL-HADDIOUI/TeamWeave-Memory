export const VERSION = '1.0.0';

export function isString(value: unknown): value is string {
  return typeof value === 'string';
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Sanitize error messages to prevent information leakage
export function sanitizeError(error: unknown): string {
  if (error instanceof Error) {
    let msg = error.message.slice(0, 200);
    // Strip sensitive keywords that could leak secrets
    msg = msg.replace(/password|token|secret|key|credential|authorization/gi, '[REDACTED]');
    return msg;
  }
  return 'An unexpected error occurred';
}

// Export all types
export * from './types';

// Export all validation schemas
export * from './validation';
