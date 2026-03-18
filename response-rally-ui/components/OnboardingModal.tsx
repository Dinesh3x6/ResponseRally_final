'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Rocket, Zap, BarChart3, Shield, ChevronRight, ChevronLeft, X } from 'lucide-react';
import { cn, markUserAsVisited } from '@/lib/utils';
import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
} from './ui/dialog';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const slides = [
  {
    id: 1,
    icon: <Rocket className="w-10 h-10" />,
    title: 'Welcome to ResponseRally',
    description:
      'Your AI Research & Benchmarking Suite. Compare responses from multiple AI providers side-by-side to find the best model for your needs.',
    color: 'from-violet-500 to-purple-500',
  },
  {
    id: 2,
    icon: <Zap className="w-10 h-10" />,
    title: 'One Prompt, Many Responses',
    description:
      'Enter your prompt once and instantly send it to GPT-4, Claude, Gemini, Mistral, LLaMA, and more. Save time by comparing all at once.',
    color: 'from-cyan-500 to-blue-500',
  },
  {
    id: 3,
    icon: <BarChart3 className="w-10 h-10" />,
    title: 'Comprehensive Metrics',
    description:
      'Track response latency, token usage, and estimated costs. Use Judge Mode for AI-powered quality evaluation and scoring.',
    color: 'from-emerald-500 to-teal-500',
  },
  {
    id: 4,
    icon: <Shield className="w-10 h-10" />,
    title: 'Ready to Start?',
    description:
      'Your API credentials are securely stored. Select your providers, enter a prompt, and discover which AI works best for you.',
    color: 'from-amber-500 to-orange-500',
  },
];

export function OnboardingModal({ isOpen, onClose }: OnboardingModalProps) {
  const [currentSlide, setCurrentSlide] = React.useState(0);
  const [direction, setDirection] = React.useState(0);

  const goToNext = () => {
    if (currentSlide < slides.length - 1) {
      setDirection(1);
      setCurrentSlide((prev) => prev + 1);
    } else {
      handleComplete();
    }
  };

  const goToPrev = () => {
    if (currentSlide > 0) {
      setDirection(-1);
      setCurrentSlide((prev) => prev - 1);
    }
  };

  const handleComplete = () => {
    markUserAsVisited();
    onClose();
  };

  const handleSkip = () => {
    markUserAsVisited();
    onClose();
  };

  const slide = slides[currentSlide];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleSkip()}>
      <DialogContent className="sm:max-w-lg p-0 overflow-hidden bg-white border-gray-200">
        {/* Skip button */}
        <button
          onClick={handleSkip}
          className="absolute top-4 right-4 z-10 p-2 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Content */}
        <div className="p-8">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={slide.id}
              custom={direction}
              initial={{ opacity: 0, x: direction > 0 ? 50 : -50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction > 0 ? -50 : 50 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="text-center"
            >
              {/* Icon */}
              <motion.div
                className={cn(
                  'w-20 h-20 mx-auto rounded-2xl flex items-center justify-center mb-6',
                  'bg-gradient-to-br',
                  slide.color
                )}
                initial={{ scale: 0.8, rotate: -10 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
              >
                {slide.icon}
              </motion.div>

              {/* Title */}
              <motion.h2
                className="text-2xl font-bold text-gray-900 mb-3"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
              >
                {slide.title}
              </motion.h2>

              {/* Description */}
              <motion.p
                className="text-gray-500 leading-relaxed max-w-sm mx-auto"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                {slide.description}
              </motion.p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="px-8 pb-8">
          {/* Progress dots */}
          <div className="flex justify-center gap-2 mb-6">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  setDirection(index > currentSlide ? 1 : -1);
                  setCurrentSlide(index);
                }}
                className={cn(
                  'w-2 h-2 rounded-full transition-all duration-300',
                  index === currentSlide
                    ? 'w-6 bg-gradient-to-r from-violet-500 to-purple-500'
                    : 'bg-gray-200 hover:bg-gray-300'
                )}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>

          {/* Navigation buttons */}
          <div className="flex gap-3">
            {currentSlide > 0 && (
              <Button
                variant="outline"
                onClick={goToPrev}
                className="flex-1"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Back
              </Button>
            )}
            <Button
              onClick={goToNext}
              className={cn('flex-1', currentSlide === 0 && 'w-full')}
            >
              {currentSlide === slides.length - 1 ? (
                <>
                  Get Started
                  <Rocket className="w-4 h-4 ml-2" />
                </>
              ) : (
                <>
                  Next
                  <ChevronRight className="w-4 h-4 ml-1" />
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
