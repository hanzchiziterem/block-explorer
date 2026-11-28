import React from 'react';

interface EditorialFocusProps {
  headline: string;
  description: string;
  isLoading?: boolean;
}

export const EditorialFocus: React.FC<EditorialFocusProps> = ({
  headline,
  description,
  isLoading = false,
}) => {
  return (
    <section
      aria-label="Editorial Focus"
      className="border-t border-[#E2E8F0] pt-5"
    >
      <h2 className="text-[10px] font-bold tracking-[0.11em] text-[#94A3B8] uppercase mb-1.5">
        EDITORIAL FOCUS
      </h2>

      {isLoading ? (
        <div className="space-y-2 animate-pulse" aria-busy="true">
          <div className="h-5 w-3/4 rounded bg-slate-200" />
          <div className="h-3.5 w-full rounded bg-slate-200/80" />
          <div className="h-3.5 w-5/6 rounded bg-slate-200/80" />
        </div>
      ) : (
        <>
          <h3 className="text-[15.5px] font-bold text-[#0F172A] leading-snug tracking-[-0.01em] text-balance">
            {headline}
          </h3>
          <p className="mt-2 text-[12.5px] leading-[1.6] text-[#475569]">
            {description}
          </p>
        </>
      )}
    </section>
  );
};
