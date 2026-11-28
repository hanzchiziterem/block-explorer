import React from 'react';
import { Loader2 } from 'lucide-react';
import type { PresetDestination } from '../types/geospatial';

interface PresetDestinationsProps {
  presets: PresetDestination[];
  activePresetId: string | null;
  loadingPresetId: string | null;
  disabled?: boolean;
  onSelectPreset: (preset: PresetDestination) => void;
}

export const PresetDestinations: React.FC<PresetDestinationsProps> = ({
  presets,
  activePresetId,
  loadingPresetId,
  disabled = false,
  onSelectPreset,
}) => {
  return (
    <section aria-label="Preset Destinations">
      <h2 className="text-[10px] font-bold tracking-[0.09em] text-[#475569] uppercase mb-2">
        PRESET DESTINATIONS
      </h2>

      <div className="space-y-1.5" role="list">
        {presets.map((preset) => {
          const isActive = activePresetId === preset.id;
          const isLoading = loadingPresetId === preset.id;

          return (
            <button
              key={preset.id}
              type="button"
              role="listitem"
              aria-current={isActive ? 'location' : undefined}
              disabled={disabled && !isLoading}
              onClick={() => onSelectPreset(preset)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-md border text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F172A]/30 ${
                isActive
                  ? 'bg-[#0B1221] border-[#0B1221] text-white shadow-[0_1px_2px_rgba(15,23,42,0.14)]'
                  : 'bg-white border-[#E2E8F0] text-[#1E293B] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]'
              } ${disabled && !isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              <span
                className={`text-[13px] leading-tight truncate ${
                  isActive ? 'font-semibold text-white' : 'font-medium text-[#111827]'
                }`}
              >
                {preset.name}
              </span>

              <span className="flex items-center gap-1.5 shrink-0 ml-2">
                {isLoading ? (
                  <Loader2
                    className={`w-3.5 h-3.5 animate-spin ${
                      isActive ? 'text-slate-300' : 'text-slate-400'
                    }`}
                  />
                ) : (
                  <span
                    className={`text-[11px] font-semibold tracking-wider uppercase ${
                      isActive ? 'text-slate-300' : 'text-[#94A3B8]'
                    }`}
                  >
                    {preset.countryCode}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
