export interface ModelMetadata {
  modelSize: string;       // e.g., "685B", "70B", "7B"
  contextLength: number;   // Max context window in tokens
  architecture: string;    // e.g., "Dense Transformer", "MoE Transformer"
}

export interface ProviderConfig {
  id: string;
  name: string;
  displayName: string;
  apiEndpoint: string;
  apiKeyEnvVar: string;
  costPer1KTokens: {
    input: number;
    output: number;
  };
  timeout: number;
  maxRetries: number;
  supportsStreaming: boolean;
  modelMetadata?: ModelMetadata;
}

export interface ProviderRequestConfig {
  prompt: string;
  temperature: number;
  maxTokens: number;
  topP: number;
}

export interface NormalizedResponse {
  text: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  finishReason: string;
}
