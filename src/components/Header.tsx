import React from 'react';
import { useNetwork } from '../context/NetworkContext';

export const Header: React.FC = () => {
  const { 
    isDarkMode, 
    toggleDarkMode, 
    metrics, 
    setIsTestModalOpen, 
    playBipSound,
    currentTab,
    setCurrentTab
  } = useNetwork();

  const handleNav = (tab: 'home' | 'stats' | 'profile') => {
    playBipSound('click');
    setCurrentTab(tab);
  };

  return (
    <header className="sticky top-0 z-40 bg-white dark:bg-[#121212] text-[#356574] dark:text-[#baeafc] border-b-[3px] border-[#1b1c1c] dark:border-[#71787c] flex items-center justify-between px-3 sm:px-5 py-2.5 w-full transition-colors duration-200">
      {/* Brand Zone */}
      <div 
        onClick={() => handleNav('home')} 
        className="flex items-center gap-2 cursor-pointer pixel-active"
      >
        <span 
          className="material-symbols-outlined text-[#356574] dark:text-[#baeafc] text-xl" 
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          signal_wifi_4_bar
        </span>
        <h1 className="font-pixel text-[13px] md:text-[16px] tracking-tight font-bold text-[#356574] dark:text-[#baeafc]">
          NETPULSE
        </h1>
      </div>

      {/* Desktop / Tablet Nav Links (Hidden on mobile, visible md+) */}
      <nav className="hidden md:flex items-center gap-2">
        <button
          onClick={() => handleNav('home')}
          className={`font-pixel text-[9px] px-3 py-1.5 pixel-border-2 pixel-active transition-all ${
            currentTab === 'home' || currentTab === 'otp'
              ? 'bg-[#b5edc5] dark:bg-[#1c5033] text-[#1c5033] dark:text-[#b8efc8] font-bold'
              : 'bg-white dark:bg-[#252626] text-[#1b1c1c] dark:text-[#fcf9f8] hover:bg-[#f0eded] dark:hover:bg-[#303030]'
          }`}
        >
          [ HOME ]
        </button>

        <button
          onClick={() => handleNav('stats')}
          className={`font-pixel text-[9px] px-3 py-1.5 pixel-border-2 pixel-active transition-all ${
            currentTab === 'stats'
              ? 'bg-[#b5edc5] dark:bg-[#1c5033] text-[#1c5033] dark:text-[#b8efc8] font-bold'
              : 'bg-white dark:bg-[#252626] text-[#1b1c1c] dark:text-[#fcf9f8] hover:bg-[#f0eded] dark:hover:bg-[#303030]'
          }`}
        >
          [ STATS ]
        </button>

        <button
          onClick={() => handleNav('profile')}
          className={`font-pixel text-[9px] px-3 py-1.5 pixel-border-2 pixel-active transition-all ${
            currentTab === 'profile'
              ? 'bg-[#b5edc5] dark:bg-[#1c5033] text-[#1c5033] dark:text-[#b8efc8] font-bold'
              : 'bg-white dark:bg-[#252626] text-[#1b1c1c] dark:text-[#fcf9f8] hover:bg-[#f0eded] dark:hover:bg-[#303030]'
          }`}
        >
          [ PROFILE ]
        </button>
      </nav>

      {/* Action Zone */}
      <div className="flex items-center gap-2">
        {/* Live Network Status Indicator */}
        <button
          onClick={() => {
            playBipSound('click');
            setIsTestModalOpen(true);
          }}
          className={`px-2 sm:px-2.5 py-1 pixel-border-2 font-pixel text-[8px] flex items-center gap-1.5 pixel-active transition-colors ${
            metrics.status === 'online' 
              ? 'bg-[#b8efc8] text-[#1c5033] dark:bg-[#1c5033] dark:text-[#b8efc8]'
              : metrics.status === 'degraded'
              ? 'bg-[#ffdbcf] text-[#705248] dark:bg-[#5c4036] dark:text-[#ffdbcf]'
              : 'bg-[#ffdad6] text-[#ba1a1a] dark:bg-[#93000a] dark:text-[#ffdad6]'
          }`}
          title="Click to run full Network Speed & Latency Test"
        >
          <span 
            className={`w-1.5 h-1.5 inline-block ${
              metrics.status === 'online' ? 'bg-[#356949] animate-pulse' : 'bg-[#ba1a1a]'
            }`} 
          />
          <span className="uppercase">{metrics.status}</span>
        </button>

        {/* Dark Mode Toggle */}
        <button
          onClick={toggleDarkMode}
          className="p-1.5 bg-[#f0eded] dark:bg-[#303030] text-[#1b1c1c] dark:text-[#fcf9f8] pixel-border-2 pixel-active hover:bg-[#eae7e7] dark:hover:bg-[#40484b] flex items-center justify-center"
          aria-label="Toggle Pixel Dark Mode"
        >
          <span className="material-symbols-outlined text-[18px]">
            {isDarkMode ? 'light_mode' : 'dark_mode'}
          </span>
        </button>
      </div>
    </header>
  );
};
