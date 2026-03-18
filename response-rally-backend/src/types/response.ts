// ─── Extended Metrics ──────────────────────────────────────────────────────

export interface ExtendedMetrics {
  latencyPerToken: number | null;       // ms per output token
  throughput: number | null;            // tokens per second
  ttft: number | null;                  // Time to First Token (ms)
  modelSize: string | null;             // e.g., "685B", "70B"
  contextLength: number | null;         // max context window
  memoryUsage: string | null;           // VRAM — null for API-based models
  energyConsumption: string | null;     // null for API-based models
  tokenAccuracy: number | null;         // null — needs ground truth
  topKAccuracy: number | null;          // null — not accessible via API
  nextTokenPredAccuracy: number | null; // null — not accessible via API
  computeCost: number | null;           // estimated cost for this request
  scalingEfficiency: string | null;     // null for API-based models
}

export interface RateLimitInfo {
  requestsUsed: number;
  requestsLimit: number;
  usagePercentage: number;
  resetsAt: string | null;
}

// Must match frontend's MockResponse interface exactly
export interface ProviderResponse {
  id: string;
  provider: string;
  providerId: string;
  text: string;
  metadata: {
    latency: number;
    tokenCount: number;
    inputTokens?: number;
    outputTokens?: number;
    estimatedCost: number;
    ttft?: number; // Time to first token
    tokensPerSecond?: number;
  };
  extendedMetrics?: ExtendedMetrics;
  rateLimitInfo?: RateLimitInfo;
  status: 'success' | 'error';
  error?: string;
  qualityScores?: {
    overall: number;
    accuracy?: number;
    relevance?: number;
    clarity?: number;
    helpfulness?: number;
    completeness?: number;
  };
}

export interface BenchmarkWinner {
  provider: string;
  providerId: string;
  value: number;
}

export interface BenchmarkSummary {
  fastest: BenchmarkWinner;
  cheapest: BenchmarkWinner;
  bestQuality?: BenchmarkWinner;
  highestThroughput?: BenchmarkWinner;
  lowestTTFT?: BenchmarkWinner;
  bestOverall?: {
    provider: string;
    providerId: string;
    score: number;
    reasoning: string;
  };
  avgTokens: number;
  avgLatency: number;
  avgThroughput: number;
  totalCost: number;
  successRate: number;
}

// Final API response
export interface CompareResponse {
  executionId: string;
  responses: ProviderResponse[];
  benchmark: BenchmarkSummary;
  rateLimits: Record<string, RateLimitInfo>;
  metadata: {
    prompt: string;
    mode: string;
    timestamp: Date;
    totalDuration: number;
  };
}
