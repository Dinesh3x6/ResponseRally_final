'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, ChevronDown, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AdvancedSettings as AdvancedSettingsType } from '@/types';
import { Slider } from './ui/slider';
import { Button } from './ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from './ui/tooltip';

interface AdvancedSettingsProps {
  settings: AdvancedSettingsType;
  onChange: (settings: AdvancedSettingsType) => void;
  defaultSettings?: AdvancedSettingsType;
}

const DEFAULT_SETTINGS: AdvancedSettingsType = {
  temperature: 0.7,
  maxTokens: 2048,
  topP: 1.0,
};

export function AdvancedSettings({
  settings,
  onChange,
  defaultSettings = DEFAULT_SETTINGS,
}: AdvancedSettingsProps) {
  const [isExpanded, setIsExpanded] = React.useState(false);

  const handleReset = () => {
    onChange(defaultSettings);
  };

  const hasChanges =
    settings.temperature !== defaultSettings.temperature ||
    settings.maxTokens !== defaultSettings.maxTokens ||
    settings.topP !== defaultSettings.topP;

  return (
    <TooltipProvider>
      <div className="rounded-xl bg-white border border-gray-200 shadow-sm overflow-hidden">
        {/* Toggle header */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className={cn(
            'w-full flex items-center justify-between p-4 transition-colors',
            'hover:bg-gray-50',
            isExpanded && 'border-b border-gray-100'
          )}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gray-100">
              <Settings className="w-4 h-4 text-gray-500" />
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-gray-900 text-sm">Advanced Settings</h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Configure temperature, tokens, and more
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {hasChanges && (
              <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-600 text-xs">
                Modified
              </span>
            )}
            <motion.div
              animate={{ rotate: isExpanded ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronDown className="w-5 h-5 text-gray-400" />
            </motion.div>
          </div>
        </button>

        {/* Expandable content */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
            >
              <div className="p-4 space-y-6">
                {/* Temperature */}
                <SettingRow
                  label="Temperature"
                  value={settings.temperature.toFixed(2)}
                  tooltip="Controls randomness. Lower values make output more focused and deterministic, higher values make it more creative."
                >
                  <Slider
                    value={[settings.temperature]}
                    onValueChange={([value]) =>
                      onChange({ ...settings, temperature: value })
                    }
                    min={0}
                    max={2}
                    step={0.1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>Focused</span>
                    <span>Creative</span>
                  </div>
                </SettingRow>

                {/* Max Tokens */}
                <SettingRow
                  label="Max Tokens"
                  value={settings.maxTokens.toLocaleString()}
                  tooltip="Maximum number of tokens to generate in the response. Higher values allow longer responses but cost more."
                >
                  <Slider
                    value={[settings.maxTokens]}
                    onValueChange={([value]) =>
                      onChange({ ...settings, maxTokens: value })
                    }
                    min={256}
                    max={4096}
                    step={256}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>256</span>
                    <span>4,096</span>
                  </div>
                </SettingRow>

                {/* Top P */}
                <SettingRow
                  label="Top P"
                  value={settings.topP.toFixed(2)}
                  tooltip="Nucleus sampling parameter. Lower values make output more focused by considering fewer token options."
                >
                  <Slider
                    value={[settings.topP]}
                    onValueChange={([value]) =>
                      onChange({ ...settings, topP: value })
                    }
                    min={0.1}
                    max={1}
                    step={0.05}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>0.1</span>
                    <span>1.0</span>
                  </div>
                </SettingRow>

                {/* Reset button */}
                {hasChanges && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="pt-2"
                  >
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleReset}
                      className="w-full"
                    >
                      <RotateCcw className="w-3.5 h-3.5 mr-2" />
                      Reset to Defaults
                    </Button>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </TooltipProvider>
  );
}

interface SettingRowProps {
  label: string;
  value: string;
  tooltip: string;
  children: React.ReactNode;
}

function SettingRow({ label, value, tooltip, children }: SettingRowProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="text-sm font-medium text-gray-900 cursor-help border-b border-dashed border-gray-300">
              {label}
            </span>
          </TooltipTrigger>
          <TooltipContent side="top" className="max-w-xs">
            <p className="text-xs">{tooltip}</p>
          </TooltipContent>
        </Tooltip>
        <span className="text-sm font-mono text-purple-600 bg-purple-50 px-2 py-0.5 rounded">
          {value}
        </span>
      </div>
      {children}
    </div>
  );
}
