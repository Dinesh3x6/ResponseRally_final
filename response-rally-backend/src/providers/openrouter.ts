import { BaseProvider } from './base';
import {
  ProviderConfig,
  ProviderRequestConfig,
  NormalizedResponse,
} from '../types/provider';

// ─── OpenRouter Model Configs ────────────────────────────────────────────────
// Selected: top 3 most-used free models on OpenRouter (Feb 2026)

const TRINITY_CONFIG: ProviderConfig = {
  id: 'trinity',
  name: 'OpenRouter',
  displayName: 'Arcee Trinity Large',
  apiEndpoint: 'https://openrouter.ai/api/v1',
  apiKeyEnvVar: 'OPENROUTER_API_KEY',
  costPer1KTokens: { input: 0, output: 0 },
  timeout: 60000,
  maxRetries: 3,
  supportsStreaming: false,
  modelMetadata: {
    modelSize: '400B (13B active)',
    contextLength: 131000,
    architecture: 'MoE Transformer',
  },
};

const STEPFLASH_CONFIG: ProviderConfig = {
  id: 'stepflash',
  name: 'OpenRouter',
  displayName: 'Step 3.5 Flash',
  apiEndpoint: 'https://openrouter.ai/api/v1',
  apiKeyEnvVar: 'OPENROUTER_API_KEY',
  costPer1KTokens: { input: 0, output: 0 },
  timeout: 60000,
  maxRetries: 3,
  supportsStreaming: false,
  modelMetadata: {
    modelSize: '196B (11B active)',
    contextLength: 256000,
    architecture: 'MoE Transformer',
  },
};

const GPTOSS_CONFIG: ProviderConfig = {
  id: 'gptoss',
  name: 'OpenRouter',
  displayName: 'OpenAI gpt-oss-120b',
  apiEndpoint: 'https://openrouter.ai/api/v1',
  apiKeyEnvVar: 'OPENROUTER_API_KEY',
  costPer1KTokens: { input: 0, output: 0 },
  timeout: 60000,
  maxRetries: 3,
  supportsStreaming: false,
  modelMetadata: {
    modelSize: '117B (5.1B active)',
    contextLength: 131000,
    architecture: 'MoE Transformer',
  },
};

// ─── OpenRouter Provider Class ───────────────────────────────────────────────

export class OpenRouterProvider extends BaseProvider {
  private modelId: string;

  constructor(config: ProviderConfig, modelId: string) {
    super(config);
    this.modelId = modelId;
  }

  protected getHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': process.env.FRONTEND_URL || 'http://localhost:3000',
      'X-Title': 'ResponseRally',
    };
  }

  protected getRequestPath(): string {
    return '/chat/completions';
  }

  protected buildRequestPayload(
    config: ProviderRequestConfig
  ): Record<string, unknown> {
    return {
      model: this.modelId,
      messages: [{ role: 'user', content: config.prompt }],
      temperature: config.temperature,
      max_tokens: config.maxTokens,
      top_p: config.topP,
    };
  }

  protected parseResponse(response: any): NormalizedResponse {
    const choice = response.choices?.[0];
    // Some reasoning models put output in reasoning_content instead of content
    let text = choice?.message?.content || '';

    // If content is empty, try reasoning_content (DeepSeek R1, etc.)
    if (!text && choice?.message?.reasoning_content) {
      text = choice.message.reasoning_content;
    }

    // Strip <think>…</think> wrapper if present
    if (text.includes('</think>')) {
      const afterThink = text.split('</think>').pop()?.trim();
      if (afterThink) {
        text = afterThink;
      }
    }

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
    return 0; // Free tier — no charges
  }
}

// ─── Factory Functions ───────────────────────────────────────────────────────

export function createTrinityProvider(): OpenRouterProvider {
  return new OpenRouterProvider(TRINITY_CONFIG, 'arcee-ai/trinity-large-preview:free');
}

export function createStepFlashProvider(): OpenRouterProvider {
  return new OpenRouterProvider(STEPFLASH_CONFIG, 'stepfun/step-3.5-flash:free');
}

export function createGptOssProvider(): OpenRouterProvider {
  return new OpenRouterProvider(GPTOSS_CONFIG, 'openai/gpt-oss-120b:free');
}
