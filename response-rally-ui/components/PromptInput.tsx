'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface PromptInputProps {
  value: string;
  onChange: (value: string) => void;
  maxLength?: number;
  placeholder?: string;
  disabled?: boolean;
  onSubmit?: () => void;
  error?: string;
}

export function PromptInput({
  value,
  onChange,
  maxLength = 4000,
  placeholder = 'Enter your prompt here... (e.g., "Explain the differences between microservices and monolithic architecture")',
  disabled = false,
  onSubmit,
  error,
}: PromptInputProps) {
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const [isFocused, setIsFocused] = React.useState(false);

  // Auto-resize textarea
  React.useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 300)}px`;
    }
  }, [value]);

  // Handle keyboard shortcuts
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && onSubmit) {
      e.preventDefault();
      onSubmit();
    }
  };

  const characterCount = value.length;
  const isNearLimit = characterCount > maxLength * 0.9;
  const isOverLimit = characterCount > maxLength;

  return (
    <div className="w-full">
      <motion.div
        className={cn(
          'relative rounded-2xl transition-all duration-300',
          isFocused && 'ring-2 ring-purple-500/50',
          error && 'ring-2 ring-red-500/50'
        )}
        animate={{
          boxShadow: isFocused
            ? '0 0 40px rgba(139, 92, 246, 0.15)'
            : '0 0 0px rgba(139, 92, 246, 0)',
        }}
      >
        {/* Gradient border effect */}
        <div
          className={cn(
            'absolute -inset-[1px] rounded-2xl bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 opacity-0 transition-opacity duration-300',
            isFocused && 'opacity-100'
          )}
        />
        
        {/* Glass background */}
        <div className="relative bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            maxLength={maxLength}
            placeholder={placeholder}
            rows={4}
            className={cn(
              'w-full bg-transparent text-gray-900 placeholder:text-gray-400 resize-none',
              'p-5 text-base leading-relaxed',
              'focus:outline-none',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              'min-h-[120px]'
            )}
            aria-label="Prompt input"
            aria-describedby="character-count"
          />
          
          {/* Bottom bar with character count and hint */}
          <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100 bg-gray-50/50">
            <span className="text-xs text-gray-500">
              Press <kbd className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-500 font-mono text-[10px]">Ctrl</kbd> + <kbd className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-500 font-mono text-[10px]">Enter</kbd> to submit
            </span>
            
            <span
              id="character-count"
              className={cn(
                'text-xs font-medium transition-colors',
                isOverLimit && 'text-red-400',
                isNearLimit && !isOverLimit && 'text-amber-400',
                !isNearLimit && 'text-gray-500'
              )}
            >
              {characterCount.toLocaleString()} / {maxLength.toLocaleString()}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Error message */}
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-2 text-sm text-red-400 flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </motion.p>
      )}
    </div>
  );
}
