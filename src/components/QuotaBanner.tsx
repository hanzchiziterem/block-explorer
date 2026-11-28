import React from 'react';
import { X } from 'lucide-react';

interface QuotaBannerProps {
  visible: boolean;
  onDismiss: () => void;
}

export const QuotaBanner: React.FC<QuotaBannerProps> = ({ visible, onDismiss }) => {
  if (!visible) return null;

  return (
    <div
      role="status"
      className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm flex items-center justify-center gap-3 shrink-0"
    >
      <span>
        Google Maps Platform quota reached. If you are the app owner, visit{' '}
        <a
          href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
          target="_blank"
          rel="noopener noreferrer"
          className="underline font-semibold text-amber-950 hover:text-amber-800"
        >
          maps developer site
        </a>{' '}
        for instructions to update your account.
      </span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss quota notice"
        className="text-amber-700 hover:text-amber-950 p-0.5 rounded shrink-0 cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
