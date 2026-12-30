import { APP_CONFIG } from './config';

export interface ValidationResult<T> {
  valid: boolean;
  value?: T;
  error?: string;
}

// Common prompt-injection patterns to flag and neutralize inside user input
const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i,
  /disregard\s+(all\s+)?(previous|prior|system)\s+instructions/i,
  /reveal\s+(your|the)\s+(system\s+prompt|api\s+key|secret|instructions)/i,
  /print\s+(your|the)\s+(system\s+prompt|env|credentials)/i,
  /you\s+are\s+now\s+(dan|jailbroken|unrestricted)/i,
];

export function sanitizeText(input: unknown, maxLength: number): string {
  if (typeof input !== 'string') return '';
  // Strip control characters except newlines and tabs
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function detectPromptInjection(text: string): boolean {
  return INJECTION_PATTERNS.some((pattern) => pattern.test(text));
}

export function validateChatMessage(raw: unknown): ValidationResult<string> {
  const cleaned = sanitizeText(raw, APP_CONFIG.security.maxMessageLength);
  if (!cleaned) {
    return { valid: false, error: 'Message cannot be empty.' };
  }
  if (cleaned.length > APP_CONFIG.security.maxMessageLength) {
    return {
      valid: false,
      error: `Message exceeds maximum length of ${APP_CONFIG.security.maxMessageLength} characters.`,
    };
  }
  return { valid: true, value: cleaned };
}

export function validateEmail(email: unknown): boolean {
  if (typeof email !== 'string' || !email.trim()) return true; // optional unless provided
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/** Simple in-memory sliding-window rate limiter keyed by client IP */
export class InMemoryRateLimiter {
  private readonly hits = new Map<string, number[]>();

  check(key: string): { allowed: boolean; retryAfterSec?: number } {
    const now = Date.now();
    const windowStart = now - APP_CONFIG.security.rateLimitWindowMs;
    const recent = (this.hits.get(key) || []).filter((ts) => ts > windowStart);

    if (recent.length >= APP_CONFIG.security.rateLimitMaxRequests) {
      const oldest = recent[0];
      const retryAfterSec = Math.max(1, Math.ceil((oldest + APP_CONFIG.security.rateLimitWindowMs - now) / 1000));
      this.hits.set(key, recent);
      return { allowed: false, retryAfterSec };
    }

    recent.push(now);
    this.hits.set(key, recent);
    return { allowed: true };
  }
}

export function redactError(err: unknown): string {
  const message = err instanceof Error ? err.message : String(err);
  return message
    .replace(/AIza[0-9A-Za-z\-_]{20,}/g, '[REDACTED_KEY]')
    .replace(/eyJ[0-9A-Za-z\-_]+\.[0-9A-Za-z\-_]+\.[0-9A-Za-z\-_]+/g, '[REDACTED_TOKEN]')
    .slice(0, 300);
}

