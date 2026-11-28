import React, { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { LatLng } from '../types/geospatial';
import { formatDecimalCoordinates } from '../utils/coordinates';

interface CoordinatesDisplayProps {
  coordinates: LatLng | null;
  isLoading?: boolean;
}

export const CoordinatesDisplay: React.FC<CoordinatesDisplayProps> = ({
  coordinates,
  isLoading = false,
}) => {
  const [copied, setCopied] = useState(false);

  const formatted = coordinates ? formatDecimalCoordinates(coordinates, 6) : null;

  useEffect(() => {
    setCopied(false);
  }, [formatted]);

  const handleCopy = async () => {
    if (!formatted) return;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(formatted);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = formatted;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <footer
      aria-label="Retrieved Coordinates"
      className="shrink-0 border-t border-[#E2E8F0] bg-[#F8FAFC] px-6 py-4 flex items-center justify-between gap-3"
    >
      <div className="min-w-0">
        <div className="text-[9.5px] font-bold tracking-[0.1em] text-[#94A3B8] uppercase">
          RETRIEVED COORDINATES
        </div>
        {isLoading && !formatted ? (
          <div className="mt-1 h-4 w-40 rounded bg-slate-200 animate-pulse" />
        ) : (
          <div className="mt-0.5 font-mono tabular-nums text-[12.5px] font-semibold text-[#111827] truncate">
            {formatted ?? 'Awaiting geocode…'}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={handleCopy}
        disabled={!formatted}
        aria-label={copied ? 'Coordinates copied to clipboard' : 'Copy coordinates to clipboard'}
        title={copied ? 'Copied' : 'Copy coordinates'}
        className={`w-8 h-8 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F172A]/25 ${
          copied
            ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
            : 'bg-white border-[#E2E8F0] text-[#64748B] hover:border-[#CBD5E1] hover:text-[#0F172A] hover:bg-slate-50'
        }`}
      >
        {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
      </button>
    </footer>
  );
};
