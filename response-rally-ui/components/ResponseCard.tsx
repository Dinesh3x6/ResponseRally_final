'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Star,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Clock,
  Coins,
  FileText,
  Sparkles,
  Brain,
  Globe,
  Zap,
  Code2,
  Cpu,
  Layers,
  Hexagon,
  Activity,
  Gauge,
  Timer,
  Server,
  BarChart3,
} from 'lucide-react';
import { cn, formatLatency, formatCost, formatTokens, copyToClipboard } from '@/lib/utils';
import { MockResponse, ExtendedMetrics } from '@/types';
import { getProviderById } from '@/lib/providers';
import { Button } from './ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from './ui/tooltip';

interface ResponseCardProps {
  response: MockResponse;
  onMarkBest: (id: string) => void;
  index: number;
}

const TRUNCATE_LENGTH = 200;

// Provider icon mapping
const providerIcons: Record<string, React.ReactNode> = {
  gpt4: <Sparkles className="w-4 h-4" />,
  claude: <Brain className="w-4 h-4" />,
  gemini: <Globe className="w-4 h-4" />,
  mistral: <Zap className="w-4 h-4" />,
  llama: <Code2 className="w-4 h-4" />,
  trinity: <Layers className="w-4 h-4" />,
  stepflash: <Cpu className="w-4 h-4" />,
  gptoss: <Hexagon className="w-4 h-4" />,
};

export function ResponseCard({ response, onMarkBest, index }: ResponseCardProps) {
  const [isExpanded, setIsExpanded] = React.useState(false);
  const [isCopied, setIsCopied] = React.useState(false);
  const provider = getProviderById(response.providerId);
  const color = provider?.color || '#6366f1';

  const handleCopy = async () => {
    const success = await copyToClipboard(response.text);
    if (success) {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const isError = response.status === 'error';
  const isLongText = response.text.length > TRUNCATE_LENGTH;
  const displayText = isExpanded || !isLongText
    ? response.text
    : response.text.slice(0, TRUNCATE_LENGTH).trim() + '...';

  return (
    <TooltipProvider>
      <motion.div
        className={cn(
          'relative rounded-2xl overflow-hidden',
          'bg-white border shadow-sm',
          response.isBest && 'ring-2 ring-amber-400',
          isError ? 'border-red-200' : 'border-gray-200',
          'hover:shadow-md transition-all duration-300'
        )}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1, duration: 0.4 }}
        whileHover={{ y: -2 }}
      >
        {/* Best badge */}
        {response.isBest && (
          <motion.div
            className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-400"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.3 }}
          />
        )}

        {/* Header */}
        <div
          className="flex items-center justify-between p-4 border-b border-gray-100"
          style={{ backgroundColor: `${color}08` }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: `${color}15` }}
            >
              <span style={{ color }}>
                {providerIcons[response.providerId] || <Cpu className="w-4 h-4" />}
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-gray-900">{response.provider}</h3>
                {response.isBest && (
                  <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-600 text-xs font-medium border border-amber-200">
                    <Star className="w-3 h-3 fill-current" />
                    Best
                  </span>
                )}
              </div>
              {response.qualityScores && (
                <div className="flex items-center gap-1 mt-0.5">
                  <span className="text-xs text-gray-400">Quality:</span>
                  <span
                    className={cn(
                      'text-xs font-semibold',
                      response.qualityScores.overall >= 90
                        ? 'text-green-600'
                        : response.qualityScores.overall >= 80
                        ? 'text-blue-600'
                        : response.qualityScores.overall >= 70
                        ? 'text-amber-600'
                        : 'text-red-500'
                    )}
                  >
                    {response.qualityScores.overall}/100
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1">
            {!isError && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" onClick={handleCopy} className="h-8 w-8">
                    {isCopied ? (
                      <Check className="w-4 h-4 text-green-500" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{isCopied ? 'Copied!' : 'Copy response'}</TooltipContent>
              </Tooltip>
            )}
            {!isError && !response.isBest && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onMarkBest(response.id)}
                    className="h-8 w-8"
                  >
                    <Star className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Mark as Best</TooltipContent>
              </Tooltip>
            )}
          </div>
        </div>

        {/* Content */}
        {isError ? (
          <div className="p-6 flex items-center gap-4 bg-red-50">
            <div className="p-3 rounded-xl bg-red-100">
              <AlertCircle className="w-6 h-6 text-red-500" />
            </div>
            <div>
              <p className="font-medium text-red-600">Request Failed</p>
              <p className="text-sm text-gray-500 mt-1">{response.error}</p>
            </div>
          </div>
        ) : (
          <div className="p-5">
            <div className="prose prose-sm max-w-none">
              <div className="text-gray-700 leading-relaxed whitespace-pre-wrap text-sm">
                {displayText}
              </div>
            </div>

            {/* Show more / Show less toggle */}
            {isLongText && (
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="mt-3 text-sm font-medium text-purple-600 hover:text-purple-700 transition-colors flex items-center gap-1"
              >
                {isExpanded ? (
                  <>Show less <ChevronUp className="w-3.5 h-3.5" /></>
                ) : (
                  <>Show more <ChevronDown className="w-3.5 h-3.5" /></>
                )}
              </button>
            )}
          </div>
        )}

        {/* Per-Model Performance Dashboard (shown when expanded) */}
        <AnimatePresence>
          {isExpanded && !isError && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              {/* Performance Section */}
              <div className="px-5 pb-5">
                <div className="rounded-xl border border-gray-200 bg-gray-50/50 overflow-hidden">
                  {/* Performance Header */}
                  <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-200 bg-white">
                    <BarChart3 className="w-4 h-4 text-purple-600" />
                    <span className="text-sm font-semibold text-gray-900">Performance</span>
                  </div>

                  {/* Performance Metric Tiles */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-gray-200">
                    <PerformanceTile
                      icon={<Clock className="w-4 h-4" />}
                      label="Latency"
                      value={formatLatency(response.metadata.latency)}
                      barValue={Math.min(response.metadata.latency / 10000, 1)}
                      barColor="bg-blue-500"
                      iconColor="text-blue-600"
                    />
                    <PerformanceTile
                      icon={<Gauge className="w-4 h-4" />}
                      label="Throughput"
                      value={
                        response.extendedMetrics?.throughput != null
                          ? `${response.extendedMetrics.throughput.toFixed(1)} tok/s`
                          : response.metadata.tokensPerSecond
                          ? `${response.metadata.tokensPerSecond.toFixed(1)} tok/s`
                          : 'NA'
                      }
                      barValue={
                        response.extendedMetrics?.throughput != null
                          ? Math.min(response.extendedMetrics.throughput / 100, 1)
                          : response.metadata.tokensPerSecond
                          ? Math.min(response.metadata.tokensPerSecond / 100, 1)
                          : 0
                      }
                      barColor="bg-emerald-500"
                      iconColor="text-emerald-600"
                    />
                    <PerformanceTile
                      icon={<Timer className="w-4 h-4" />}
                      label="Time to First Token"
                      value={
                        response.extendedMetrics?.ttft != null
                          ? `${response.extendedMetrics.ttft}ms`
                          : response.metadata.ttft != null
                          ? `${response.metadata.ttft}ms`
                          : 'NA'
                      }
                      barValue={
                        response.extendedMetrics?.ttft != null
                          ? Math.min(response.extendedMetrics.ttft / 2000, 1)
                          : response.metadata.ttft != null
                          ? Math.min(response.metadata.ttft / 2000, 1)
                          : 0
                      }
                      barColor="bg-violet-500"
                      iconColor="text-violet-600"
                    />
                    <PerformanceTile
                      icon={<Activity className="w-4 h-4" />}
                      label="Latency/Token"
                      value={
                        response.extendedMetrics?.latencyPerToken != null
                          ? `${response.extendedMetrics.latencyPerToken.toFixed(1)} ms`
                          : 'NA'
                      }
                      barValue={
                        response.extendedMetrics?.latencyPerToken != null
                          ? Math.min(response.extendedMetrics.latencyPerToken / 100, 1)
                          : 0
                      }
                      barColor="bg-amber-500"
                      iconColor="text-amber-600"
                    />
                  </div>

                  {/* Model Specifications */}
                  {response.extendedMetrics && (
                    <>
                      <div className="flex items-center gap-2 px-4 py-3 border-t border-gray-200 bg-white">
                        <Server className="w-4 h-4 text-gray-500" />
                        <span className="text-sm font-semibold text-gray-900">Model Specifications</span>
                      </div>
                      <div className="grid grid-cols-3 md:grid-cols-4 gap-px bg-gray-200">
                        {[
                          { label: 'Model Size', value: response.extendedMetrics.modelSize },
                          {
                            label: 'Context Length',
                            value: response.extendedMetrics.contextLength != null
                              ? `${(response.extendedMetrics.contextLength / 1000).toFixed(0)}K`
                              : null,
                          },
                          { label: 'Memory Usage', value: response.extendedMetrics.memoryUsage },
                          { label: 'Energy Use', value: response.extendedMetrics.energyConsumption },
                          {
                            label: 'Token Accuracy',
                            value: response.extendedMetrics.tokenAccuracy != null
                              ? `${response.extendedMetrics.tokenAccuracy}%`
                              : null,
                          },
                          {
                            label: 'Top-K Accuracy',
                            value: response.extendedMetrics.topKAccuracy != null
                              ? `${response.extendedMetrics.topKAccuracy}%`
                              : null,
                          },
                          {
                            label: 'Next-Token Pred.',
                            value: response.extendedMetrics.nextTokenPredAccuracy != null
                              ? `${response.extendedMetrics.nextTokenPredAccuracy}%`
                              : null,
                          },
                          {
                            label: 'Compute Cost',
                            value: response.extendedMetrics.computeCost != null
                              ? formatCost(response.extendedMetrics.computeCost)
                              : null,
                          },
                          { label: 'Scaling Eff.', value: response.extendedMetrics.scalingEfficiency },
                        ].map((spec) => (
                          <div key={spec.label} className="bg-white px-3 py-2.5 text-center">
                            <p className="text-[10px] text-gray-400 uppercase tracking-wider leading-tight mb-0.5">
                              {spec.label}
                            </p>
                            <p className={cn(
                              'text-xs font-semibold',
                              spec.value != null ? 'text-gray-900' : 'text-gray-300'
                            )}>
                              {spec.value ?? 'NA'}
                            </p>
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {/* Rate Limit Usage (inside performance card) */}
                  {response.rateLimitInfo && (
                    <div className="px-4 py-3 bg-white border-t border-gray-200">
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="text-gray-500 font-medium">Rate Limit Usage</span>
                        <span
                          className={cn(
                            'font-semibold',
                            response.rateLimitInfo.usagePercentage > 80
                              ? 'text-red-500'
                              : response.rateLimitInfo.usagePercentage > 50
                              ? 'text-amber-500'
                              : 'text-green-500'
                          )}
                        >
                          {response.rateLimitInfo.usagePercentage.toFixed(0)}%
                          <span className="text-gray-400 ml-1 font-normal">
                            ({response.rateLimitInfo.requestsUsed}/{response.rateLimitInfo.requestsLimit} req/day)
                          </span>
                        </span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={cn(
                            'h-full rounded-full transition-all duration-500',
                            response.rateLimitInfo.usagePercentage > 80
                              ? 'bg-red-500'
                              : response.rateLimitInfo.usagePercentage > 50
                              ? 'bg-amber-500'
                              : 'bg-green-500'
                          )}
                          style={{
                            width: `${Math.min(response.rateLimitInfo.usagePercentage, 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer Metrics — always visible */}
        {!isError && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-gray-50/50">
            <div className="flex items-center gap-4">
              <MetricBadge
                icon={<Clock className="w-3.5 h-3.5" />}
                label="Latency"
                value={formatLatency(response.metadata.latency)}
              />
              <MetricBadge
                icon={<FileText className="w-3.5 h-3.5" />}
                label="Tokens"
                value={formatTokens(response.metadata.tokenCount)}
              />
              <MetricBadge
                icon={<Coins className="w-3.5 h-3.5" />}
                label="Cost"
                value={formatCost(response.metadata.estimatedCost)}
              />
            </div>
            <div className="flex items-center gap-2">
              {response.metadata.tokensPerSecond && (
                <span className="text-xs text-gray-400">
                  {response.metadata.tokensPerSecond.toFixed(1)} tok/s
                </span>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </TooltipProvider>
  );
}

// ── Performance Tile (OpenRouter-inspired) ──────────────────────────────────

interface PerformanceTileProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  barValue: number; // 0 to 1
  barColor: string;
  iconColor: string;
}

function PerformanceTile({ icon, label, value, barValue, barColor, iconColor }: PerformanceTileProps) {
  return (
    <div className="bg-white px-4 py-3">
      <div className="flex items-center gap-1.5 mb-1">
        <span className={iconColor}>{icon}</span>
        <span className="text-[11px] text-gray-400 font-medium uppercase tracking-wider">{label}</span>
      </div>
      <p className={cn('text-lg font-bold mb-2', value === 'NA' ? 'text-gray-300' : 'text-gray-900')}>
        {value}
      </p>
      {barValue > 0 && (
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <motion.div
            className={cn('h-full rounded-full', barColor)}
            initial={{ width: 0 }}
            animate={{ width: `${barValue * 100}%` }}
            transition={{ duration: 0.6, delay: 0.2 }}
          />
        </div>
      )}
    </div>
  );
}

// ── Metric Badge ────────────────────────────────────────────────────────────

interface MetricBadgeProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

function MetricBadge({ icon, label, value }: MetricBadgeProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="flex items-center gap-1.5 text-gray-400 cursor-help">
          {icon}
          <span className="text-xs font-medium text-gray-700">{value}</span>
        </div>
      </TooltipTrigger>
      <TooltipContent>
        <p className="text-xs">{label}</p>
      </TooltipContent>
    </Tooltip>
  );
}
