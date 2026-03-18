import { RateLimitInfo } from '../types/response';
import { logger } from '../utils/logger';

// ─── Known Rate Limits Per Provider ──────────────────────────────────────────

interface ProviderRateLimit {
  rpm: number; // Requests per minute
  rpd: number; // Requests per day
}

const KNOWN_LIMITS: Record<string, ProviderRateLimit> = {
  gemini:    { rpm: 15,  rpd: 1500  },
  llama:     { rpm: 30,  rpd: 14400 },
  mistral:   { rpm: 30,  rpd: 1000  },
  trinity:   { rpm: 20,  rpd: 200   },
  stepflash: { rpm: 20,  rpd: 200   },
  gptoss:    { rpm: 20,  rpd: 200   },
};

// ─── In-Memory Usage Tracking ────────────────────────────────────────────────

interface UsageBucket {
  count: number;
  resetTime: number; // epoch ms when this bucket resets
}

class RateLimitTracker {
  private dailyUsage = new Map<string, UsageBucket>();
  private minuteUsage = new Map<string, UsageBucket>();

  /** Record that a request was made to the given provider. */
  recordRequest(providerId: string): void {
    const now = Date.now();

    // ── Daily bucket ─────────────────────────────────────────────
    const daily = this.dailyUsage.get(providerId);
    if (!daily || now >= daily.resetTime) {
      // Reset — new 24-hour window
      const nextMidnight = new Date();
      nextMidnight.setHours(24, 0, 0, 0);
      this.dailyUsage.set(providerId, {
        count: 1,
        resetTime: nextMidnight.getTime(),
      });
    } else {
      daily.count += 1;
    }

    // ── Per-minute bucket ────────────────────────────────────────
    const minute = this.minuteUsage.get(providerId);
    if (!minute || now >= minute.resetTime) {
      this.minuteUsage.set(providerId, {
        count: 1,
        resetTime: now + 60_000,
      });
    } else {
      minute.count += 1;
    }

    logger.debug(
      `[RateLimit] ${providerId}: ${this.dailyUsage.get(providerId)?.count ?? 0} daily, ${this.minuteUsage.get(providerId)?.count ?? 0} per-min`
    );
  }

  /** Get the current rate-limit status for a provider. */
  getUsage(providerId: string): RateLimitInfo {
    const now = Date.now();
    const limits = KNOWN_LIMITS[providerId] ?? { rpm: 20, rpd: 200 };

    // Daily usage
    const daily = this.dailyUsage.get(providerId);
    let requestsUsed = 0;
    let resetsAt: string | null = null;

    if (daily && now < daily.resetTime) {
      requestsUsed = daily.count;
      resetsAt = new Date(daily.resetTime).toISOString();
    }

    const usagePercentage = limits.rpd > 0
      ? parseFloat(((requestsUsed / limits.rpd) * 100).toFixed(1))
      : 0;

    return {
      requestsUsed,
      requestsLimit: limits.rpd,
      usagePercentage: Math.min(usagePercentage, 100),
      resetsAt,
    };
  }

  /** Get rate-limit status for every tracked provider. */
  getAllUsage(): Record<string, RateLimitInfo> {
    const all: Record<string, RateLimitInfo> = {};
    const knownIds = Object.keys(KNOWN_LIMITS);

    for (const id of knownIds) {
      all[id] = this.getUsage(id);
    }

    return all;
  }
}

// Export as singleton so the whole backend shares one tracker
export const rateLimitTracker = new RateLimitTracker();
