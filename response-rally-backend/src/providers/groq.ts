import { BaseProvider } from './base';
import {
  ProviderConfig,
  ProviderRequestConfig,
  NormalizedResponse,
} from '../types/provider';

const GROQ_CONFIG: ProviderConfig = {
  id: 'llama',
  name: 'Groq',
  displayName: 'LLaMA 3.3 70B (Groq)',
  apiEndpoint: 'https://api.groq.com/openai/v1',
  apiKeyEnvVar: 'GROQ_API_KEY',
  costPer1KTokens: { input: 0.00059, output: 0.00079 },
  timeout: 30000,
  maxRetries: 3,
  supportsStreaming: true,
  modelMetadata: {
    modelSize: '70B',
    contextLength: 128000,
    architecture: 'Dense Transformer',
  },
};

export class GroqProvider extends BaseProvider {
  constructor() {
    super(GROQ_CONFIG);
  }

  protected getHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json',
    };
  }

  protected getRequestPath(): string {
    return '/chat/completions';
  }

  protected buildRequestPayload(config: ProviderRequestConfig): Record<string, unknown> {
    return {
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: config.prompt }],
      temperature: config.temperature,
      max_tokens: config.maxTokens,
      top_p: config.topP,
    };
  }

  protected parseResponse(response: any): NormalizedResponse {
    const choice = response.choices?.[0];
    const text = choice?.message?.content || '';
    const usage = response.usage || {};

    return {
      text,
      inputTokens: usage.prompt_tokens || 0,
      outputTokens: usage.completion_tokens || 0,
      totalTokens: usage.total_tokens || 0,
      finishReason: choice?.finish_reason || 'stop',
    };
  }

  protected estimateCost(inputTokens: number, outputTokens: number): number {
    const inputCost =
      (inputTokens / 1000) * this.config.costPer1KTokens.input;
    const outputCost =
      (outputTokens / 1000) * this.config.costPer1KTokens.output;
    return inputCost + outputCost;
  }
}
