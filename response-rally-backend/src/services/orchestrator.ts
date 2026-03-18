import { CompareRequest } from '../types/request';
import { ProviderResponse } from '../types/response';
import { getProvider, validateProviders } from '../providers';
import { rateLimitTracker } from './rateLimitTracker';
import { logger } from '../utils/logger';

export class Orchestrator {
  /**
   * Execute comparison across multiple providers in parallel.
   * Every provider call is wrapped so a single failure never crashes the batch.
   */
  async executeComparison(request: CompareRequest): Promise<ProviderResponse[]> {
    const { prompt, providers: requestedProviders, config } = request;

    // Validate provider IDs
    const { valid, invalid } = validateProviders(requestedProviders);

    if (invalid.length > 0) {
      logger.warn(`Invalid providers requested: ${invalid.join(', ')}`);
    }

    if (valid.length === 0) {
      throw new Error('No valid providers specified');
    }

    logger.info(`Executing comparison with ${valid.length} providers: ${valid.join(', ')}`);

    // Build the shared config object
    const providerConfig = {
      prompt,
      temperature: config?.temperature ?? 0.7,
      maxTokens: config?.maxTokens ?? 2048,
      topP: config?.topP ?? 1.0,
    };

    // Fire all providers in parallel
    const promises = valid.map(async (providerId) => {
      try {
        const provider = getProvider(providerId);
        const result = await provider.execute(providerConfig);
        // Record usage for rate-limit tracking
        rateLimitTracker.recordRequest(providerId);
        // Attach current rate-limit info to the response
        result.rateLimitInfo = rateLimitTracker.getUsage(providerId);
        return result;
      } catch (error: any) {
        logger.error(`Provider ${providerId} failed: ${error.message}`);
        // Return an error-shaped response instead of throwing
        return {
          id: `${providerId}-error`,
          provider: providerId,
          providerId,
          text: '',
          metadata: {
            latency: 0,
            tokenCount: 0,
            estimatedCost: 0,
          },
          status: 'error' as const,
          error: error.message,
        };
      }
    });

    const results = await Promise.all(promises);

    // Sort: successes first, then errors
    results.sort((a, b) => {
      if (a.status === 'error' && b.status !== 'error') return 1;
      if (a.status !== 'error' && b.status === 'error') return -1;
      return 0;
    });

    return results;
  }
}
