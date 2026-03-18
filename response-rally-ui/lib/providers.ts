import { Provider } from '@/types';

export const PROVIDERS: Provider[] = [
  {
    id: 'gemini',
    name: 'Google',
    displayName: 'Gemini 2.5 Flash',
    enabled: true,
    costPer1K: 0.00015,
    color: '#4285f4',
    description: 'Fast multimodal AI with strong reasoning',
  },
  {
    id: 'llama',
    name: 'Groq',
    displayName: 'LLaMA 3.3 70B',
    enabled: true,
    costPer1K: 0.00059,
    color: '#0668e1',
    description: 'Ultra-fast open source model via Groq',
  },
  {
    id: 'mistral',
    name: 'Hugging Face',
    displayName: 'Mistral 7B (HF)',
    enabled: true,
    costPer1K: 0,
    color: '#ff7000',
    description: 'Free open-weight model via HuggingFace',
  },
  {
    id: 'trinity',
    name: 'OpenRouter',
    displayName: 'Arcee Trinity Large',
    enabled: true,
    costPer1K: 0,
    color: '#4d6bfe',
    description: '400B MoE model, top free model on OpenRouter',
  },
  {
    id: 'stepflash',
    name: 'OpenRouter',
    displayName: 'Step 3.5 Flash',
    enabled: true,
    costPer1K: 0,
    color: '#a855f7',
    description: '196B reasoning model, fast & free via OpenRouter',
  },
  {
    id: 'gptoss',
    name: 'OpenRouter',
    displayName: 'GPT-OSS 120B',
    enabled: true,
    costPer1K: 0,
    color: '#00b894',
    description: 'OpenAI open-weight 117B MoE, free via OpenRouter',
  },
];

export const getProviderById = (id: string): Provider | undefined => {
  return PROVIDERS.find(p => p.id === id);
};

export const getProviderColor = (providerId: string): string => {
  const provider = getProviderById(providerId);
  return provider?.color || '#6366f1';
};

export const getEnabledProviders = (providers: Provider[]): Provider[] => {
  return providers.filter(p => p.enabled);
};

export const toggleProvider = (providers: Provider[], id: string): Provider[] => {
  return providers.map(p => 
    p.id === id ? { ...p, enabled: !p.enabled } : p
  );
};

export const selectAllProviders = (providers: Provider[]): Provider[] => {
  return providers.map(p => ({ ...p, enabled: true }));
};

export const deselectAllProviders = (providers: Provider[]): Provider[] => {
  return providers.map(p => ({ ...p, enabled: false }));
};
