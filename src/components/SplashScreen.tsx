import React, { useState, useEffect } from 'react';
import { useNetwork } from '../context/NetworkContext';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const { playBipSound } = useNetwork();
  const [currentStep, setCurrentStep] = useState(0);
  const [showAuth, setShowAuth] = useState(false);
  const [username, setUsername] = useState('PLAYER_1');
  const [accessCode, setAccessCode] = useState('');

  const totalSegments = 10;

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < totalSegments) {
          playBipSound('key');
          return prev + 1;
        } else {
          clearInterval(interval);
          setTimeout(() => {
            setShowAuth(true);
            playBipSound('success');
          }, 300);
          return prev;
        }
      });
    }, 180);

    return () => clearInterval(interval);
  }, []);

  const handleConnect = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    playBipSound('success');
    onComplete();
  };

  const handleGuest = () => {
    playBipSound('click');
    onComplete();
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#121212] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-[375px] flex flex-col items-center justify-center space-y-6">
        {!showAuth ? (
          /* Splash Loading Screen */
          <div className="flex flex-col items-center space-y-6 text-center animate-scale-up">
            {/* Logo */}
            <div className="pixel-border bg-[#a8d8ea] dark:bg-[#2f5f6f] p-4 flex items-center justify-center">
              <span 
                className="material-symbols-outlined text-[48px] text-[#356574] dark:text-[#baeafc]" 
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                signal_wifi_4_bar
              </span>
            </div>

            <div className="space-y-1">
              <h1 className="font-pixel text-lg font-bold text-[#1b1c1c] dark:text-[#fcf9f8]">
                NETPULSE
              </h1>
              <p className="font-pixel text-[8px] text-[#71787c] tracking-wider">
                LOST? WE MEAN YOUR INTERNET.
              </p>
            </div>

            {/* 10-segment Pixel Progress Bar */}
            <div className="w-64 h-8 pixel-border p-1 bg-[#f0eded] dark:bg-[#252626] flex gap-1">
              {Array.from({ length: totalSegments }).map((_, idx) => (
                <div
                  key={idx}
                  className={`w-full h-full transition-colors ${
                    idx < currentStep ? 'bg-[#b8efc8] dark:bg-[#356949]' : 'bg-transparent'
                  }`}
                />
              ))}
            </div>

            <span className="font-pixel text-[7px] text-[#71787c]">
              INITIALIZING GRID TELEMETRY...
            </span>
          </div>
        ) : (
          /* Auth / Connect Screen */
          <div className="w-full space-y-5 animate-scale-up">
            <div className="text-center space-y-1">
              <h2 className="font-pixel text-sm text-[#1b1c1c] dark:text-[#fcf9f8] uppercase">
                READY TO SYNC?
              </h2>
              <p className="font-body text-[13px] text-[#71787c]">
                Reconnect with the grid.
              </p>
            </div>

            <form onSubmit={handleConnect} className="space-y-3">
              <div className="space-y-1">
                <label className="font-pixel text-[7px] text-[#1b1c1c] dark:text-[#fcf9f8] uppercase">
                  USERNAME
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full h-11 px-3 pixel-border bg-[#fcf9f8] dark:bg-[#252626] font-body text-sm text-[#1b1c1c] dark:text-[#fcf9f8] focus:border-[#356574] outline-none"
                  placeholder="PLAYER_1"
                />
              </div>

              <div className="space-y-1">
                <label className="font-pixel text-[7px] text-[#1b1c1c] dark:text-[#fcf9f8] uppercase">
                  ACCESS CODE
                </label>
                <input
                  type="password"
                  value={accessCode}
                  onChange={(e) => setAccessCode(e.target.value)}
                  className="w-full h-11 px-3 pixel-border bg-[#fcf9f8] dark:bg-[#252626] font-body text-sm text-[#1b1c1c] dark:text-[#fcf9f8] focus:border-[#356574] outline-none"
                  placeholder="••••••••"
                />
              </div>

              <button
                type="submit"
                className="w-full h-12 bg-[#356949] text-white font-pixel text-[9px] pixel-border uppercase pixel-active hover:brightness-95 transition-all mt-2"
              >
                [ CONNECT ]
              </button>
            </form>

            <div className="flex items-center gap-2">
              <div className="h-[2px] flex-grow bg-[#c0c8cb] dark:bg-[#71787c]" />
              <span className="font-pixel text-[7px] text-[#71787c] uppercase">OR</span>
              <div className="h-[2px] flex-grow bg-[#c0c8cb] dark:bg-[#71787c]" />
            </div>

            <button
              onClick={handleGuest}
              className="w-full h-12 bg-[#fcf9f8] dark:bg-[#252626] text-[#1b1c1c] dark:text-[#fcf9f8] font-pixel text-[9px] pixel-border uppercase flex items-center justify-center gap-2 pixel-active hover:bg-[#f0eded] dark:hover:bg-[#303030]"
            >
              <span className="material-symbols-outlined text-[18px]">key</span>
              <span>[ GUEST ACCESS ]</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
