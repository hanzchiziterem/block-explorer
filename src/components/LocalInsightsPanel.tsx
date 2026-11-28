import React from 'react';
import { ChevronDown, ChevronUp, Compass, Layers, MapPin, Sparkles } from 'lucide-react';
import type { ActiveLocation } from '../types/geospatial';
import { calculateViewportSpanKm, formatDecimalCoordinates } from '../utils/coordinates';

interface LocalInsightsPanelProps {
  location: ActiveLocation | null;
  isOpen: boolean;
  onToggle: () => void;
}

export const LocalInsightsPanel: React.FC<LocalInsightsPanelProps> = ({
  location,
  isOpen,
  onToggle,
}) => {
  const viewportSpan = calculateViewportSpanKm(location?.viewport);

  return (
    <div className="flex flex-col items-start max-w-[calc(100vw-2rem)] sm:max-w-[380px]">
      {isOpen && location && (
        <div
          role="region"
          aria-label={`Local insights for ${location.name}`}
          className="mb-2.5 w-[310px] sm:w-[360px] max-h-[52vh] overflow-y-auto sidebar-scroll bg-white/95 backdrop-blur-md border border-[#E2E8F0] rounded-xl shadow-[0_12px_32px_rgba(15,23,42,0.16)] p-4 text-[#111827]"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
            <div className="min-w-0">
              <div className="text-[9.5px] font-bold tracking-[0.1em] text-[#94A3B8] uppercase">
                LOCAL GEOSPATIAL INSIGHTS
              </div>
              <h3 className="mt-0.5 text-[14.5px] font-bold text-[#0F172A] truncate">
                {location.name}
                {location.country && location.country !== location.name
                  ? `, ${location.country}`
                  : ''}
              </h3>
            </div>
            <span className="font-mono text-[10.5px] font-semibold text-[#64748B] shrink-0 pt-0.5">
              {location.countryCode}
            </span>
          </div>

          {/* Curated Morphology or Geocoded Context */}
          {location.localInsight ? (
            <div className="mt-3 space-y-2.5">
              <div>
                <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.08em] text-[#64748B] uppercase">
                  <Layers className="w-3 h-3 text-[#475569]" aria-hidden="true" />
                  <span>URBAN MORPHOLOGY</span>
                </div>
                <p className="mt-1 text-[12px] leading-[1.55] text-[#1E293B]">
                  {location.localInsight.morphology}
                </p>
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.08em] text-[#64748B] uppercase">
                  <Compass className="w-3 h-3 text-[#475569]" aria-hidden="true" />
                  <span>PRIMARY CORRIDORS & ERA</span>
                </div>
                <p className="mt-1 text-[12px] leading-[1.5] text-[#334155]">
                  {location.localInsight.primaryAxis}
                </p>
                <p className="mt-0.5 text-[11.5px] text-[#64748B]">
                  {location.localInsight.urbanEra}
                </p>
              </div>

              <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-2.5">
                <div className="text-[9.5px] font-bold tracking-[0.08em] text-[#64748B] uppercase">
                  FIELD OBSERVATION
                </div>
                <p className="mt-1 text-[12px] leading-[1.55] text-[#334155]">
                  {location.localInsight.keyObservation}
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-2.5">
              <div className="text-[9.5px] font-bold tracking-[0.08em] text-[#64748B] uppercase">
                GEOCODED SUMMARY
              </div>
              <p className="mt-1 text-[12px] leading-[1.55] text-[#334155]">
                {location.urbanPlanningInsight}
              </p>
            </div>
          )}

          {/* Authoritative Geocoding V4 Telemetry */}
          <div className="mt-3 pt-3 border-t border-[#E2E8F0] space-y-1.5 text-[11.5px]">
            <div className="flex items-start gap-1.5 text-[#475569]">
              <MapPin className="w-3.5 h-3.5 text-[#94A3B8] shrink-0 mt-0.5" aria-hidden="true" />
              <span className="leading-snug">{location.formattedAddress}</span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1.5 font-mono tabular-nums text-[11px]">
              <div>
                <div className="font-sans text-[9.5px] font-bold tracking-[0.08em] text-[#94A3B8] uppercase">
                  COORDINATES
                </div>
                <div className="text-[#1E293B] truncate">
                  {formatDecimalCoordinates(location.coordinates, 4)}
                </div>
              </div>

              <div>
                <div className="font-sans text-[9.5px] font-bold tracking-[0.08em] text-[#94A3B8] uppercase">
                  PRECISION
                </div>
                <div className="text-[#1E293B] truncate">
                  {location.granularity || 'STANDARD'}
                </div>
              </div>

              {viewportSpan && (
                <div>
                  <div className="font-sans text-[9.5px] font-bold tracking-[0.08em] text-[#94A3B8] uppercase">
                    VIEWPORT SPAN
                  </div>
                  <div className="text-[#1E293B] truncate">
                    {viewportSpan.eastWestKm} × {viewportSpan.northSouthKm} km
                  </div>
                </div>
              )}

              {location.plusCode?.globalCode && (
                <div>
                  <div className="font-sans text-[9.5px] font-bold tracking-[0.08em] text-[#94A3B8] uppercase">
                    PLUS CODE
                  </div>
                  <div className="text-[#1E293B] truncate">
                    {location.plusCode.globalCode}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Floating Dark Toggle Button matching screenshot */}
      <button
        type="button"
        onClick={onToggle}
        disabled={!location}
        aria-expanded={isOpen}
        className="bg-[#0B1221] hover:bg-[#1E293B] text-white rounded-lg shadow-[0_6px_20px_rgba(15,23,42,0.28)] border border-slate-800/80 px-4 py-2.5 flex items-center gap-2.5 text-[11px] font-bold tracking-[0.08em] uppercase whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/40"
      >
        <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
        <span>{isOpen ? 'HIDE LOCAL INSIGHTS' : 'SHOW LOCAL INSIGHTS'}</span>
        {isOpen ? (
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
        ) : (
          <ChevronUp className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
        )}
      </button>
    </div>
  );
};
