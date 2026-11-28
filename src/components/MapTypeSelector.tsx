import React from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import type { MapTypeOption } from '../types/geospatial';

interface MapTypeSelectorProps {
  activeMapType: MapTypeOption;
  onChangeMapType: (mapType: MapTypeOption) => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

const MAP_TYPES: Array<{ id: MapTypeOption; label: string }> = [
  { id: 'roadmap', label: 'ROAD' },
  { id: 'satellite', label: 'SATELLITE' },
  { id: 'terrain', label: 'TERRAIN' },
];

export const MapTypeSelector: React.FC<MapTypeSelectorProps> = ({
  activeMapType,
  onChangeMapType,
  isFullscreen,
  onToggleFullscreen,
}) => {
  return (
    <div className="flex items-center gap-2">
      <div
        role="group"
        aria-label="Map visualization type"
        className="bg-white/95 backdrop-blur-sm border border-[#E2E8F0] rounded-lg shadow-[0_2px_10px_rgba(15,23,42,0.08)] p-1 flex items-center gap-0.5"
      >
        {MAP_TYPES.map((option) => {
          const isActive = activeMapType === option.id;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onChangeMapType(option.id)}
              className={`px-3 py-1.5 rounded-md text-[10.5px] font-bold tracking-[0.06em] uppercase whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F172A]/30 ${
                isActive
                  ? 'bg-[#0B1221] text-white shadow-xs'
                  : 'text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100/80'
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onToggleFullscreen}
        aria-label={isFullscreen ? 'Exit fullscreen map' : 'Enter fullscreen map'}
        title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
        className="w-9 h-9 bg-white/95 backdrop-blur-sm border border-[#E2E8F0] rounded-lg shadow-[0_2px_10px_rgba(15,23,42,0.08)] flex items-center justify-center text-[#475569] hover:text-[#0F172A] hover:bg-white transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F172A]/30"
      >
        {isFullscreen ? (
          <Minimize2 className="w-4 h-4" />
        ) : (
          <Maximize2 className="w-4 h-4" />
        )}
      </button>
    </div>
  );
};
