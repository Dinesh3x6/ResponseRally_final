# ResponseRally Backend

Production-ready Node.js/Express backend for the ResponseRally AI comparison platform.

## Architecture

| Layer | Description |
|-------|-------------|
| **API Gateway** | Express server with CORS, rate limiting, validation, and error handling |
| **Providers** | Gemini Pro, LLaMA 3.1 (Groq), Mistral 7B (HuggingFace) |
| **Orchestrator** | Parallel execution engine with graceful error handling |
| **Benchmark** | Calculates fastest, cheapest, best quality, averages |

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy env and add your API keys
cp .env.example .env

# 3. Start in development mode
npm run dev
```

The server starts at **http://localhost:3001**.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Basic liveness check |
| GET | `/health/detailed` | Provider configuration status + memory |
| POST | `/api/compare` | Compare prompt across AI providers |

### POST /api/compare

**Request:**
```json
{
  "prompt": "Explain quantum computing in simple terms",
  "providers": ["gemini", "llama", "mistral"],
  "mode": "standard",
  "config": {
    "temperature": 0.7,
    "maxTokens": 2048,
    "topP": 1.0
  }
}
```

**Response:** Returns `executionId`, `responses[]`, `benchmark`, and `metadata`.

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3001` | Server port |
| `FRONTEND_URL` | `http://localhost:3000` | CORS allowed origin |
| `GEMINI_API_KEY` | — | Google Gemini API key |
| `GROQ_API_KEY` | — | Groq API key (free LLaMA access) |
| `HUGGINGFACE_API_KEY` | — | HuggingFace Inference API key |
| `RATE_LIMIT_WINDOW_MS` | `900000` | Rate limit window (ms) |
| `RATE_LIMIT_MAX_REQUESTS` | `100` | Max requests per window |
| `LOG_LEVEL` | `info` | Winston log level |

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start with nodemon + ts-node |
| `npm run build` | Compile TypeScript → `dist/` |
| `npm start` | Run compiled JavaScript |
