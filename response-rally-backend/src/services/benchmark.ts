import { ProviderResponse, BenchmarkSummary } from '../types/response';

export class BenchmarkCalculator {
  /** Calculate benchmark summary from provider responses. */
  calculate(responses: ProviderResponse[]): BenchmarkSummary {
    const successResponses = responses.filter((r) => r.status === 'success');

    if (successResponses.length === 0) {
      return this.getEmptyBenchmark();
    }

    // ── Fastest ────────────────────────────────────────────────
    const fastest = successResponses.reduce((min, r) =>
      r.metadata.latency < min.metadata.latency ? r : min
    );

    // ── Cheapest ───────────────────────────────────────────────
    const cheapest = successResponses.reduce((min, r) =>
      r.metadata.estimatedCost < min.metadata.estimatedCost ? r : min
    );

    // ── Best quality (if quality scores exist) ─────────────────
    const withQuality = successResponses.filter(
      (r) => r.qualityScores?.overall
    );
    const bestQuality =
      withQuality.length > 0
        ? withQuality.reduce((max, r) =>
            (r.qualityScores?.overall || 0) >
            (max.qualityScores?.overall || 0)
              ? r
              : max
          )
        : undefined;

    // ── Highest throughput ─────────────────────────────────────
    const withThroughput = successResponses.filter(
      (r) => r.extendedMetrics?.throughput && r.extendedMetrics.throughput > 0
    );
    const highestThroughputResp =
      withThroughput.length > 0
        ? withThroughput.reduce((max, r) =>
            (r.extendedMetrics?.throughput || 0) >
            (max.extendedMetrics?.throughput || 0)
              ? r
              : max
          )
        : undefined;

    // ── Lowest TTFT ────────────────────────────────────────────
    const withTTFT = successResponses.filter(
      (r) => r.extendedMetrics?.ttft && r.extendedMetrics.ttft > 0
    );
    const lowestTTFTResp =
      withTTFT.length > 0
        ? withTTFT.reduce((min, r) =>
            (r.extendedMetrics?.ttft || Infinity) <
            (min.extendedMetrics?.ttft || Infinity)
              ? r
              : min
          )
        : undefined;

    // ── Averages ───────────────────────────────────────────────
    const avgTokens = Math.round(
      successResponses.reduce((sum, r) => sum + r.metadata.tokenCount, 0) /
        successResponses.length
    );

    const avgLatency = Math.round(
      successResponses.reduce((sum, r) => sum + r.metadata.latency, 0) /
        successResponses.length
    );

    const throughputs = successResponses
      .map((r) => r.extendedMetrics?.throughput || 0)
      .filter((t) => t > 0);
    const avgThroughput =
      throughputs.length > 0
        ? parseFloat(
            (
              throughputs.reduce((sum, t) => sum + t, 0) / throughputs.length
            ).toFixed(2)
          )
        : 0;

    const totalCost = successResponses.reduce(
      (sum, r) => sum + r.metadata.estimatedCost,
      0
    );

    const successRate = Math.round(
      (successResponses.length / responses.length) * 100
    );

    // ── Best overall (composite score) ─────────────────────────
    const bestOverall = this.calculateBestOverall(successResponses);

    return {
      fastest: {
        provider: fastest.provider,
        providerId: fastest.providerId,
        value: fastest.metadata.latency,
      },
      cheapest: {
        provider: cheapest.provider,
        providerId: cheapest.providerId,
        value: cheapest.metadata.estimatedCost,
      },
      bestQuality: bestQuality
        ? {
            provider: bestQuality.provider,
            providerId: bestQuality.providerId,
            value: bestQuality.qualityScores!.overall,
          }
        : undefined,
      highestThroughput: highestThroughputResp
        ? {
            provider: highestThroughputResp.provider,
            providerId: highestThroughputResp.providerId,
            value: highestThroughputResp.extendedMetrics!.throughput!,
          }
        : undefined,
      lowestTTFT: lowestTTFTResp
        ? {
            provider: lowestTTFTResp.provider,
            providerId: lowestTTFTResp.providerId,
            value: lowestTTFTResp.extendedMetrics!.ttft!,
          }
        : undefined,
      bestOverall,
      avgTokens,
      avgLatency,
      avgThroughput,
      totalCost: parseFloat(totalCost.toFixed(6)),
      successRate,
    };
  }

  // ── Composite scoring for best overall model ─────────────────
  private calculateBestOverall(
    responses: ProviderResponse[]
  ):
    | { provider: string; providerId: string; score: number; reasoning: string }
    | undefined {
    if (responses.length < 2) return undefined;

    const latencies = responses.map((r) => r.metadata.latency);
    const throughputs = responses.map(
      (r) => r.extendedMetrics?.throughput || 0
    );
    const costs = responses.map((r) => r.metadata.estimatedCost);
    const ttfts = responses.map(
      (r) => r.extendedMetrics?.ttft || Infinity
    );

    const minLatency = Math.min(...latencies);
    const maxLatency = Math.max(...latencies);
    const maxThroughput = Math.max(...throughputs);
    const minCost = Math.min(...costs);
    const maxCost = Math.max(...costs);
    const validTTFTs = ttfts.filter((t) => t < Infinity);
    const minTTFT = validTTFTs.length > 0 ? Math.min(...validTTFTs) : 0;
    const maxTTFT = validTTFTs.length > 0 ? Math.max(...validTTFTs) : 0;

    const normalize = (
      val: number,
      min: number,
      max: number,
      inverse: boolean
    ) => {
      if (max === min) return 1;
      const n = (val - min) / (max - min);
      return inverse ? 1 - n : n;
    };

    const scored = responses.map((r) => {
      let score = 0;
      let maxWeight = 0;

      // Latency — lower is better (weight 25)
      score += normalize(r.metadata.latency, minLatency, maxLatency, true) * 25;
      maxWeight += 25;

      // Throughput — higher is better (weight 20)
      const tp = r.extendedMetrics?.throughput || 0;
      if (maxThroughput > 0) {
        score += normalize(tp, 0, maxThroughput, false) * 20;
        maxWeight += 20;
      }

      // TTFT — lower is better (weight 15)
      const ttft = r.extendedMetrics?.ttft;
      if (ttft && ttft > 0 && maxTTFT > 0) {
        score += normalize(ttft, minTTFT, maxTTFT, true) * 15;
        maxWeight += 15;
      }

      // Cost — lower is better (weight 15)
      if (maxCost > 0) {
        score += normalize(r.metadata.estimatedCost, minCost, maxCost, true) * 15;
      } else {
        score += 15; // All free → everyone gets full score
      }
      maxWeight += 15;

      // Token output completeness (weight 10)
      const maxTokens = Math.max(...responses.map((x) => x.metadata.tokenCount));
      if (maxTokens > 0) {
        score += (r.metadata.tokenCount / maxTokens) * 10;
      }
      maxWeight += 10;

      // Quality — higher is better (weight 25)
      if (r.qualityScores?.overall) {
        score += (r.qualityScores.overall / 100) * 25;
        maxWeight += 25;
      }

      const finalScore =
        maxWeight > 0 ? Math.round((score / maxWeight) * 100) : 0;
      return { provider: r.provider, providerId: r.providerId, score: finalScore, response: r };
    });

    const best = scored.reduce((a, b) => (a.score > b.score ? a : b));

    // Build human-readable reasoning
    const reasons: string[] = [];
    const br = best.response;
    if (br.metadata.latency <= minLatency * 1.15) reasons.push('fast response time');
    if ((br.extendedMetrics?.throughput || 0) >= maxThroughput * 0.85 && maxThroughput > 0)
      reasons.push('high throughput');
    if (br.metadata.estimatedCost <= minCost * 1.1 || maxCost === 0)
      reasons.push('low cost');
    if (reasons.length === 0) reasons.push('best overall balance of metrics');

    return {
      provider: best.provider,
      providerId: best.providerId,
      score: best.score,
      reasoning: `Selected for ${reasons.join(', ')}`,
    };
  }

  private getEmptyBenchmark(): BenchmarkSummary {
    return {
      fastest: { provider: 'N/A', providerId: '', value: 0 },
      cheapest: { provider: 'N/A', providerId: '', value: 0 },
      avgTokens: 0,
      avgLatency: 0,
      avgThroughput: 0,
      totalCost: 0,
      successRate: 0,
    };
  }
}
