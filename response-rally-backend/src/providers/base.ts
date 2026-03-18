import axios, { AxiosInstance } from 'axios';
import {
  ProviderConfig,
  ProviderRequestConfig,
  NormalizedResponse,
} from '../types/provider';
import { ProviderResponse, ExtendedMetrics } from '../types/response';
import { logger } from '../utils/logger';
import { retryWithBackoff } from '../utils/retry';

export abstract class BaseProvider {
  protected config: ProviderConfig;
  protected apiKey: string;
  protected client: AxiosInstance;

  constructor(config: ProviderConfig) {
    this.config = config;
    this.apiKey = process.env[config.apiKeyEnvVar] || '';

    if (!this.apiKey) {
      logger.warn(`Missing API key for ${config.name} (env: ${config.apiKeyEnvVar})`);
    }

    this.client = axios.create({
      baseURL: config.apiEndpoint,
      timeout: config.timeout,
      headers: this.getHeaders(),
    });
  }

  /** Returns the URL path to POST to (relative to baseURL). */
  protected abstract getRequestPath(): string;

  /** Returns HTTP headers for the provider. */
  protected abstract getHeaders(): Record<string, string>;

  /** Builds the JSON payload to send. */
  protected abstract buildRequestPayload(
    config: ProviderRequestConfig
  ): Record<string, unknown>;

  /** Parses the raw API response into a normalized structure. */
  protected abstract parseResponse(response: any): NormalizedResponse;

  /** Estimates cost based on token counts. */
  protected abstract estimateCost(
    inputTokens: number,
    outputTokens: number
  ): number;

  /** Main execution method — calls the provider and returns a normalised response. */
  async execute(requestConfig: ProviderRequestConfig): Promise<ProviderResponse> {
    const executionId = `${this.config.id}-${Date.now()}`;
    const startTime = Date.now();
    let firstTokenTime: number | undefined;

    try {
      logger.info(`[${executionId}] Starting request to ${this.config.name}`);

      const payload = this.buildRequestPayload(requestConfig);
      const path = this.getRequestPath();

      // Execute with retry logic
      const response = await retryWithBackoff(
        async () => {
          const result = await this.client.post(path, payload);
          if (!firstTokenTime) firstTokenTime = Date.now();
          return result;
        },
        {
          maxRetries: this.config.maxRetries,
          onRetry: (attempt, error) => {
            logger.warn(
              `[${executionId}] Retry attempt ${attempt}: ${error.message}`
            );
          },
        }
      );

      // Parse and normalize response
      const normalized = this.parseResponse(response.data);
      const endTime = Date.now();
      const latency = endTime - startTime;
      const ttft = firstTokenTime ? firstTokenTime - startTime : undefined;
      const tokensPerSecond =
        latency > 0 ? normalized.totalTokens / (latency / 1000) : 0;

      // Calculate cost
      const estimatedCost = this.estimateCost(
        normalized.inputTokens,
        normalized.outputTokens
      );

      // Build extended metrics
      const extendedMetrics: ExtendedMetrics = {
        latencyPerToken:
          normalized.outputTokens > 0
            ? parseFloat((latency / normalized.outputTokens).toFixed(2))
            : null,
        throughput: tokensPerSecond > 0 ? parseFloat(tokensPerSecond.toFixed(2)) : null,
        ttft: ttft ?? null,
        modelSize: this.config.modelMetadata?.modelSize ?? null,
        contextLength: this.config.modelMetadata?.contextLength ?? null,
        memoryUsage: null,           // Not available for API-based models
        energyConsumption: null,     // Not available for API-based models
        tokenAccuracy: null,         // Requires ground-truth data
        topKAccuracy: null,          // Not accessible via API
        nextTokenPredAccuracy: null, // Not accessible via API
        computeCost: estimatedCost,
        scalingEfficiency: null,     // Not measurable via API
      };

      logger.info(
        `[${executionId}] Success — ${latency}ms, ${normalized.totalTokens} tokens`
      );

      return {
        id: executionId,
        provider: this.config.displayName,
        providerId: this.config.id,
        text: normalized.text,
        metadata: {
          latency,
          tokenCount: normalized.totalTokens,
          inputTokens: normalized.inputTokens,
          outputTokens: normalized.outputTokens,
          estimatedCost,
          ttft,
          tokensPerSecond: parseFloat(tokensPerSecond.toFixed(2)),
        },
        extendedMetrics,
        status: 'success',
      };
    } catch (error: any) {
      const endTime = Date.now();
      const latency = endTime - startTime;

      logger.error(`[${executionId}] Error: ${error.message}`);

      return {
        id: executionId,
        provider: this.config.displayName,
        providerId: this.config.id,
        text: '',
        metadata: {
          latency,
          tokenCount: 0,
          estimatedCost: 0,
        },
        status: 'error',
        error: this.classifyError(error),
      };
    }
  }

  /** Classify provider errors into user-friendly messages. */
  protected classifyError(error: any): string {
    if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
      return `Connection timeout after ${this.config.timeout / 1000}s — Provider temporarily unavailable`;
    }
    if (error.response?.status === 429) {
      return 'Rate limit exceeded — Please try again later';
    }
    if (
      error.response?.status === 401 ||
      error.response?.status === 403
    ) {
      return 'Authentication failed — Invalid API key';
    }
    if (error.response?.status >= 500) {
      return `Provider server error (${error.response.status}) — Please try again`;
    }
    return `Request failed: ${error.message}`;
  }
}
