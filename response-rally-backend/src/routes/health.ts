import { Router } from 'express';
import { getAvailableProviders } from '../providers';

const router = Router();

// GET /health — basic liveness check
router.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// GET /health/detailed — includes provider configuration status
router.get('/detailed', (_req, res) => {
  const providers = getAvailableProviders();

  const envKeyMap: Record<string, string> = {
    gemini: 'GEMINI_API_KEY',
    llama: 'GROQ_API_KEY',
    mistral: 'HUGGINGFACE_API_KEY',
    trinity: 'OPENROUTER_API_KEY',
    stepflash: 'OPENROUTER_API_KEY',
    gptoss: 'OPENROUTER_API_KEY',
  };

  const providerStatus = providers.map((id) => ({
    id,
    configured: !!(
      process.env[envKeyMap[id] || ''] &&
      process.env[envKeyMap[id] || ''] !== `your_${id}_api_key_here`
    ),
  }));

  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    providers: providerStatus,
    memory: process.memoryUsage(),
  });
});

export default router;
