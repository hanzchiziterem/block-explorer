import React from 'react';

interface DesignHighlightsProps {
  highlights: string[];
  isLoading?: boolean;
}

export const DesignHighlights: React.FC<DesignHighlightsProps> = ({
  highlights,
  isLoading = false,
}) => {
  return (
    <section aria-label="Design Highlights">
      <h2 className="text-[10px] font-bold tracking-[0.1em] text-[#94A3B8] uppercase mb-2.5">
        DESIGN HIGHLIGHTS
      </h2>

      {isLoading ? (
        <div className="space-y-2 animate-pulse" aria-busy="true">
          <div className="h-3.5 w-3/4 rounded bg-slate-200/80" />
          <div className="h-3.5 w-2/3 rounded bg-slate-200/80" />
          <div className="h-3.5 w-4/5 rounded bg-slate-200/80" />
        </div>
      ) : (
        <ul className="space-y-1.5">
          {highlights.map((item, idx) => (
            <li
              key={`${item}-${idx}`}
              className="flex items-start gap-2.5 text-[12.5px] leading-[1.5] text-[#334155]"
            >
              <span
                className="w-1.5 h-1.5 rounded-full bg-[#0F172A] mt-[6px] shrink-0"
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
