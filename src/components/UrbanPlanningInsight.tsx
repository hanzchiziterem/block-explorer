import React from 'react';
import { Sparkles } from 'lucide-react';

interface UrbanPlanningInsightProps {
  insight: string;
  isLoading?: boolean;
}

export const UrbanPlanningInsight: React.FC<UrbanPlanningInsightProps> = ({
  insight,
  isLoading = false,
}) => {
  return (
    <section
      aria-label="Urban Planning Insight"
      className="bg-white border border-[#E2E8F0] rounded-lg p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
    >
      <div className="flex items-center gap-1.5">
        <Sparkles className="w-3.5 h-3.5 text-[#475569] shrink-0" aria-hidden="true" />
        <h2 className="text-[10px] font-bold tracking-[0.09em] text-[#475569] uppercase">
          URBAN PLANNING INSIGHT
        </h2>
      </div>

      {isLoading ? (
        <div className="mt-2.5 space-y-2 animate-pulse" aria-busy="true">
          <div className="h-3 w-full rounded bg-slate-200/80" />
          <div className="h-3 w-11/12 rounded bg-slate-200/80" />
          <div className="h-3 w-2/3 rounded bg-slate-200/80" />
        </div>
      ) : (
        <p className="mt-2 text-[12px] leading-[1.65] text-[#475569]">{insight}</p>
      )}
    </section>
  );
};
