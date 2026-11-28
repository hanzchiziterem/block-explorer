import React from 'react';
import { History, MapPin } from 'lucide-react';
import type { RecentExpedition } from '../types/geospatial';

interface RecentExpeditionsProps {
  expeditions: RecentExpedition[];
  activeLocationId: string | null;
  onSelectExpedition: (expedition: RecentExpedition) => void;
}

export const RecentExpeditions: React.FC<RecentExpeditionsProps> = ({
  expeditions,
  activeLocationId,
  onSelectExpedition,
}) => {
  if (expeditions.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Recent Expeditions"
      className="border-t border-[#E2E8F0] pt-5"
    >
      <div className="flex items-center gap-1.5 mb-2.5">
        <History className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" aria-hidden="true" />
        <h2 className="text-[10px] font-bold tracking-[0.1em] text-[#94A3B8] uppercase">
          RECENT EXPEDITIONS
        </h2>
      </div>

      <div className="space-y-1.5">
        {expeditions.map((exp) => {
          const isCurrent = activeLocationId === exp.id;
          return (
            <button
              key={exp.id}
              type="button"
              onClick={() => onSelectExpedition(exp)}
              title={exp.formattedAddress}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-md border text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F172A]/25 ${
                isCurrent
                  ? 'bg-white border-[#CBD5E1] text-[#0F172A]'
                  : 'bg-white/80 border-[#E2E8F0] text-[#475569] hover:bg-white hover:border-[#CBD5E1] hover:text-[#111827]'
              }`}
            >
              <MapPin
                className={`w-3.5 h-3.5 shrink-0 ${
                  isCurrent ? 'text-[#0F172A]' : 'text-[#94A3B8]'
                }`}
                aria-hidden="true"
              />
              <span className="text-[12px] font-medium truncate">
                {exp.formattedAddress}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
