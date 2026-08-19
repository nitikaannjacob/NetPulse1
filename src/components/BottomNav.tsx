import React from 'react';
import { useNetwork } from '../context/NetworkContext';

export const BottomNav: React.FC = () => {
  const { currentTab, setCurrentTab, playBipSound } = useNetwork();

  const handleNav = (tab: 'home' | 'stats' | 'profile') => {
    playBipSound('click');
    setCurrentTab(tab);
  };

  return (
    <nav className="md:hidden fixed bottom-0 left-0 w-full z-40 bg-white dark:bg-[#121212] border-t-[3px] border-[#1b1c1c] dark:border-[#71787c] flex justify-around items-center h-16 px-4">
      {/* HOME */}
      <button
        onClick={() => handleNav('home')}
        className={`flex flex-col items-center justify-center p-1.5 transition-all w-20 pixel-active ${
          currentTab === 'home' || currentTab === 'otp'
            ? 'bg-[#b5edc5] dark:bg-[#1c5033] text-[#3a6d4d] dark:text-[#b8efc8] pixel-border-2'
            : 'text-[#40484b] dark:text-[#c0c8cb] hover:bg-[#f0eded] dark:hover:bg-[#303030]'
        }`}
        aria-label="Home"
      >
        <span 
          className="material-symbols-outlined text-[20px]"
          style={currentTab === 'home' ? { fontVariationSettings: "'FILL' 1" } : {}}
        >
          wifi
        </span>
        <span className="font-pixel text-[8px] mt-0.5">HOME</span>
      </button>

      {/* STATS */}
      <button
        onClick={() => handleNav('stats')}
        className={`flex flex-col items-center justify-center p-1.5 transition-all w-20 pixel-active ${
          currentTab === 'stats'
            ? 'bg-[#b5edc5] dark:bg-[#1c5033] text-[#3a6d4d] dark:text-[#b8efc8] pixel-border-2'
            : 'text-[#40484b] dark:text-[#c0c8cb] hover:bg-[#f0eded] dark:hover:bg-[#303030]'
        }`}
        aria-label="Stats"
      >
        <span 
          className="material-symbols-outlined text-[20px]"
          style={currentTab === 'stats' ? { fontVariationSettings: "'FILL' 1" } : {}}
        >
          leaderboard
        </span>
        <span className="font-pixel text-[8px] mt-0.5">STATS</span>
      </button>

      {/* PROFILE */}
      <button
        onClick={() => handleNav('profile')}
        className={`flex flex-col items-center justify-center p-1.5 transition-all w-20 pixel-active ${
          currentTab === 'profile'
            ? 'bg-[#b5edc5] dark:bg-[#1c5033] text-[#3a6d4d] dark:text-[#b8efc8] pixel-border-2'
            : 'text-[#40484b] dark:text-[#c0c8cb] hover:bg-[#f0eded] dark:hover:bg-[#303030]'
        }`}
        aria-label="Profile"
      >
        <span 
          className="material-symbols-outlined text-[20px]"
          style={currentTab === 'profile' ? { fontVariationSettings: "'FILL' 1" } : {}}
        >
          person
        </span>
        <span className="font-pixel text-[8px] mt-0.5">PROFILE</span>
      </button>
    </nav>
  );
};
