import React, { useState } from 'react';
import { AlertCircle, Loader2, Search, X } from 'lucide-react';
import type { GeospatialErrorState } from '../types/geospatial';

interface LocationSearchProps {
  isLoading: boolean;
  error: GeospatialErrorState | null;
  onSearch: (query: string) => void;
  onDismissError: () => void;
}

export const LocationSearch: React.FC<LocationSearchProps> = ({
  isLoading,
  error,
  onSearch,
  onDismissError,
}) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      onSearch('');
      return;
    }
    onSearch(trimmed);
  };

  const hasText = query.trim().length > 0;

  return (
    <section aria-label="Location Search">
      <label
        htmlFor="block-explorer-search"
        className="block text-[10px] font-bold tracking-[0.09em] text-[#475569] uppercase mb-2"
      >
        SEARCH LOCATION
      </label>

      <form onSubmit={handleSubmit} className="flex items-center gap-2" noValidate>
        <div className="relative flex-1 min-w-0">
          <input
            id="block-explorer-search"
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (error) onDismissError();
            }}
            placeholder="Enter city or neighborhood..."
            autoComplete="off"
            spellCheck={false}
            disabled={isLoading}
            className="w-full h-[38px] bg-white border border-[#E2E8F0] rounded-md pl-3 pr-9 text-[13px] text-[#111827] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0F172A] focus:ring-2 focus:ring-[#0F172A]/10 disabled:opacity-60 transition-colors"
          />
          <div className="absolute inset-y-0 right-2.5 flex items-center gap-1">
            {hasText && !isLoading && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  if (error) onDismissError();
                }}
                aria-label="Clear search query"
                className="p-0.5 text-[#94A3B8] hover:text-[#475569] rounded transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            {isLoading ? (
              <Loader2 className="w-4 h-4 text-[#64748B] animate-spin pointer-events-none" />
            ) : (
              <Search className="w-4 h-4 text-[#94A3B8] pointer-events-none" />
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className={`h-[38px] px-4 rounded-md text-[12.5px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F172A]/30 ${
            hasText
              ? 'bg-[#0F172A] text-white hover:bg-[#1E293B]'
              : 'bg-[#E5E9F0] text-[#64748B] hover:bg-[#DCE2EC] hover:text-[#334155]'
          }`}
        >
          {isLoading ? 'Searching…' : 'Search'}
        </button>
      </form>

      {error && (
        <div
          role="alert"
          className="mt-2.5 flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50/90 px-3 py-2 text-[12px] leading-snug text-rose-800"
        >
          <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
          <p className="flex-1">{error.message}</p>
          <button
            type="button"
            onClick={onDismissError}
            aria-label="Dismiss error"
            className="text-rose-500 hover:text-rose-800 p-0.5 rounded shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </section>
  );
};
