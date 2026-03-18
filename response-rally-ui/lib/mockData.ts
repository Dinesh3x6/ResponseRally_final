import { MockResponse, BenchmarkSummary, ProviderStatus } from '@/types';
import { getProviderById } from './providers';

// Mock responses for prototype demonstration
export const MOCK_RESPONSES: MockResponse[] = [
  {
    id: '1',
    provider: 'GPT-4 Turbo',
    providerId: 'gpt4',
    text: `Based on your query, I'll provide a comprehensive analysis.

**Key Points:**

1. **Performance Optimization**: Modern applications require careful consideration of both frontend and backend performance. Implementing lazy loading, code splitting, and efficient caching strategies can significantly improve user experience.

2. **Architecture Considerations**: A microservices architecture offers scalability and maintainability benefits, but introduces complexity in service orchestration and data consistency.

3. **Best Practices**:
   - Use TypeScript for type safety
   - Implement proper error handling
   - Follow SOLID principles
   - Write comprehensive tests

4. **Recommendations**: Start with a monolithic architecture and evolve to microservices as your team and requirements grow. This approach reduces initial complexity while maintaining flexibility.

The optimal solution depends on your specific use case, team expertise, and scalability requirements.`,
    metadata: {
      latency: 1247,
      tokenCount: 245,
      inputTokens: 85,
      outputTokens: 160,
      estimatedCost: 0.00735,
      ttft: 342,
      tokensPerSecond: 45.2,
    },
    status: 'success',
  },
  {
    id: '2',
    provider: 'Claude Opus',
    providerId: 'claude',
    text: `I'll help you understand this topic thoroughly.

## Analysis

When approaching this problem, it's important to consider multiple perspectives:

### Technical Aspects
The implementation should prioritize:
- **Modularity**: Break down complex systems into manageable components
- **Testability**: Design with testing in mind from the start
- **Documentation**: Maintain clear, up-to-date documentation

### Strategic Considerations
Consider these factors for long-term success:
- Team skill alignment with technology choices
- Ecosystem maturity and community support
- Total cost of ownership over 3-5 years

### Practical Recommendations
1. Start with clear requirements documentation
2. Create proof-of-concept for risky areas
3. Establish coding standards early
4. Plan for incremental delivery

This balanced approach ensures both immediate productivity and sustainable growth.`,
    metadata: {
      latency: 892,
      tokenCount: 228,
      inputTokens: 85,
      outputTokens: 143,
      estimatedCost: 0.00342,
      ttft: 245,
      tokensPerSecond: 58.3,
    },
    status: 'success',
    isBest: true,
    qualityScores: {
      overall: 94,
      accuracy: 92,
      relevance: 96,
      clarity: 95,
      helpfulness: 93,
      completeness: 94,
    },
  },
  {
    id: '3',
    provider: 'Gemini Pro',
    providerId: 'gemini',
    text: `Here's my analysis of your question:

**Overview**
This is a multifaceted topic that requires careful consideration of various factors.

**Key Insights:**
• The primary challenge lies in balancing competing priorities
• Modern solutions often involve trade-offs between simplicity and flexibility
• Industry best practices continue to evolve rapidly

**Technical Breakdown:**
1. Foundation Layer - Establish core infrastructure
2. Application Layer - Build business logic
3. Presentation Layer - Create user interfaces
4. Integration Layer - Connect external systems

**Conclusion:**
Success depends on clear requirements, iterative development, and continuous feedback loops. I recommend starting small and scaling based on validated learnings.

Would you like me to elaborate on any specific aspect?`,
    metadata: {
      latency: 1456,
      tokenCount: 210,
      inputTokens: 85,
      outputTokens: 125,
      estimatedCost: 0.00021,
      ttft: 412,
      tokensPerSecond: 38.7,
    },
    status: 'success',
    qualityScores: {
      overall: 88,
      accuracy: 87,
      relevance: 90,
      clarity: 89,
      helpfulness: 86,
      completeness: 88,
    },
  },
  {
    id: '4',
    provider: 'Mistral Large',
    providerId: 'mistral',
    text: '',
    metadata: {
      latency: 30000,
      tokenCount: 0,
      inputTokens: 85,
      outputTokens: 0,
      estimatedCost: 0,
    },
    status: 'error',
    error: 'Connection timeout after 30s - Provider temporarily unavailable',
  },
  {
    id: '5',
    provider: 'LLaMA 3',
    providerId: 'llama',
    text: `Let me address your question directly.

**Summary:**
The approach you're considering is sound, but there are several optimizations worth exploring.

**Recommendations:**
- Prioritize simplicity over premature optimization
- Use established patterns rather than inventing new ones
- Measure before optimizing

**Implementation Steps:**
1. Define clear success metrics
2. Build minimal viable solution
3. Gather user feedback
4. Iterate based on data

**Final Thoughts:**
The best architecture is one your team can maintain and evolve. Focus on solving real problems rather than hypothetical ones.`,
    metadata: {
      latency: 678,
      tokenCount: 156,
      inputTokens: 85,
      outputTokens: 71,
      estimatedCost: 0.00012,
      ttft: 156,
      tokensPerSecond: 72.1,
    },
    status: 'success',
    qualityScores: {
      overall: 82,
      accuracy: 80,
      relevance: 85,
      clarity: 84,
      helpfulness: 81,
      completeness: 80,
    },
  },
  {
    id: '6',
    provider: 'DeepSeek V3',
    providerId: 'deepseek',
    text: `I'll provide a structured response to your inquiry.

## Executive Summary
Your question touches on several important considerations in modern software development.

## Detailed Analysis

### Pros
- Improved maintainability
- Better scalability options
- Enhanced team collaboration
- Clearer separation of concerns

### Cons
- Increased initial complexity
- Higher learning curve
- More infrastructure overhead
- Potential for over-engineering

### Recommendation
Start with a pragmatic approach:
1. Identify core requirements
2. Choose technologies that match team expertise
3. Build incrementally
4. Refactor when patterns emerge

## Conclusion
The right solution balances immediate needs with future flexibility. Avoid both under-engineering and over-engineering.`,
    metadata: {
      latency: 1102,
      tokenCount: 198,
      inputTokens: 85,
      outputTokens: 113,
      estimatedCost: 0.00028,
      ttft: 298,
      tokensPerSecond: 51.4,
    },
    status: 'success',
    qualityScores: {
      overall: 86,
      accuracy: 85,
      relevance: 88,
      clarity: 87,
      helpfulness: 84,
      completeness: 86,
    },
  },
];

// Calculate benchmark summary from responses
export const calculateBenchmark = (responses: MockResponse[]): BenchmarkSummary => {
  const successResponses = responses.filter(r => r.status === 'success');
  
  if (successResponses.length === 0) {
    return {
      fastest: { provider: 'N/A', providerId: '', value: 0 },
      cheapest: { provider: 'N/A', providerId: '', value: 0 },
      avgTokens: 0,
      avgLatency: 0,
      totalCost: 0,
      successRate: 0,
    };
  }

  const fastest = successResponses.reduce((min, r) => 
    r.metadata.latency < min.metadata.latency ? r : min
  );
  
  const cheapest = successResponses.reduce((min, r) => 
    r.metadata.estimatedCost < min.metadata.estimatedCost ? r : min
  );

  const bestQuality = successResponses
    .filter(r => r.qualityScores?.overall)
    .reduce((max, r) => 
      (r.qualityScores?.overall || 0) > (max.qualityScores?.overall || 0) ? r : max
    , successResponses[0]);

  const avgTokens = successResponses.reduce((sum, r) => sum + r.metadata.tokenCount, 0) / successResponses.length;
  const avgLatency = successResponses.reduce((sum, r) => sum + r.metadata.latency, 0) / successResponses.length;
  const totalCost = successResponses.reduce((sum, r) => sum + r.metadata.estimatedCost, 0);
  const successRate = (successResponses.length / responses.length) * 100;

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
    bestQuality: bestQuality.qualityScores ? {
      provider: bestQuality.provider,
      providerId: bestQuality.providerId,
      value: bestQuality.qualityScores.overall,
    } : undefined,
    avgTokens: Math.round(avgTokens),
    avgLatency: Math.round(avgLatency),
    totalCost,
    successRate: Math.round(successRate),
  };
};

// Generate initial loading statuses
export const generateInitialStatuses = (providerIds: string[]): ProviderStatus[] => {
  return providerIds.map(id => {
    const provider = getProviderById(id);
    return {
      providerId: id,
      provider: provider?.displayName || id,
      status: 'pending',
      progress: 0,
      message: 'Waiting to start...',
    };
  });
};

// Simulate loading progression
export const simulateLoadingProgression = (
  providerId: string,
  onUpdate: (status: ProviderStatus) => void,
  onComplete: (response: MockResponse) => void
): void => {
  const provider = getProviderById(providerId);
  const mockResponse = MOCK_RESPONSES.find(r => r.providerId === providerId);
  
  if (!provider || !mockResponse) return;

  const messages = [
    'Connecting to API...',
    'Sending request...',
    `Waiting for ${provider.displayName}...`,
    'Receiving response...',
    'Processing tokens...',
  ];

  let progress = 0;
  const totalDuration = mockResponse.status === 'error' ? 3000 : 2000 + Math.random() * 2000;
  const interval = totalDuration / 20;

  const timer = setInterval(() => {
    progress += 5;
    const messageIndex = Math.min(Math.floor(progress / 25), messages.length - 1);
    
    onUpdate({
      providerId,
      provider: provider.displayName,
      status: progress < 30 ? 'loading' : 'streaming',
      progress: Math.min(progress, 95),
      message: messages[messageIndex],
    });

    if (progress >= 100) {
      clearInterval(timer);
      onUpdate({
        providerId,
        provider: provider.displayName,
        status: mockResponse.status === 'error' ? 'error' : 'success',
        progress: 100,
        message: mockResponse.status === 'error' ? mockResponse.error || 'Error occurred' : 'Complete',
      });
      onComplete(mockResponse);
    }
  }, interval);
};

// Sample prompts for demonstration
export const SAMPLE_PROMPTS = [
  "Explain the key differences between microservices and monolithic architecture, including pros and cons of each approach.",
  "What are the best practices for implementing authentication in a modern web application?",
  "Compare React, Vue, and Angular for building enterprise applications.",
  "How should I structure a large-scale Node.js backend application?",
  "Explain the CAP theorem and its implications for distributed systems.",
];

// Recent comparisons mock data for dashboard
export const MOCK_RECENT_COMPARISONS = [
  {
    id: '1',
    prompt: 'Explain microservices vs monolithic architecture...',
    timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 min ago
    providersUsed: ['gpt4', 'claude', 'gemini'],
    bestProvider: 'claude',
  },
  {
    id: '2',
    prompt: 'Best practices for React performance optimization...',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
    providersUsed: ['gpt4', 'claude', 'llama'],
    bestProvider: 'gpt4',
  },
  {
    id: '3',
    prompt: 'Compare PostgreSQL vs MongoDB for e-commerce...',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
    providersUsed: ['gpt4', 'gemini', 'deepseek'],
    bestProvider: 'gemini',
  },
];

// Dashboard stats mock data
export const MOCK_DASHBOARD_STATS = {
  totalComparisons: 47,
  providersActive: 6,
  avgResponseTime: 1.2,
  tokensSaved: 12450,
};
