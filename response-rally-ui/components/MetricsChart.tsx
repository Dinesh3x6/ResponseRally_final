'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { Clock, Coins, FileText, Zap, Timer, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';
import { MockResponse } from '@/types';
import { getProviderById } from '@/lib/providers';

interface MetricsChartProps {
  responses: MockResponse[];
}

type MetricType = 'latency' | 'tokens' | 'cost' | 'throughput' | 'ttft' | 'latencyPerToken';

export function MetricsChart({ responses }: MetricsChartProps) {
  const [activeMetric, setActiveMetric] = React.useState<MetricType>('latency');

  const successResponses = responses.filter((r) => r.status === 'success');

  const chartData = successResponses.map((response) => {
    const provider = getProviderById(response.providerId);
    return {
      name: response.provider,
      latency: response.metadata.latency,
      tokens: response.metadata.tokenCount,
      cost: response.metadata.estimatedCost * 1000, // Scale up for visibility
      throughput: response.extendedMetrics?.throughput || 0,
      ttft: response.extendedMetrics?.ttft || 0,
      latencyPerToken: response.extendedMetrics?.latencyPerToken || 0,
      color: provider?.color || '#6366f1',
    };
  });

  const metrics: { type: MetricType; label: string; icon: React.ReactNode; suffix: string }[] = [
    { type: 'latency', label: 'Latency', icon: <Clock className="w-4 h-4" />, suffix: 'ms' },
    { type: 'tokens', label: 'Tokens', icon: <FileText className="w-4 h-4" />, suffix: '' },
    { type: 'cost', label: 'Cost', icon: <Coins className="w-4 h-4" />, suffix: '×10⁻³ $' },
    { type: 'throughput', label: 'Throughput', icon: <Zap className="w-4 h-4" />, suffix: 'tok/s' },
    { type: 'ttft', label: 'TTFT', icon: <Timer className="w-4 h-4" />, suffix: 'ms' },
    { type: 'latencyPerToken', label: 'ms/token', icon: <Activity className="w-4 h-4" />, suffix: 'ms/tok' },
  ];

  return (
    <motion.div
      className="rounded-2xl bg-white border border-gray-200 shadow-sm p-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
    >
      {/* Header with metric selector */}
      <div className="flex flex-wrap items-center justify-between mb-6 gap-3">
        <h3 className="font-semibold text-gray-900">Performance Comparison</h3>
        <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-gray-100">
          {metrics.map((metric) => (
            <button
              key={metric.type}
              onClick={() => setActiveMetric(metric.type)}
              className={cn(
                'flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all',
                activeMetric === metric.type
                  ? 'bg-white text-purple-700 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              )}
            >
              {metric.icon}
              {metric.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 0, right: 20, left: 0, bottom: 0 }}
          >
            <XAxis
              type="number"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#6b7280', fontSize: 12 }}
            />
            <YAxis
              type="category"
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#111827', fontSize: 12 }}
              width={100}
            />
            <Tooltip
              cursor={{ fill: 'rgba(0, 0, 0, 0.04)' }}
              contentStyle={{
                backgroundColor: '#ffffff',
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
              }}
              labelStyle={{ color: '#111827', fontWeight: 600, marginBottom: 4 }}
              formatter={(value: number) => {
                if (activeMetric === 'latency') return [`${value}ms`, 'Latency'];
                if (activeMetric === 'tokens') return [value, 'Tokens'];
                if (activeMetric === 'throughput') return [`${value.toFixed(1)} tok/s`, 'Throughput'];
                if (activeMetric === 'ttft') return [`${value}ms`, 'TTFT'];
                if (activeMetric === 'latencyPerToken') return [`${value.toFixed(2)} ms/tok`, 'ms/token'];
                return [`$${(value / 1000).toFixed(5)}`, 'Cost'];
              }}
            />
            <Bar
              dataKey={activeMetric}
              radius={[0, 6, 6, 0]}
              maxBarSize={32}
              animationDuration={500}
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.color}
                  fillOpacity={0.8}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Legend/Suffix */}
      <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between text-sm">
        <span className="text-gray-500">
          {metrics.find((m) => m.type === activeMetric)?.label} comparison
        </span>
        <span className="text-gray-400">
          Unit: {metrics.find((m) => m.type === activeMetric)?.suffix || 'count'}
        </span>
      </div>
    </motion.div>
  );
}
