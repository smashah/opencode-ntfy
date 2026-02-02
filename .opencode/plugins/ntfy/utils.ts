import crypto from "node:crypto";

/**
 * Truncates a message to stay within a byte limit, handling UTF-8 multi-byte characters.
 * Adds "..." if truncated.
 */
export function truncateMessage(message: string, maxBytes = 3500): string {
  const buf = Buffer.from(message, "utf8");
  if (buf.length <= maxBytes) {
    return message;
  }

  // Reserve 3 bytes for "..."
  const limit = maxBytes - 3;
  if (limit <= 0) return "...";

  let truncated = buf.subarray(0, limit);
  
  // Find the last byte that is NOT a continuation byte (0x80-0xBF)
  // UTF-8 continuation bytes start with 10xxxxxx
  let lastStart = limit;
  while (lastStart > 0 && (truncated[lastStart - 1] & 0xc0) === 0x80) {
    lastStart--;
  }
  
  if (lastStart === 0) return "...";

  const leadByte = truncated[lastStart - 1];
  let charLength = 1;
  if ((leadByte & 0xe0) === 0xc0) charLength = 2;
  else if ((leadByte & 0xf0) === 0xe0) charLength = 3;
  else if ((leadByte & 0xf8) === 0xf0) charLength = 4;

  // If the last character is incomplete, remove it
  if (lastStart - 1 + charLength > limit) {
    truncated = truncated.subarray(0, lastStart - 1);
  }

  return truncated.toString("utf8") + "...";
}

/**
 * Generates a unique topic name for ntfy.
 */
export function generateTopic(): string {
  return "opencode-" + crypto.randomBytes(8).toString("hex");
}

/**
 * Simple rate limiter to prevent spamming notifications.
 */
export class RateLimiter {
  private lastSendTime = 0;
  private minIntervalMs: number;

  constructor(minIntervalMs = 6000) {
    this.minIntervalMs = minIntervalMs;
  }

  canSend(): boolean {
    return Date.now() - this.lastSendTime >= this.minIntervalMs;
  }

  recordSend(): void {
    this.lastSendTime = Date.now();
  }

  getWaitTime(): number {
    const elapsed = Date.now() - this.lastSendTime;
    return Math.max(0, this.minIntervalMs - elapsed);
  }
}
