import React from 'react';
import { PanelLeftOpen, Search } from 'lucide-react';

interface ApplicationLayoutProps {
  topBanner?: React.ReactNode;
  sidebar: React.ReactNode;
  mapCanvas: React.ReactNode;
  mobileLocationLabel: string;
  isMobileDrawerOpen: boolean;
  onOpenMobileDrawer: () => void;
  onCloseMobileDrawer: () => void;
}

/**
 * Responsive split-screen geospatial workspace:
 * - Desktop (lg+): ~33% editorial sidebar / ~67% full-height interactive map
 * - Tablet (md): fixed 320px sidebar / remaining full-height interactive map
 * - Mobile (<md): full-width map primary canvas + compact top bar + accessible slide-over editorial drawer
 */
export const ApplicationLayout: React.FC<ApplicationLayoutProps> = ({
  topBanner,
  sidebar,
  mapCanvas,
  mobileLocationLabel,
  isMobileDrawerOpen,
  onOpenMobileDrawer,
  onCloseMobileDrawer,
}) => {
  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#F8FAFC]">
      {topBanner}

      <div className="flex-1 min-h-0 flex relative overflow-hidden">
        {/* Desktop & Tablet Editorial Sidebar */}
        <div className="hidden md:block md:w-[328px] lg:w-[33%] lg:min-w-[360px] lg:max-w-[445px] h-full shrink-0 z-20">
          {sidebar}
        </div>

        {/* Mobile Compact Header Trigger (<= 52px tall, well under 15% mobile sticky cap) */}
        <div className="md:hidden absolute top-0 inset-x-0 z-20 h-[52px] bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] px-3.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onOpenMobileDrawer}
            aria-label="Open Block Explorer sidebar"
            className="flex items-center gap-2 min-w-0 text-left"
          >
            <span className="w-8 h-8 rounded-md bg-[#0B1221] text-white flex items-center justify-center shrink-0">
              <PanelLeftOpen className="w-4 h-4" />
            </span>
            <span className="min-w-0">
              <span className="block text-[13px] font-extrabold tracking-tight text-[#0F172A] leading-none truncate">
                BLOCK EXPLORER
              </span>
              <span className="block text-[10.5px] font-medium text-[#64748B] truncate mt-0.5">
                {mobileLocationLabel}
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenMobileDrawer}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#F1F5F9] border border-[#E2E8F0] text-[11.5px] font-semibold text-[#334155] whitespace-nowrap shrink-0"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Explore</span>
          </button>
        </div>

        {/* Mobile Slide-Over / Bottom Drawer */}
        {isMobileDrawerOpen && (
          <div className="md:hidden fixed inset-0 z-40 flex">
            <button
              type="button"
              aria-label="Close sidebar overlay"
              onClick={onCloseMobileDrawer}
              className="fixed inset-0 bg-slate-950/35 backdrop-blur-[1px]"
            />
            <div className="relative z-10 w-[88vw] max-w-[380px] h-full shadow-2xl">
              {sidebar}
            </div>
          </div>
        )}

        {/* Primary Interactive Map Canvas (~67% desktop width, full viewport height) */}
        <main className="flex-1 min-w-0 h-full relative">{mapCanvas}</main>
      </div>
    </div>
  );
};
