import { BaseProvider } from './base';
import { GeminiProvider } from './gemini';
import { GroqProvider } from './groq';
import { HuggingFaceProvider } from './huggingface';
import {
  createTrinityProvider,
  createStepFlashProvider,
  createGptOssProvider,
} from './openrouter';

// Registry of all available providers
const PROVIDERS = new Map<string, () => BaseProvider>([
  ['gemini', () => new GeminiProvider()],
  ['llama', () => new GroqProvider()],
  ['mistral', () => new HuggingFaceProvider()],
  ['trinity', () => createTrinityProvider()],
  ['stepflash', () => createStepFlashProvider()],
  ['gptoss', () => createGptOssProvider()],
]);

/** Get a fresh provider instance by ID. */
export function getProvider(providerId: string): BaseProvider {
  const providerFactory = PROVIDERS.get(providerId);
  if (!providerFactory) {
    throw new Error(`Unknown provider: ${providerId}`);
  }
  return providerFactory();
}

/** Get all available provider IDs. */
export function getAvailableProviders(): string[] {
  return Array.from(PROVIDERS.keys());
}

/** Validate an array of provider IDs. */
export function validateProviders(
  providerIds: string[]
): { valid: string[]; invalid: string[] } {
  const valid: string[] = [];
  const invalid: string[] = [];

  for (const id of providerIds) {
    if (PROVIDERS.has(id)) {
      valid.push(id);
    } else {
      invalid.push(id);
    }
  }

  return { valid, invalid };
}
