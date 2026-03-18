import { BaseProvider } from './base';
import {
  ProviderConfig,
  ProviderRequestConfig,
  NormalizedResponse,
} from '../types/provider';

const GEMINI_CONFIG: ProviderConfig = {
  id: 'gemini',
  name: 'Google',
  displayName: 'Gemini 2.5 Flash',
  apiEndpoint: 'https://generativelanguage.googleapis.com/v1beta',
  apiKeyEnvVar: 'GEMINI_API_KEY',
  costPer1KTokens: { input: 0.00015, output: 0.0006 },
  timeout: 30000,
  maxRetries: 3,
  supportsStreaming: false,
  modelMetadata: {
    modelSize: 'Undisclosed',
    contextLength: 1000000,
    architecture: 'Dense Transformer',
  },
};

export class GeminiProvider extends BaseProvider {
  constructor() {
    super(GEMINI_CONFIG);
  }

  protected getHeaders(): Record<string, string> {
    return {
      'Content-Type': 'application/json',
    };
  }

  protected getRequestPath(): string {
    // API key is passed as a query parameter for Gemini
    return `/models/gemini-2.5-flash:generateContent?key=${this.apiKey}`;
  }

  protected buildRequestPayload(config: ProviderRequestConfig): Record<string, unknown> {
    return {
      contents: [
        {
          parts: [{ text: config.prompt }],
        },
      ],
      generationConfig: {
        temperature: config.temperature,
        maxOutputTokens: config.maxTokens,
        topP: config.topP,
      },
    };
  }

  protected parseResponse(response: any): NormalizedResponse {
    const candidate = response.candidates?.[0];
    const text = candidate?.content?.parts?.[0]?.text || '';
    const usageMetadata = response.usageMetadata || {};

    return {
      text,
      inputTokens: usageMetadata.promptTokenCount || 0,
      outputTokens: usageMetadata.candidatesTokenCount || 0,
      totalTokens: usageMetadata.totalTokenCount || 0,
      finishReason: candidate?.finishReason || 'STOP',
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
