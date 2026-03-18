'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Scale, Zap, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ComparisonMode } from '@/types';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from './ui/tooltip';

interface ModeToggleProps {
  mode: ComparisonMode;
  onChange: (mode: ComparisonMode) => void;
}

export function ModeToggle({ mode, onChange }: ModeToggleProps) {
  return (
    <TooltipProvider>
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold text-gray-900">Comparison Mode</h3>
          <Tooltip>
            <TooltipTrigger asChild>
              <button className="text-gray-400 hover:text-gray-700 transition-colors">
                <HelpCircle className="w-4 h-4" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right" className="max-w-xs">
              <p className="font-medium mb-1">Standard Mode</p>
              <p className="text-gray-400 text-xs mb-2">
                Compare responses based on latency, tokens, and cost only.
              </p>
              <p className="font-medium mb-1">Judge Mode</p>
              <p className="text-gray-400 text-xs">
                Uses an AI judge (Claude/GPT-4) to evaluate and score each response
                on accuracy, relevance, clarity, helpfulness, and completeness.
              </p>
            </TooltipContent>
          </Tooltip>
        </div>

        <div className="flex gap-3">
          <ModeButton
            isActive={mode === 'standard'}
            onClick={() => onChange('standard')}
            icon={<Zap className="w-4 h-4" />}
            title="Standard"
            description="Fast comparison"
          />
          <ModeButton
            isActive={mode === 'judge'}
            onClick={() => onChange('judge')}
            icon={<Scale className="w-4 h-4" />}
            title="Judge Mode"
            description="AI-powered evaluation"
            badge="Premium"
          />
        </div>
      </div>
    </TooltipProvider>
  );
}

interface ModeButtonProps {
  isActive: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  title: string;
  description: string;
  badge?: string;
}

function ModeButton({
  isActive,
  onClick,
  icon,
  title,
  description,
  badge,
}: ModeButtonProps) {
  return (
    <motion.button
      onClick={onClick}
      className={cn(
        'relative flex-1 p-4 rounded-xl text-left transition-all duration-300',
        'bg-white border shadow-sm',
        isActive
          ? 'border-purple-300 bg-purple-50'
          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
      )}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      {/* Active indicator line */}
      {isActive && (
        <motion.div
          layoutId="activeModeIndicator"
          className="absolute top-0 left-4 right-4 h-0.5 bg-gradient-to-r from-violet-500 to-purple-500 rounded-full"
          transition={{ type: 'spring', stiffness: 500, damping: 35 }}
        />
      )}

      {/* Badge */}
      {badge && (
        <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-50 to-orange-50 text-amber-600 text-[10px] font-semibold uppercase tracking-wider border border-amber-200">
          {badge}
        </span>
      )}

      <div className="flex items-start gap-3">
        <div
          className={cn(
            'p-2.5 rounded-lg transition-colors',
            isActive
              ? 'bg-purple-100 text-purple-600'
              : 'bg-gray-100 text-gray-400'
          )}
        >
          {icon}
        </div>
        <div>
          <h4 className="font-semibold text-gray-900 text-sm">{title}</h4>
          <p className="text-xs text-gray-500 mt-0.5">{description}</p>
        </div>
      </div>

      {/* Radio indicator */}
      <div
        className={cn(
          'absolute bottom-4 right-4 w-4 h-4 rounded-full border-2 transition-all flex items-center justify-center',
          isActive
            ? 'border-purple-500 bg-purple-500'
            : 'border-gray-500'
        )}
      >
        {isActive && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="w-1.5 h-1.5 rounded-full bg-white"
          />
        )}
      </div>
    </motion.button>
  );
}
