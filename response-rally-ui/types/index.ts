// Provider Types
export interface Provider {
  id: string;
  name: string;
  displayName: string;
  enabled: boolean;
  costPer1K: number;
  color: string;
  icon?: string;
  description?: string;
}

// Mode Types
export type ComparisonMode = 'standard' | 'judge';

// Settings Types
export interface AdvancedSettings {
  temperature: number;
  maxTokens: number;
  topP: number;
}

// Response Types
export interface ResponseMetadata {
  latency: number;
  tokenCount: number;
  inputTokens?: number;
  outputTokens?: number;
  estimatedCost: number;
  ttft?: number; // Time to first token
  tokensPerSecond?: number;
}

export interface ExtendedMetrics {
  latencyPerToken: number | null;
  throughput: number | null;
  ttft: number | null;
  modelSize: string | null;
  contextLength: number | null;
  memoryUsage: string | null;
  energyConsumption: string | null;
  tokenAccuracy: number | null;
  topKAccuracy: number | null;
  nextTokenPredAccuracy: number | null;
  computeCost: number | null;
  scalingEfficiency: string | null;
}

export interface RateLimitInfo {
  requestsUsed: number;
  requestsLimit: number;
  usagePercentage: number;
  resetsAt: string | null;
}

export interface QualityScores {
  overall: number;
  accuracy?: number;
  relevance?: number;
  clarity?: number;
  helpfulness?: number;
  completeness?: number;
}

export interface MockResponse {
  id: string;
  provider: string;
  providerId: string;
  text: string;
  metadata: ResponseMetadata;
  extendedMetrics?: ExtendedMetrics;
  rateLimitInfo?: RateLimitInfo;
  status: 'success' | 'error';
  error?: string;
  isBest?: boolean;
  qualityScores?: QualityScores;
}

// Loading State Types
export type ProviderStatusType = 'pending' | 'loading' | 'streaming' | 'success' | 'error';

export interface ProviderStatus {
  providerId: string;
  provider: string;
  status: ProviderStatusType;
  progress: number;
  message: string;
  startTime?: number;
}

// Benchmark Summary Types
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
  avgThroughput?: number;
  totalCost: number;
  successRate: number;
}

// Comparison State Types
export interface ComparisonState {
  prompt: string;
  providers: Provider[];
  mode: ComparisonMode;
  settings: AdvancedSettings;
  isLoading: boolean;
  responses: MockResponse[];
  benchmark?: BenchmarkSummary;
  error?: string;
}

// Onboarding Types
export interface OnboardingSlide {
  id: number;
  title: string;
  description: string;
  icon: string;
}

// Export Types
export type ExportFormat = 'json' | 'csv' | 'pdf';

// Validation Types
export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

// Toast Types
export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
}

// Chart Types
export interface ChartDataPoint {
  name: string;
  value: number;
  color: string;
}

// History Types
export interface ComparisonHistoryItem {
  id: string;
  prompt: string;
  timestamp: Date;
  providersUsed: string[];
  bestProvider?: string;
}
