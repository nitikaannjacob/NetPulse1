import React from 'react';
import { useNetwork } from '../context/NetworkContext';

export const AlertBanner: React.FC = () => {
  const { activeAlert, dismissAlert } = useNetwork();

  if (!activeAlert) return null;

  const bgStyles = 
    activeAlert.type === 'error'
      ? 'bg-[#ffdad6] text-[#ba1a1a] border-[#ba1a1a]'
      : activeAlert.type === 'warning'
      ? 'bg-[#ffdbcf] text-[#76574d] border-[#76574d]'
      : activeAlert.type === 'info'
      ? 'bg-[#a8d8ea] text-[#2f5f6f] border-[#2f5f6f]'
      : 'bg-[#b8efc8] text-[#1c5033] border-[#1c5033]';

  return (
    <div className="w-full mb-3">
      <div className={`pixel-border-2 p-2.5 flex items-center justify-between gap-2 ${bgStyles}`}>
        <div className="flex items-center gap-2 overflow-hidden">
          <span className="material-symbols-outlined text-sm flex-shrink-0">
            {activeAlert.type === 'error' ? 'report' : activeAlert.type === 'warning' ? 'warning' : 'info'}
          </span>
          <p className="font-pixel text-[8px] leading-tight truncate">
            {activeAlert.message}
          </p>
        </div>
        <button
          onClick={dismissAlert}
          className="font-pixel text-[8px] px-1.5 py-0.5 bg-white/40 dark:bg-black/20 pixel-active border border-current flex-shrink-0"
          aria-label="Dismiss alert"
        >
          [X]
        </button>
      </div>
    </div>
  );
};
