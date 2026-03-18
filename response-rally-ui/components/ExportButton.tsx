'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Download, FileJson, FileSpreadsheet, ChevronDown } from 'lucide-react';
import { cn, downloadAsJson, downloadAsCsv } from '@/lib/utils';
import { MockResponse } from '@/types';
import { Button } from './ui/button';

interface ExportButtonProps {
  responses: MockResponse[];
  prompt: string;
}

export function ExportButton({ responses, prompt }: ExportButtonProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleExportJson = () => {
    const exportData = {
      prompt,
      timestamp: new Date().toISOString(),
      responses: responses.map((r) => ({
        provider: r.provider,
        text: r.text,
        status: r.status,
        error: r.error,
        metadata: r.metadata,
        qualityScores: r.qualityScores,
        isBest: r.isBest,
      })),
    };
    downloadAsJson(exportData, 'response-rally-comparison');
    setIsOpen(false);
  };

  const handleExportCsv = () => {
    const csvData = responses.map((r) => ({
      provider: r.provider,
      status: r.status,
      latency_ms: r.metadata.latency,
      token_count: r.metadata.tokenCount,
      estimated_cost: r.metadata.estimatedCost,
      quality_score: r.qualityScores?.overall || '',
      is_best: r.isBest ? 'Yes' : 'No',
      response_text: r.text.substring(0, 500), // Truncate for CSV
      error: r.error || '',
    }));
    downloadAsCsv(csvData, 'response-rally-comparison');
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <Button
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        className="gap-2"
      >
        <Download className="w-4 h-4" />
        Export
        <ChevronDown
          className={cn(
            'w-4 h-4 transition-transform',
            isOpen && 'rotate-180'
          )}
        />
      </Button>

      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 5, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 5, scale: 0.95 }}
          transition={{ duration: 0.15 }}
          className="absolute right-0 top-full mt-2 w-48 rounded-xl bg-white border border-gray-200 shadow-lg overflow-hidden z-50"
        >
          <div className="p-1">
            <button
              onClick={handleExportJson}
              className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <FileJson className="w-4 h-4 text-blue-500" />
              Export as JSON
            </button>
            <button
              onClick={handleExportCsv}
              className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <FileSpreadsheet className="w-4 h-4 text-green-500" />
              Export as CSV
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
