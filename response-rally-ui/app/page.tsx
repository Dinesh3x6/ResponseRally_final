'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Rocket,
  BarChart3,
  Zap,
  Clock,
  TrendingUp,
  ChevronRight,
  Star,
  Sparkles,
  Brain,
  Globe,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { OnboardingModal } from '@/components/OnboardingModal';
import { isNewUser, formatRelativeTime, truncateText } from '@/lib/utils';
import { getProviderById } from '@/lib/providers';
import {
  MOCK_RECENT_COMPARISONS,
  MOCK_DASHBOARD_STATS,
} from '@/lib/mockData';

export default function DashboardPage() {
  const [showOnboarding, setShowOnboarding] = React.useState(false);

  // Check if new user on mount
  React.useEffect(() => {
    if (isNewUser()) {
      setShowOnboarding(true);
    }
  }, []);

  return (
    <>
      <OnboardingModal
        isOpen={showOnboarding}
        onClose={() => setShowOnboarding(false)}
      />

      <div className="min-h-screen">
        {/* Header */}
        <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/80 border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center">
                  <Rocket className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold gradient-text">ResponseRally</span>
              </div>
              <nav className="flex items-center gap-4">
                <Link href="/compare">
                  <Button variant="ghost" size="sm">
                    Compare
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowOnboarding(true)}
                >
                  Tutorial
                </Button>
              </nav>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-6 py-12">
          {/* Hero Section */}
          <motion.section
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <motion.div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-50 border border-purple-200 mb-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              <Sparkles className="w-4 h-4 text-purple-600" />
              <span className="text-sm text-purple-700">AI Benchmarking Made Easy</span>
            </motion.div>

            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              <span className="text-gray-900">Compare AI Responses</span>
              <br />
              <span className="gradient-text">Side by Side</span>
            </h1>

            <p className="text-lg text-gray-500 max-w-2xl mx-auto mb-8">
              Send one prompt to multiple AI providers and instantly compare
              responses. Evaluate quality, speed, and cost to find the perfect
              model for your needs.
            </p>

            <Link href="/compare">
              <Button size="xl" className="gap-2 pulse-glow">
                Start Comparing
                <ChevronRight className="w-5 h-5" />
              </Button>
            </Link>
          </motion.section>

          {/* Stats Grid */}
          <motion.section
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            <StatsCard
              icon={<BarChart3 className="w-5 h-5" />}
              label="Total Comparisons"
              value={MOCK_DASHBOARD_STATS.totalComparisons.toString()}
              color="from-violet-500 to-purple-500"
            />
            <StatsCard
              icon={<Zap className="w-5 h-5" />}
              label="Providers Active"
              value={MOCK_DASHBOARD_STATS.providersActive.toString()}
              color="from-cyan-500 to-blue-500"
            />
            <StatsCard
              icon={<Clock className="w-5 h-5" />}
              label="Avg Response Time"
              value={`${MOCK_DASHBOARD_STATS.avgResponseTime}s`}
              color="from-emerald-500 to-teal-500"
            />
            <StatsCard
              icon={<TrendingUp className="w-5 h-5" />}
              label="Tokens Analyzed"
              value={`${(MOCK_DASHBOARD_STATS.tokensSaved / 1000).toFixed(1)}k`}
              color="from-amber-500 to-orange-500"
            />
          </motion.section>

          {/* Recent Comparisons */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Recent Comparisons</h2>
              <Link href="/compare">
                <Button variant="ghost" size="sm" className="gap-1">
                  View All
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>

            <div className="grid gap-4">
              {MOCK_RECENT_COMPARISONS.map((comparison, index) => (
                <RecentComparisonCard
                  key={comparison.id}
                  comparison={comparison}
                  index={index}
                />
              ))}
            </div>
          </motion.section>

          {/* Provider Showcase */}
          <motion.section
            className="mt-16"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
          >
            <h2 className="text-xl font-semibold text-gray-900 text-center mb-8">
              Supported Providers
            </h2>
            <div className="flex flex-wrap justify-center gap-4">
              {[
                { name: 'Gemini', color: '#4285f4', icon: <Globe className="w-5 h-5" /> },
                { name: 'LLaMA', color: '#0668e1', icon: <Rocket className="w-5 h-5" /> },
                { name: 'Mistral', color: '#ff7000', icon: <Zap className="w-5 h-5" /> },
                { name: 'Trinity', color: '#4d6bfe', icon: <Brain className="w-5 h-5" /> },
                { name: 'Step Flash', color: '#a855f7', icon: <Sparkles className="w-5 h-5" /> },
                { name: 'GPT-OSS', color: '#00b894', icon: <Star className="w-5 h-5" /> },
              ].map((provider) => (
                <motion.div
                  key={provider.name}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white border border-gray-200 shadow-sm"
                  whileHover={{ scale: 1.05, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
                >
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${provider.color}20` }}
                  >
                    <span style={{ color: provider.color }}>{provider.icon}</span>
                  </div>
                  <span className="font-medium text-gray-900">{provider.name}</span>
                </motion.div>
              ))}
            </div>
          </motion.section>
        </main>

        {/* Footer */}
        <footer className="border-t border-gray-200 mt-16">
          <div className="max-w-7xl mx-auto px-6 py-8">
            <div className="flex items-center justify-between text-sm text-gray-500">
              <p>© 2026 ResponseRally. All rights reserved.</p>
              <p>Built for AI Research & Benchmarking</p>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}

interface StatsCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
}

function StatsCard({ icon, label, value, color }: StatsCardProps) {
  return (
    <Card className="p-5 hover:scale-[1.02] transition-transform cursor-default">
      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} bg-opacity-20 flex items-center justify-center mb-3`}>
        <span className="text-white">{icon}</span>
      </div>
      <p className="text-2xl font-bold text-gray-900 mb-1">{value}</p>
      <p className="text-sm text-gray-500">{label}</p>
    </Card>
  );
}

interface RecentComparisonCardProps {
  comparison: {
    id: string;
    prompt: string;
    timestamp: Date;
    providersUsed: string[];
    bestProvider?: string;
  };
  index: number;
}

function RecentComparisonCard({ comparison, index }: RecentComparisonCardProps) {
  const bestProviderData = comparison.bestProvider
    ? getProviderById(comparison.bestProvider)
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
    >
      <Card className="p-4 hover:bg-gray-50 transition-colors cursor-pointer group">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <p className="text-gray-900 font-medium truncate group-hover:text-purple-600 transition-colors">
              {truncateText(comparison.prompt, 60)}
            </p>
            <div className="flex items-center gap-3 mt-2">
              <span className="text-xs text-gray-500">
                {formatRelativeTime(comparison.timestamp)}
              </span>
              <span className="text-xs text-gray-400">•</span>
              <div className="flex items-center gap-1">
                {comparison.providersUsed.slice(0, 3).map((providerId) => {
                  const provider = getProviderById(providerId);
                  return (
                    <div
                      key={providerId}
                      className="w-5 h-5 rounded-md"
                      style={{ backgroundColor: `${provider?.color || '#666'}30` }}
                      title={provider?.displayName}
                    />
                  );
                })}
                {comparison.providersUsed.length > 3 && (
                  <span className="text-xs text-gray-500">
                    +{comparison.providersUsed.length - 3}
                  </span>
                )}
              </div>
            </div>
          </div>
          {bestProviderData && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span className="text-xs font-medium text-amber-700">
                {bestProviderData.displayName}
              </span>
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  );
}
