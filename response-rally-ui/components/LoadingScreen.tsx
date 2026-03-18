'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Check, X, Loader2, Sparkles, Brain, Globe, Zap, Code2, Cpu, Layers, Hexagon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ProviderStatus, ProviderStatusType } from '@/types';
import { getProviderById } from '@/lib/providers';

interface LoadingScreenProps {
  statuses: ProviderStatus[];
  onCancel?: () => void;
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

export function LoadingScreen({ statuses, onCancel }: LoadingScreenProps) {
  const completedCount = statuses.filter(
    (s) => s.status === 'success' || s.status === 'error'
  ).length;
  const totalCount = statuses.length;
  const overallProgress = (completedCount / totalCount) * 100;

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <motion.div
          className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center mb-4"
          animate={{
            scale: [1, 1.1, 1],
            rotate: [0, 5, -5, 0],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <Loader2 className="w-8 h-8 text-white animate-spin" />
        </motion.div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Running Comparison
        </h2>
        <p className="text-gray-500">
          Sending your prompt to {totalCount} providers...
        </p>
      </div>

      {/* Overall progress bar */}
      <div className="mb-8">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-gray-500">Overall Progress</span>
          <span className="text-gray-900 font-medium">
            {completedCount} / {totalCount} complete
          </span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500"
            initial={{ width: 0 }}
            animate={{ width: `${overallProgress}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        </div>
      </div>

      {/* Provider status cards */}
      <motion.div
        className="grid gap-3"
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 },
          },
        }}
      >
        {statuses.map((status) => (
          <ProviderStatusCard key={status.providerId} status={status} />
        ))}
      </motion.div>

      {/* Cancel button */}
      {onCancel && (
        <motion.div
          className="mt-8 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-700 transition-colors text-sm"
          >
            Cancel comparison
          </button>
        </motion.div>
      )}
    </div>
  );
}

interface ProviderStatusCardProps {
  status: ProviderStatus;
}

function ProviderStatusCard({ status }: ProviderStatusCardProps) {
  const provider = getProviderById(status.providerId);
  const color = provider?.color || '#6366f1';

  return (
    <motion.div
      className={cn(
        'relative p-4 rounded-xl',
        'bg-white border border-gray-200 shadow-sm',
        status.status === 'success' && 'border-green-300 bg-green-50',
        status.status === 'error' && 'border-red-300 bg-red-50'
      )}
      variants={{
        hidden: { opacity: 0, y: 10 },
        visible: { opacity: 1, y: 0 },
      }}
      layout
    >
      <div className="flex items-center gap-4">
        {/* Provider icon */}
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: `${color}20` }}
        >
          <span style={{ color }}>
            {providerIcons[status.providerId] || <Cpu className="w-5 h-5" />}
          </span>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h4 className="font-semibold text-gray-900 text-sm truncate">
              {status.provider}
            </h4>
            <StatusBadge status={status.status} />
          </div>
          <p className="text-xs text-gray-500 truncate">{status.message}</p>
        </div>
      </div>

      {/* Progress bar for loading/streaming */}
      {(status.status === 'loading' || status.status === 'streaming') && (
        <div className="mt-3">
          <div className="h-1 bg-gray-200 rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{
                background: `linear-gradient(90deg, ${color}, ${color}aa)`,
              }}
              initial={{ width: 0 }}
              animate={{ width: `${status.progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
      )}
    </motion.div>
  );
}

function StatusBadge({ status }: { status: ProviderStatusType }) {
  const config: Record<
    ProviderStatusType,
    { icon: React.ReactNode; text: string; className: string }
  > = {
    pending: {
      icon: <div className="w-2 h-2 rounded-full bg-gray-400" />,
      text: 'Waiting',
      className: 'text-gray-500 bg-gray-100',
    },
    loading: {
      icon: <Loader2 className="w-3 h-3 animate-spin" />,
      text: 'Loading',
      className: 'text-blue-600 bg-blue-50',
    },
    streaming: {
      icon: (
        <motion.div
          className="w-2 h-2 rounded-full bg-purple-400"
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 0.8, repeat: Infinity }}
        />
      ),
      text: 'Streaming',
      className: 'text-purple-600 bg-purple-50',
    },
    success: {
      icon: <Check className="w-3 h-3" />,
      text: 'Complete',
      className: 'text-green-600 bg-green-50',
    },
    error: {
      icon: <X className="w-3 h-3" />,
      text: 'Failed',
      className: 'text-red-600 bg-red-50',
    },
  };

  const { icon, text, className } = config[status];

  return (
    <span
      className={cn(
        'flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium',
        className
      )}
    >
      {icon}
      {text}
    </span>
  );
}
