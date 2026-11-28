import React from 'react';
import type { LatLng } from '../types/geospatial';
import { formatHemisphereCoordinates } from '../utils/coordinates';

interface ActiveViewportCardProps {
  locationName: string;
  coordinates: LatLng | null;
  isLoading?: boolean;
}

export const ActiveViewportCard: React.FC<ActiveViewportCardProps> = ({
  locationName,
  coordinates,
  isLoading = false,
}) => {
  return (
    <div
      aria-label="Active Viewport"
      className="bg-white/95 backdrop-blur-sm border border-[#E2E8F0] rounded-lg shadow-[0_2px_10px_rgba(15,23,42,0.08)] px-4 py-3 min-w-[178px] max-w-[260px]"
    >
      <div className="text-[9.5px] font-bold tracking-[0.11em] text-[#94A3B8] uppercase leading-none">
        ACTIVE VIEWPORT
      </div>

      {isLoading && !coordinates ? (
        <div className="mt-1.5 space-y-1.5 animate-pulse">
          <div className="h-4 w-28 rounded bg-slate-200" />
          <div className="h-3 w-36 rounded bg-slate-200/80" />
        </div>
      ) : (
        <>
          <div className="mt-1 text-[15px] font-bold text-[#0F172A] leading-tight truncate">
            {locationName}
          </div>
          <div className="mt-1 font-mono tabular-nums text-[11px] font-medium text-[#64748B] truncate">
            {coordinates ? formatHemisphereCoordinates(coordinates, 4) : 'Resolving coordinates…'}
          </div>
        </>
      )}
    </div>
  );
};
