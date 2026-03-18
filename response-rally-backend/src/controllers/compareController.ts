import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { CompareRequest } from '../types/request';
import { CompareResponse } from '../types/response';
import { Orchestrator } from '../services/orchestrator';
import { BenchmarkCalculator } from '../services/benchmark';
import { rateLimitTracker } from '../services/rateLimitTracker';
import { logger } from '../utils/logger';

const orchestrator = new Orchestrator();
const benchmarkCalculator = new BenchmarkCalculator();

export const compareController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const startTime = Date.now();
  const executionId = uuidv4();

  try {
    const compareRequest: CompareRequest = req.body;

    logger.info({
      executionId,
      event: 'comparison_started',
      providers: compareRequest.providers,
      mode: compareRequest.mode,
    });

    // Execute comparison across all providers
    const responses = await orchestrator.executeComparison(compareRequest);

    // Calculate benchmark summary
    const benchmark = benchmarkCalculator.calculate(responses);

    // Gather rate-limit info for all requested providers
    const rateLimits: Record<string, any> = {};
    for (const pid of compareRequest.providers) {
      rateLimits[pid] = rateLimitTracker.getUsage(pid);
    }

    const totalDuration = Date.now() - startTime;

    // Build final response
    const response: CompareResponse = {
      executionId,
      responses,
      benchmark,
      rateLimits,
      metadata: {
        prompt: compareRequest.prompt,
        mode: compareRequest.mode,
        timestamp: new Date(),
        totalDuration,
      },
    };

    logger.info({
      executionId,
      event: 'comparison_completed',
      duration: totalDuration,
      successCount: responses.filter((r) => r.status === 'success').length,
      errorCount: responses.filter((r) => r.status === 'error').length,
    });

    res.json(response);
  } catch (error) {
    logger.error({
      executionId,
      event: 'comparison_failed',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    next(error);
  }
};
