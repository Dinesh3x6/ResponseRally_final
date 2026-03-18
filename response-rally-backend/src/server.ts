import express from 'express';
import dotenv from 'dotenv';
import { corsMiddleware } from './middleware/cors';
import { errorHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/requestLogger';
import { rateLimiter } from './middleware/rateLimiter';
import routes from './routes';
import { logger } from './utils/logger';

// Load environment variables FIRST
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ──────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(corsMiddleware);
app.use(requestLogger);
app.use(rateLimiter);

// ── Routes ─────────────────────────────────────────────────
app.use('/', routes);

// ── Error handling (must be registered last) ───────────────
app.use(errorHandler);

// ── Start server ───────────────────────────────────────────
app.listen(PORT, () => {
  logger.info(`ResponseRally Backend running on http://localhost:${PORT}`);
  logger.info(`Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);

  const configuredKeys = ['GEMINI_API_KEY', 'GROQ_API_KEY', 'HUGGINGFACE_API_KEY', 'OPENROUTER_API_KEY'].filter(
    (k) => process.env[k] && process.env[k] !== `your_${k.toLowerCase()}_here`
  );
  logger.info(`API keys configured: ${configuredKeys.length}/4`);
});

// ── Graceful shutdown ──────────────────────────────────────
process.on('SIGTERM', () => {
  logger.info('SIGTERM received — shutting down gracefully');
  process.exit(0);
});

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled rejection:', reason);
});

export default app;
