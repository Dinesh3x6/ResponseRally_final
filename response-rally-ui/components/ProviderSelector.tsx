'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Check, Sparkles, Zap, Brain, Cpu, Globe, Code2, Layers, Hexagon } from 'lucide-react';
import { cn, formatCost } from '@/lib/utils';
import { Provider } from '@/types';
import { Button } from './ui/button';

interface ProviderSelectorProps {
  providers: Provider[];
  onToggle: (id: string) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
}

// Provider icon mapping
const providerIcons: Record<string, React.ReactNode> = {
  gpt4: <Sparkles className="w-5 h-5" />,
  claude: <Brain className="w-5 h-5" />,
  gemini: <Globe className="w-5 h-5" />,
  mistral: <Zap className="w-5 h-5" />,
  llama: <Code2 className="w-5 h-5" />,
  trinity: <Layers className="w-5 h-5" />,
  stepflash: <Cpu className="w-5 h-5" />,
  gptoss: <Hexagon className="w-5 h-5" />,
};

export function ProviderSelector({
  providers,
  onToggle,
  onSelectAll,
  onDeselectAll,
}: ProviderSelectorProps) {
  const enabledCount = providers.filter((p) => p.enabled).length;
  const allSelected = enabledCount === providers.length;
  const noneSelected = enabledCount === 0;

  return (
    <div className="space-y-4">
      {/* Header with controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h3 className="text-lg font-semibold text-gray-900">Select Providers</h3>
          <span className="px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 text-xs font-medium border border-purple-200">
            {enabledCount} selected
          </span>
        </div>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onSelectAll}
            disabled={allSelected}
            className="text-xs"
          >
            Select All
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onDeselectAll}
            disabled={noneSelected}
            className="text-xs"
          >
            Clear All
          </Button>
        </div>
      </div>

      {/* Provider grid */}
      <motion.div
        className="grid grid-cols-2 md:grid-cols-3 gap-3"
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: { staggerChildren: 0.05 },
          },
        }}
      >
        {providers.map((provider) => (
          <ProviderCard
            key={provider.id}
            provider={provider}
            onToggle={() => onToggle(provider.id)}
          />
        ))}
      </motion.div>

      {/* Warning when no providers selected */}
      {noneSelected && (
        <motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm text-amber-400 flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
          Please select at least one provider to compare
        </motion.p>
      )}
    </div>
  );
}

interface ProviderCardProps {
  provider: Provider;
  onToggle: () => void;
}

function ProviderCard({ provider, onToggle }: ProviderCardProps) {
  return (
    <motion.button
      onClick={onToggle}
      className={cn(
        'relative p-4 rounded-xl text-left transition-all duration-300 group',
        'bg-white border shadow-sm',
        provider.enabled
          ? 'border-purple-300 bg-purple-50/50 shadow-purple-100'
          : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
      )}
      variants={{
        hidden: { opacity: 0, y: 10 },
        visible: { opacity: 1, y: 0 },
      }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      style={{
        boxShadow: provider.enabled
          ? `0 0 20px ${provider.color}20`
          : 'none',
      }}
    >
      {/* Selection indicator */}
      <div
        className={cn(
          'absolute top-3 right-3 w-5 h-5 rounded-full flex items-center justify-center transition-all',
          provider.enabled
            ? 'bg-gradient-to-r from-violet-500 to-purple-500'
            : 'bg-gray-100 group-hover:bg-gray-200'
        )}
      >
        {provider.enabled && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 500, damping: 25 }}
          >
            <Check className="w-3 h-3 text-white" />
          </motion.div>
        )}
      </div>

      {/* Provider icon with color */}
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 transition-transform group-hover:scale-110"
        style={{ backgroundColor: `${provider.color}20` }}
      >
        <span style={{ color: provider.color }}>
          {providerIcons[provider.id] || <Cpu className="w-5 h-5" />}
        </span>
      </div>

      {/* Provider info */}
      <div>
        <h4 className="font-semibold text-gray-900 text-sm">{provider.displayName}</h4>
        <p className="text-xs text-gray-400 mt-0.5">{provider.name}</p>
      </div>

      {/* Cost indicator */}
      <div className="mt-3 pt-3 border-t border-gray-100">
        <p className="text-xs text-gray-500">
          ~{formatCost(provider.costPer1K)}/1K tokens
        </p>
      </div>

      {/* Hover glow effect */}
      <div
        className={cn(
          'absolute inset-0 rounded-xl opacity-0 transition-opacity pointer-events-none',
          'group-hover:opacity-100'
        )}
        style={{
          background: `radial-gradient(circle at center, ${provider.color}10 0%, transparent 70%)`,
        }}
      />
    </motion.button>
  );
}
