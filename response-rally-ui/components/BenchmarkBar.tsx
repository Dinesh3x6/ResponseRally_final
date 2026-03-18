'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Zap, Coins, Trophy, BarChart2, CheckCircle2, Award, Gauge, Timer } from 'lucide-react';
import { cn, formatLatency, formatCost } from '@/lib/utils';
import { BenchmarkSummary } from '@/types';
import { getProviderById } from '@/lib/providers';

interface BenchmarkBarProps {
  summary: BenchmarkSummary;
}

export function BenchmarkBar({ summary }: BenchmarkBarProps) {
  return (
    <motion.div
      className="rounded-2xl bg-white border border-gray-200 shadow-sm p-4"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 rounded-lg bg-purple-50">
          <BarChart2 className="w-4 h-4 text-purple-600" />
        </div>
        <h3 className="font-semibold text-gray-900">Benchmark Results</h3>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {/* Best Overall */}
        {summary.bestOverall && (
          <BenchmarkCard
            icon={<Award className="w-4 h-4" />}
            label="Best Overall"
            value={`${summary.bestOverall.score}/100`}
            provider={summary.bestOverall.provider}
            providerId={summary.bestOverall.providerId}
            color="from-violet-500 to-purple-500"
            subtitle={summary.bestOverall.reasoning}
          />
        )}

        {/* Fastest */}
        <BenchmarkCard
          icon={<Zap className="w-4 h-4" />}
          label="Fastest"
          value={formatLatency(summary.fastest.value)}
          provider={summary.fastest.provider}
          providerId={summary.fastest.providerId}
          color="from-cyan-500 to-blue-500"
        />

        {/* Cheapest */}
        <BenchmarkCard
          icon={<Coins className="w-4 h-4" />}
          label="Cheapest"
          value={formatCost(summary.cheapest.value)}
          provider={summary.cheapest.provider}
          providerId={summary.cheapest.providerId}
          color="from-emerald-500 to-teal-500"
        />

        {/* Best Quality (if available) */}
        {summary.bestQuality && (
          <BenchmarkCard
            icon={<Trophy className="w-4 h-4" />}
            label="Top Quality"
            value={`${summary.bestQuality.value}/100`}
            provider={summary.bestQuality.provider}
            providerId={summary.bestQuality.providerId}
            color="from-amber-500 to-orange-500"
          />
        )}

        {/* Highest Throughput */}
        {summary.highestThroughput && (
          <BenchmarkCard
            icon={<Gauge className="w-4 h-4" />}
            label="Top Throughput"
            value={`${summary.highestThroughput.value.toFixed(1)} tok/s`}
            provider={summary.highestThroughput.provider}
            providerId={summary.highestThroughput.providerId}
            color="from-pink-500 to-rose-500"
          />
        )}

        {/* Fastest First Token */}
        {summary.lowestTTFT && (
          <BenchmarkCard
            icon={<Timer className="w-4 h-4" />}
            label="Fastest TTFT"
            value={formatLatency(summary.lowestTTFT.value)}
            provider={summary.lowestTTFT.provider}
            providerId={summary.lowestTTFT.providerId}
            color="from-sky-500 to-blue-500"
          />
        )}

        {/* Average Stats */}
        <div className="p-3 rounded-xl bg-white border border-gray-200 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <BarChart2 className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-xs text-gray-500">Avg. Latency</span>
          </div>
          <p className="text-lg font-bold text-gray-900">
            {formatLatency(summary.avgLatency)}
          </p>
        </div>

        {/* Avg Throughput */}
        {summary.avgThroughput != null && summary.avgThroughput > 0 && (
          <div className="p-3 rounded-xl bg-white border border-gray-200 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <Gauge className="w-3.5 h-3.5 text-gray-400" />
              <span className="text-xs text-gray-500">Avg. Throughput</span>
            </div>
            <p className="text-lg font-bold text-gray-900">
              {summary.avgThroughput.toFixed(1)} <span className="text-sm text-gray-400">tok/s</span>
            </p>
          </div>
        )}

        {/* Success Rate */}
        <div className="p-3 rounded-xl bg-white border border-gray-200 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-xs text-gray-500">Success Rate</span>
          </div>
          <div className="flex items-baseline gap-1">
            <p className="text-lg font-bold text-gray-900">{summary.successRate}%</p>
          </div>
        </div>
      </div>

      {/* Total Cost */}
      <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between">
        <span className="text-sm text-gray-500">Total Estimated Cost</span>
        <span className="text-lg font-semibold text-gray-900">
          {formatCost(summary.totalCost)}
        </span>
      </div>
    </motion.div>
  );
}

interface BenchmarkCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  provider: string;
  providerId: string;
  color: string;
  subtitle?: string;
}

function BenchmarkCard({
  icon,
  label,
  value,
  provider,
  providerId,
  color,
  subtitle,
}: BenchmarkCardProps) {
  const providerData = getProviderById(providerId);
  const providerColor = providerData?.color || '#6366f1';

  return (
    <motion.div
      className={cn(
        'relative p-3 rounded-xl overflow-hidden',
        'bg-gradient-to-br',
        color,
        'bg-opacity-10'
      )}
      whileHover={{ scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
    >
      {/* Background gradient */}
      <div
        className={cn(
          'absolute inset-0 bg-gradient-to-br opacity-[0.08]',
          color
        )}
      />

      <div className="relative">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-gray-700">{icon}</span>
          <span className="text-xs text-gray-500 font-medium">{label}</span>
        </div>
        <p className="text-xl font-bold text-gray-900 mb-1">{value}</p>
        <div className="flex items-center gap-1.5">
          <div
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: providerColor }}
          />
          <span className="text-xs text-gray-500">{provider}</span>
        </div>
        {subtitle && (
          <p className="text-[10px] text-gray-400 mt-1 leading-tight">{subtitle}</p>
        )}
      </div>
    </motion.div>
  );
}
