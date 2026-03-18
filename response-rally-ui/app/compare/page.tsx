'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Rocket,
  ArrowLeft,
  Send,
  RotateCcw,
  Lightbulb,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PromptInput } from '@/components/PromptInput';
import { ProviderSelector } from '@/components/ProviderSelector';
import { ModeToggle } from '@/components/ModeToggle';
import { AdvancedSettings } from '@/components/AdvancedSettings';
import { LoadingScreen } from '@/components/LoadingScreen';
import { ResponseCard } from '@/components/ResponseCard';
import { BenchmarkBar } from '@/components/BenchmarkBar';
import { MetricsChart } from '@/components/MetricsChart';
import { ExportButton } from '@/components/ExportButton';
import { useToast } from '@/components/Toast';
import { PROVIDERS, toggleProvider, selectAllProviders, deselectAllProviders } from '@/lib/providers';
import {
  SAMPLE_PROMPTS,
  generateInitialStatuses,
} from '@/lib/mockData';
import { validatePromptInput, getDefaultSettings, isCtrlEnter } from '@/lib/utils';
import { compareProviders } from '@/lib/api';
import {
  Provider,
  ComparisonMode,
  AdvancedSettings as AdvancedSettingsType,
  MockResponse,
  ProviderStatus,
  BenchmarkSummary,
} from '@/types';

type ViewState = 'input' | 'loading' | 'results';

export default function ComparePage() {
  const { addToast } = useToast();
  
  // State
  const [viewState, setViewState] = React.useState<ViewState>('input');
  const [prompt, setPrompt] = React.useState('');
  const [providers, setProviders] = React.useState<Provider[]>(PROVIDERS);
  const [mode, setMode] = React.useState<ComparisonMode>('standard');
  const [settings, setSettings] = React.useState<AdvancedSettingsType>(getDefaultSettings());
  const [validationError, setValidationError] = React.useState<string | undefined>();
  
  // Loading state
  const [loadingStatuses, setLoadingStatuses] = React.useState<ProviderStatus[]>([]);
  
  // Results state
  const [responses, setResponses] = React.useState<MockResponse[]>([]);
  const [benchmark, setBenchmark] = React.useState<BenchmarkSummary | null>(null);

  // Validation
  const validation = validatePromptInput(prompt, providers);

  // Handle submit
  const handleSubmit = () => {
    if (!validation.isValid) {
      setValidationError(validation.error);
      addToast('error', validation.error || 'Invalid input');
      return;
    }

    setValidationError(undefined);
    startComparison();
  };

  // Start comparison simulation
  const startComparison = async () => {
    const enabledProviders = providers.filter(p => p.enabled);
    const providerIds = enabledProviders.map(p => p.id);
    
    // Initialize loading state
    setLoadingStatuses(generateInitialStatuses(providerIds));
    setViewState('loading');
    setResponses([]);
    setBenchmark(null);

    // Call real backend API
    try {
      const result = await compareProviders({
        prompt,
        providers: providerIds,
        mode,
        config: {
          temperature: settings.temperature,
          maxTokens: settings.maxTokens,
          topP: settings.topP,
        },
      });

      setResponses(result.responses);
      setBenchmark(result.benchmark);
      setViewState('results');
      addToast('success', 'Comparison complete!');
    } catch (error: any) {
      addToast('error', error.message || 'Comparison failed. Is the backend running?');
      setViewState('input');
    }
  };

  // Handle mark as best
  const handleMarkBest = (id: string) => {
    setResponses(prev => 
      prev.map(r => ({
        ...r,
        isBest: r.id === id,
      }))
    );
    addToast('success', 'Response marked as best');
  };

  // Handle new comparison
  const handleNewComparison = () => {
    setViewState('input');
    setPrompt('');
    setResponses([]);
    setBenchmark(null);
    setLoadingStatuses([]);
  };

  // Handle cancel
  const handleCancel = () => {
    setViewState('input');
    setLoadingStatuses([]);
  };

  // Try sample prompt
  const trySamplePrompt = () => {
    const randomPrompt = SAMPLE_PROMPTS[Math.floor(Math.random() * SAMPLE_PROMPTS.length)];
    setPrompt(randomPrompt);
    addToast('info', 'Sample prompt loaded');
  };

  // Keyboard shortcuts
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isCtrlEnter(e as unknown as React.KeyboardEvent) && viewState === 'input') {
        e.preventDefault();
        handleSubmit();
      }
      if (e.key === 'Escape') {
        if (viewState === 'loading') {
          handleCancel();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewState, prompt, providers, validation]);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/80 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="icon" className="mr-2">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center">
                  <Rocket className="w-5 h-5 text-white" />
                </div>
                <div>
                  <span className="text-xl font-bold gradient-text">ResponseRally</span>
                  <p className="text-xs text-gray-400">AI Comparison Tool</p>
                </div>
              </div>
            </div>
            
            {viewState === 'results' && (
              <div className="flex items-center gap-3">
                <ExportButton responses={responses} prompt={prompt} />
                <Button variant="outline" onClick={handleNewComparison} className="gap-2">
                  <RotateCcw className="w-4 h-4" />
                  New Comparison
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <AnimatePresence mode="wait">
          {/* Input View */}
          {viewState === 'input' && (
            <motion.div
              key="input"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-8"
            >
              {/* Page Title */}
              <div className="text-center max-w-2xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  Compare AI Responses
                </h1>
                <p className="text-gray-500">
                  Enter your prompt below and select the AI providers you want to compare
                </p>
              </div>

              {/* Prompt Input */}
              <div className="max-w-3xl mx-auto">
                <PromptInput
                  value={prompt}
                  onChange={setPrompt}
                  onSubmit={handleSubmit}
                  error={validationError}
                />
                
                {/* Sample prompt button */}
                <div className="flex justify-center mt-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={trySamplePrompt}
                    className="gap-2 text-gray-400 hover:text-gray-700"
                  >
                    <Lightbulb className="w-4 h-4" />
                    Try a sample prompt
                  </Button>
                </div>
              </div>

              {/* Provider Selection */}
              <div className="max-w-4xl mx-auto">
                <ProviderSelector
                  providers={providers}
                  onToggle={(id) => setProviders(toggleProvider(providers, id))}
                  onSelectAll={() => setProviders(selectAllProviders(providers))}
                  onDeselectAll={() => setProviders(deselectAllProviders(providers))}
                />
              </div>

              {/* Mode and Settings Row */}
              <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-6">
                <ModeToggle mode={mode} onChange={setMode} />
                <AdvancedSettings settings={settings} onChange={setSettings} />
              </div>

              {/* Submit Button */}
              <div className="flex justify-center pt-4">
                <Button
                  size="xl"
                  onClick={handleSubmit}
                  disabled={!validation.isValid}
                  className="gap-3 min-w-[200px]"
                >
                  <Send className="w-5 h-5" />
                  Run Comparison
                </Button>
              </div>
            </motion.div>
          )}

          {/* Loading View */}
          {viewState === 'loading' && (
            <motion.div
              key="loading"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="py-12"
            >
              <LoadingScreen
                statuses={loadingStatuses}
                onCancel={handleCancel}
              />
            </motion.div>
          )}

          {/* Results View */}
          {viewState === 'results' && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-8"
            >
              {/* Original Prompt Display */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                <p className="text-xs text-gray-400 uppercase tracking-wider mb-2">
                  Your Prompt
                </p>
                <p className="text-gray-900">{prompt}</p>
              </div>

              {/* Benchmark Summary */}
              {benchmark && <BenchmarkBar summary={benchmark} />}

              {/* Response Cards Grid */}
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Responses ({responses.filter(r => r.status === 'success').length} successful)
                </h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {responses.map((response, index) => (
                    <ResponseCard
                      key={response.id}
                      response={response}
                      onMarkBest={handleMarkBest}
                      index={index}
                    />
                  ))}
                </div>
              </div>

              {/* Metrics Chart */}
              {responses.filter(r => r.status === 'success').length > 1 && (
                <MetricsChart responses={responses} />
              )}

              {/* Bottom Actions */}
              <div className="flex justify-center gap-4 pt-8 pb-12">
                <Button variant="outline" onClick={handleNewComparison} className="gap-2">
                  <RotateCcw className="w-4 h-4" />
                  Start New Comparison
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
