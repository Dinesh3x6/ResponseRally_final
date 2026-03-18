# ResponseRally UI

A modern, glassmorphic UI prototype for the ResponseRally AI Benchmarking Suite.

## Features

- 🎨 **Modern Glassmorphism Design** - Frosted glass effects with gradient accents
- ⚡ **Smooth Animations** - Framer Motion powered transitions and interactions
- 🌙 **Dark Theme** - Easy on the eyes with purple/blue/cyan gradients
- 📱 **Responsive** - Desktop-first design that works on all screen sizes
- 🔄 **Complete User Flow** - From onboarding to results

## Tech Stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Framer Motion**
- **Radix UI** (shadcn/ui style components)
- **Recharts** (for metrics visualization)
- **Lucide React** (icons)

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run the development server:**
   ```bash
   npm run dev
   ```

3. **Open [http://localhost:3000](http://localhost:3000)** in your browser

## Project Structure

```
response-rally-ui/
├── app/
│   ├── page.tsx              # Dashboard/Landing page
│   ├── compare/
│   │   └── page.tsx          # Main comparison interface
│   ├── layout.tsx            # Root layout
│   └── globals.css           # Global styles + Tailwind
├── components/
│   ├── ui/                   # Base UI components (shadcn-style)
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── tooltip.tsx
│   │   ├── slider.tsx
│   │   ├── switch.tsx
│   │   ├── checkbox.tsx
│   │   ├── accordion.tsx
│   │   └── dialog.tsx
│   ├── PromptInput.tsx       # Glassmorphic prompt textarea
│   ├── ProviderSelector.tsx  # Provider selection grid
│   ├── ModeToggle.tsx        # Standard/Judge mode toggle
│   ├── AdvancedSettings.tsx  # Collapsible settings panel
│   ├── OnboardingModal.tsx   # New user tutorial
│   ├── LoadingScreen.tsx     # Provider status cards
│   ├── ResponseCard.tsx      # Individual response display
│   ├── BenchmarkBar.tsx      # Results summary
│   ├── MetricsChart.tsx      # Performance comparison chart
│   ├── ExportButton.tsx      # JSON/CSV export
│   └── Toast.tsx             # Toast notifications
├── lib/
│   ├── providers.ts          # Provider configurations
│   ├── mockData.ts           # Mock responses and data
│   └── utils.ts              # Helper functions
└── types/
    └── index.ts              # TypeScript interfaces
```

## User Flow

1. **Landing/Dashboard** → User arrives, sees stats and recent comparisons
2. **Onboarding** → New users see a 4-slide tutorial (stored in localStorage)
3. **Compare Page** → Select providers, enter prompt, configure settings
4. **Loading State** → Watch provider progress with animated status cards
5. **Results** → View responses side-by-side, mark best, export data

## Mock Data

This is a **frontend prototype** with simulated backend responses. All API calls are mocked with realistic delays and sample responses. The mock data includes:

- 6 providers (GPT-4, Claude, Gemini, Mistral, LLaMA, DeepSeek)
- Simulated latency and token counts
- Quality scores for Judge Mode
- Error states for testing

## Keyboard Shortcuts

- `Ctrl + Enter` - Submit comparison
- `Escape` - Cancel loading

## License

MIT
