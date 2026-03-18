import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { ValidationResult, Provider, AdvancedSettings } from '@/types';

// Merge Tailwind classes
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Validate prompt input
export function validatePromptInput(
  prompt: string,
  providers: Provider[],
  minLength: number = 10
): ValidationResult {
  if (!prompt.trim()) {
    return { isValid: false, error: 'Please enter a prompt' };
  }
  
  if (prompt.trim().length < minLength) {
    return { isValid: false, error: `Prompt must be at least ${minLength} characters` };
  }
  
  const enabledProviders = providers.filter(p => p.enabled);
  if (enabledProviders.length === 0) {
    return { isValid: false, error: 'Please select at least one provider' };
  }
  
  return { isValid: true };
}

// Format milliseconds to readable time
export function formatLatency(ms: number): string {
  if (ms < 1000) {
    return `${ms}ms`;
  }
  return `${(ms / 1000).toFixed(2)}s`;
}

// Format cost in USD
export function formatCost(cost: number): string {
  if (cost < 0.01) {
    return `$${cost.toFixed(5)}`;
  }
  return `$${cost.toFixed(4)}`;
}

// Format token count
export function formatTokens(count: number): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}k`;
  }
  return count.toString();
}

// Format relative time
export function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

// Truncate text with ellipsis
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + '...';
}

// Generate unique ID
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Debounce function
export function debounce<T extends (...args: unknown[]) => void>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout | null = null;
  
  return (...args: Parameters<T>) => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
      func(...args);
    }, wait);
  };
}

// Get default advanced settings
export function getDefaultSettings(): AdvancedSettings {
  return {
    temperature: 0.7,
    maxTokens: 2048,
    topP: 1.0,
  };
}

// Copy text to clipboard
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Failed to copy text:', err);
    return false;
  }
}

// Download data as JSON file
export function downloadAsJson(data: unknown, filename: string): void {
  const dataStr = JSON.stringify(data, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}-${Date.now()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Download data as CSV file
export function downloadAsCsv(data: Record<string, unknown>[], filename: string): void {
  if (data.length === 0) return;
  
  const headers = Object.keys(data[0]);
  const csvRows = [
    headers.join(','),
    ...data.map(row => 
      headers.map(header => {
        const value = row[header];
        const stringValue = typeof value === 'object' ? JSON.stringify(value) : String(value);
        // Escape quotes and wrap in quotes if contains comma
        return stringValue.includes(',') || stringValue.includes('"')
          ? `"${stringValue.replace(/"/g, '""')}"`
          : stringValue;
      }).join(',')
    )
  ];
  
  const csvString = csvRows.join('\n');
  const dataBlob = new Blob([csvString], { type: 'text/csv' });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}-${Date.now()}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Calculate estimated cost for prompt
export function estimatePromptCost(
  promptLength: number,
  providers: Provider[]
): number {
  const estimatedTokens = Math.ceil(promptLength / 4); // Rough estimate: 4 chars per token
  const enabledProviders = providers.filter(p => p.enabled);
  
  return enabledProviders.reduce((total, provider) => {
    return total + (estimatedTokens / 1000) * provider.costPer1K;
  }, 0);
}

// Check if user is new (localStorage)
export function isNewUser(): boolean {
  if (typeof window === 'undefined') return true;
  return !localStorage.getItem('responseRally_hasVisited');
}

// Mark user as visited
export function markUserAsVisited(): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('responseRally_hasVisited', 'true');
}

// Reset onboarding (for testing)
export function resetOnboarding(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('responseRally_hasVisited');
}

// Get color with opacity
export function colorWithOpacity(hexColor: string, opacity: number): string {
  const hex = hexColor.replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

// Keyboard event helpers
export function isEnterKey(event: React.KeyboardEvent): boolean {
  return event.key === 'Enter' && !event.shiftKey;
}

export function isEscapeKey(event: React.KeyboardEvent): boolean {
  return event.key === 'Escape';
}

export function isCtrlEnter(event: React.KeyboardEvent): boolean {
  return event.key === 'Enter' && (event.ctrlKey || event.metaKey);
}
