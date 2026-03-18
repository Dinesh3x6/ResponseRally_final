import { BaseProvider } from './base';
import {
  ProviderConfig,
  ProviderRequestConfig,
  NormalizedResponse,
} from '../types/provider';

const HUGGINGFACE_CONFIG: ProviderConfig = {
  id: 'mistral',
  name: 'Hugging Face',
  displayName: 'Mistral 7B (HF)',
  apiEndpoint: 'https://router.huggingface.co/v1',
  apiKeyEnvVar: 'HUGGINGFACE_API_KEY',
  costPer1KTokens: { input: 0, output: 0 }, // Free tier
  timeout: 60000, // HF can be slower
  maxRetries: 3,
  supportsStreaming: false,
  modelMetadata: {
    modelSize: '7B',
    contextLength: 32768,
    architecture: 'Dense Transformer',
  },
};

export class HuggingFaceProvider extends BaseProvider {
  constructor() {
    super(HUGGINGFACE_CONFIG);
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
      model: 'mistralai/Mistral-7B-Instruct-v0.2',
      messages: [{ role: 'user', content: config.prompt }],
      temperature: config.temperature,
      max_tokens: config.maxTokens,
      top_p: config.topP,
    };
  }

  protected parseResponse(response: any): NormalizedResponse {
    // New HF Inference Providers use OpenAI-compatible chat completions format
    const choice = response.choices?.[0];
    const text = choice?.message?.content || '';
    const usage = response.usage || {};

    return {
      text,
      inputTokens: usage.prompt_tokens || 0,
      outputTokens: usage.completion_tokens || Math.ceil(text.length / 4),
      totalTokens: usage.total_tokens || Math.ceil(text.length / 4),
      finishReason: choice?.finish_reason || 'stop',
    };
  }

  protected estimateCost(_inputTokens: number, _outputTokens: number): number {
    return 0; // Free tier
  }
}
