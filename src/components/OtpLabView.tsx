import React, { useState, useEffect } from 'react';
import { useNetwork } from '../context/NetworkContext';

export const OtpLabView: React.FC = () => {
  const { 
    selectedLabId, 
    hotspots, 
    unlockLab, 
    lockLab, 
    setCurrentTab, 
    connectToHotspot,
    playBipSound 
  } = useNetwork();

  const activeLab = hotspots.find(h => h.id === selectedLabId) || hotspots.find(h => h.category === 'lab') || hotspots[2];

  // States: 'entry' | 'granted' | 'details'
  const [viewState, setViewState] = useState<'entry' | 'granted' | 'details'>(() => {
    return activeLab.status === 'unlocked' ? 'details' : 'entry';
  });

  const [enteredPin, setEnteredPin] = useState<string>('');
  const [attempts, setAttempts] = useState<number>(0);
  const [isLockedOut, setIsLockedOut] = useState<boolean>(false);
  const [isShaking, setIsShaking] = useState<boolean>(false);
  const [showSuccessOverlay, setShowSuccessOverlay] = useState<boolean>(false);

  useEffect(() => {
    if (activeLab.status === 'unlocked') {
      setViewState('details');
    } else {
      setViewState('entry');
    }
  }, [activeLab]);

  const handleKeypadPress = (key: string) => {
    if (isLockedOut) {
      playBipSound('error');
      return;
    }

    playBipSound('key');

    if (key === 'DEL') {
      setEnteredPin(prev => prev.slice(0, -1));
    } else if (key === 'OK') {
      submitPin();
    } else if (enteredPin.length < 5) {
      const next = enteredPin + key;
      setEnteredPin(next);
      if (next.length === 5) {
        // Auto validate or wait for OK
      }
    }
  };

  const submitPin = () => {
    if (enteredPin.length === 0) return;

    const success = unlockLab(activeLab.id, enteredPin);
    if (success) {
      setShowSuccessOverlay(true);
      setTimeout(() => {
        setShowSuccessOverlay(false);
        setViewState('granted');
      }, 1000);
    } else {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      setEnteredPin('');
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);

      if (newAttempts >= 4) {
        setIsLockedOut(true);
      }
    }
  };

  const handleBackToHome = () => {
    playBipSound('click');
    setCurrentTab('home');
  };

  const handleContinueToDashboard = () => {
    playBipSound('click');
    connectToHotspot(activeLab.id);
    setViewState('details');
  };

  const handleLockAndExit = () => {
    playBipSound('click');
    lockLab(activeLab.id);
    setViewState('entry');
    setCurrentTab('home');
  };

  return (
    <div className="relative min-h-[calc(100vh-140px)] flex flex-col justify-between pb-6">
      {/* Top Back Button Row */}
      <div className="flex justify-between items-center mb-4">
        <button
          onClick={handleBackToHome}
          className="pixel-border px-3 py-1.5 font-pixel text-[8px] bg-white dark:bg-[#252626] text-[#1b1c1c] dark:text-[#fcf9f8] pixel-active hover:bg-[#eae7e7] dark:hover:bg-[#40484b]"
        >
          &lt; [ BACK TO GRID ]
        </button>

        <span className="font-pixel text-[7px] text-[#71787c]">
          LAB AUTH PROTOCOL v2.4
        </span>
      </div>

      {/* ---------------- STATE 1: PIN ENTRY (RESPONSIVE GRID) ---------------- */}
      {viewState === 'entry' && (
        <section className="bg-white dark:bg-[#252626] pixel-border p-4 md:p-6 my-auto">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Left Column (Desktop: 6 cols): Lab Info & Credentials */}
            <div className="md:col-span-6 text-center md:text-left space-y-3">
              <div className="w-16 h-16 bg-[#f0eded] dark:bg-[#303030] flex items-center justify-center pixel-border mx-auto md:mx-0">
                <span 
                  className="material-symbols-outlined text-[36px] text-[#1b1c1c] dark:text-[#fcf9f8]" 
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  lock
                </span>
              </div>
              <h2 className="text-xl md:text-2xl font-black uppercase tracking-tight text-[#1b1c1c] dark:text-[#fcf9f8]">
                {activeLab.name} LAB
              </h2>
              <p className="font-pixel text-[8px] text-[#71787c]">
                RESTRICTED RESEARCH ACCESS TIER
              </p>
              <p className="font-body text-[13px] text-[#40484b] dark:text-[#c0c8cb]">
                {activeLab.description}
              </p>
              <div className="p-2.5 bg-[#f0eded] dark:bg-[#1b1c1c] pixel-border-2 font-pixel text-[7px] text-[#356574] dark:text-[#baeafc]">
                [ HINT: PIN IS 13370 or 12345 ]
              </div>
            </div>

            {/* Right Column (Desktop: 6 cols): Keypad & 5-digit Display */}
            <div className="md:col-span-6 flex flex-col items-center">
              {/* 5 OTP Boxes */}
              <div 
                className={`flex gap-2 justify-center mb-4 ${isShaking ? 'shake' : ''}`}
                id="otp-row"
              >
                {[0, 1, 2, 3, 4].map((idx) => {
                  const char = enteredPin[idx] || '';
                  const isActive = idx === enteredPin.length;
                  return (
                    <div
                      key={idx}
                      className={`w-11 h-13 pixel-border flex items-center justify-center font-pixel text-lg transition-colors ${
                        isActive
                          ? 'border-[#a8d8ea] bg-[#ffffff] dark:bg-[#303030]'
                          : 'bg-white dark:bg-[#1b1c1c] border-[#1b1c1c] dark:border-[#71787c]'
                      } text-[#356574] dark:text-[#baeafc]`}
                    >
                      {char}
                    </div>
                  );
                })}
              </div>

              {/* Numeric Keypad */}
              <div className="relative w-full max-w-[280px]">
                <div className={`grid grid-cols-3 gap-2.5 ${isLockedOut ? 'opacity-30 pointer-events-none' : ''}`}>
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                    <button
                      key={digit}
                      onClick={() => handleKeypadPress(digit)}
                      className="pixel-border h-12 bg-white dark:bg-[#303030] font-pixel text-[13px] text-[#1b1c1c] dark:text-[#fcf9f8] pixel-active hover:bg-[#eae7e7] dark:hover:bg-[#40484b] flex items-center justify-center"
                    >
                      {digit}
                    </button>
                  ))}

                  <button
                    onClick={() => handleKeypadPress('DEL')}
                    className="pixel-border h-12 bg-[#f0c8ba] dark:bg-[#5c4036] font-pixel text-[8px] text-[#705248] dark:text-[#f0c8ba] pixel-active hover:brightness-95 flex items-center justify-center font-bold"
                  >
                    DEL
                  </button>

                  <button
                    onClick={() => handleKeypadPress('0')}
                    className="pixel-border h-12 bg-white dark:bg-[#303030] font-pixel text-[13px] text-[#1b1c1c] dark:text-[#fcf9f8] pixel-active hover:bg-[#eae7e7] dark:hover:bg-[#40484b] flex items-center justify-center"
                  >
                    0
                  </button>

                  <button
                    onClick={() => handleKeypadPress('OK')}
                    className="pixel-border h-12 bg-[#b5edc5] dark:bg-[#1c5033] font-pixel text-[8px] text-[#1c5033] dark:text-[#b8efc8] pixel-active hover:brightness-95 flex items-center justify-center font-bold"
                  >
                    OK
                  </button>
                </div>

                {/* Lockout Alert */}
                {isLockedOut && (
                  <div className="mt-3 text-center p-2 pixel-border bg-[#ffdad6] text-[#ba1a1a]">
                    <p className="font-pixel text-[7px] leading-relaxed">
                      [ ✕ SECURITY LOCKOUT: 4 FAILED ATTEMPTS ]
                    </p>
                    <button
                      onClick={() => {
                        setIsLockedOut(false);
                        setAttempts(0);
                      }}
                      className="mt-2 font-pixel text-[7px] underline"
                    >
                      [ RESET SECURITY LOCK ]
                    </button>
                  </div>
                )}

                {/* Success Overlay Pop */}
                {showSuccessOverlay && (
                  <div className="absolute inset-0 bg-white/90 dark:bg-[#1b1c1c]/90 flex items-center justify-center z-20">
                    <div className="pixel-border border-[#356949] bg-[#b8efc8] dark:bg-[#1c5033] p-4 animate-scale-up">
                      <p className="font-pixel text-[11px] text-[#1c5033] dark:text-[#b8efc8] font-bold text-center">
                        [ SUCCESS: AUTHENTICATED! ]
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ---------------- STATE 2: ACCESS GRANTED / OTP VERIFIED ---------------- */}
      {viewState === 'granted' && (
        <section className="flex flex-col items-center justify-center flex-1 space-y-6 text-center max-w-lg mx-auto bg-white dark:bg-[#252626] pixel-border p-6 my-auto">
          {/* Central Success Graphic */}
          <div className="flex flex-col items-center gap-3">
            <div className="w-24 h-24 bg-[#b5edc5] dark:bg-[#1c5033] pixel-border flex items-center justify-center animate-bounce-short">
              <span 
                className="material-symbols-outlined text-[#356949] dark:text-[#b8efc8] text-5xl font-bold" 
                style={{ fontVariationSettings: "'FILL' 1, 'wght' 700" }}
              >
                check_box
              </span>
            </div>

            <div>
              <h2 className="font-extrabold text-2xl uppercase tracking-tight text-[#1b1c1c] dark:text-[#fcf9f8]">
                ACCESS GRANTED
              </h2>
              <p className="font-pixel text-[8px] text-[#356949] dark:text-[#b8efc8] uppercase mt-1">
                {activeLab.name} LAB UNLOCKED
              </p>
            </div>
          </div>

          {/* Code Summary Card */}
          <div className="w-full bg-white dark:bg-[#1b1c1c] pixel-border p-4 space-y-3">
            <div className="space-y-1">
              <p className="font-pixel text-[7px] text-[#71787c] uppercase text-left">
                TODAY'S ACCESS CODE:
              </p>
              <div className="flex justify-between gap-1 pt-1">
                {['1', '2', '3', '4', '5'].map((num, i) => (
                  <span
                    key={i}
                    className="w-10 h-10 pixel-border bg-[#f0eded] dark:bg-[#303030] flex items-center justify-center font-pixel text-sm text-[#1b1c1c] dark:text-[#fcf9f8]"
                  >
                    {num}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex justify-between items-center border-t-2 border-[#e4e2e1] dark:border-[#40484b] pt-2">
              <div className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[13px] text-[#71787c]">schedule</span>
                <span className="font-pixel text-[6px] text-[#71787c] uppercase">VALID UNTIL: MIDNIGHT</span>
              </div>
              <div className="bg-[#b5edc5] dark:bg-[#1c5033] pixel-border px-1.5 py-0.5">
                <span className="font-pixel text-[6px] text-[#1c5033] dark:text-[#b8efc8]">ACTIVE</span>
              </div>
            </div>
          </div>

          {/* Action to proceed */}
          <button
            onClick={handleContinueToDashboard}
            className="w-full bg-[#b5edc5] dark:bg-[#1c5033] text-[#1c5033] dark:text-[#b8efc8] font-pixel text-[9px] pixel-border py-3.5 pixel-active flex items-center justify-center gap-2 hover:brightness-95"
          >
            <span>[ CONTINUE TO NETWORK ]</span>
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </button>
        </section>
      )}

      {/* ---------------- STATE 3: UNLOCKED LAB DETAILS ---------------- */}
      {viewState === 'details' && (
        <section className="space-y-4">
          {/* Status Header */}
          <div className="flex items-center justify-between p-3 bg-[#b8efc8] dark:bg-[#1c5033] pixel-border border-[#356949]">
            <div className="flex items-center gap-2">
              <span 
                className="material-symbols-outlined text-[#356949] dark:text-[#b8efc8]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                lock_open
              </span>
              <span className="font-pixel text-[8px] text-[#1c5033] dark:text-[#b8efc8]">
                ACCESS GRANTED • {activeLab.name}
              </span>
            </div>
            <span className="bg-[#356949] text-white px-2 py-0.5 font-pixel text-[7px]">
              UNLOCKED
            </span>
          </div>

          {/* Signal Card with scan line animation */}
          <div className="pixel-border p-3.5 bg-white dark:bg-[#252626] relative overflow-hidden">
            <div className="scan-line" />
            <div className="flex justify-between items-end">
              <div>
                <p className="font-pixel text-[7px] text-[#71787c] mb-1">SIGNAL STRENGTH</p>
                <h3 className="font-pixel text-[12px] text-[#356574] dark:text-[#baeafc]">
                  LAB_{activeLab.name}_5G
                </h3>
              </div>
              <div className="flex gap-1 items-end h-7">
                <div className="w-3 h-2 bg-[#356949] border-b border-[#1b1c1c]" />
                <div className="w-3 h-4 bg-[#356949] border-b border-[#1b1c1c]" />
                <div className="w-3 h-6 bg-[#356949] border-b border-[#1b1c1c]" />
                <div className="w-3 h-7 bg-[#356949] border-b border-[#1b1c1c]" />
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="pixel-border p-3 bg-white dark:bg-[#252626]">
              <p className="font-pixel text-[7px] text-[#71787c] mb-1">SPEED</p>
              <p className="font-pixel text-[13px] text-[#1b1c1c] dark:text-[#fcf9f8]">
                {activeLab.speedMbps} <span className="text-[8px]">Mbps</span>
              </p>
            </div>
            <div className="pixel-border p-3 bg-white dark:bg-[#252626]">
              <p className="font-pixel text-[7px] text-[#71787c] mb-1">USERS</p>
              <p className="font-pixel text-[13px] text-[#356574] dark:text-[#baeafc]">
                {activeLab.usersCount} <span className="text-[8px]">ONLINE</span>
              </p>
            </div>
            <div className="pixel-border p-3 bg-white dark:bg-[#252626]">
              <p className="font-pixel text-[7px] text-[#71787c] mb-1">UPTIME</p>
              <p className="font-pixel text-[13px] text-[#356949] dark:text-[#b8efc8]">
                99%
              </p>
            </div>
            <div className="pixel-border p-3 bg-white dark:bg-[#252626]">
              <p className="font-pixel text-[7px] text-[#71787c] mb-1">STATUS</p>
              <p className="font-pixel text-[13px] text-[#356949] dark:text-[#b8efc8]">
                ACTIVE
              </p>
            </div>
          </div>

          {/* How to connect instructions */}
          <div className="pixel-border p-4 bg-white dark:bg-[#252626]">
            <h4 className="font-pixel text-[8px] mb-3 border-b-2 border-[#e4e2e1] dark:border-[#40484b] pb-2">
              HOW TO CONNECT
            </h4>
            <ol className="space-y-2 font-body text-[13px] text-[#40484b] dark:text-[#c0c8cb]">
              <li className="flex gap-2 items-start">
                <span className="font-pixel text-[7px] bg-[#e4e2e1] dark:bg-[#303030] text-[#1b1c1c] dark:text-[#fcf9f8] w-5 h-5 flex items-center justify-center flex-shrink-0">
                  1
                </span>
                <span>Enable Wi-Fi on your device and scan for available networks.</span>
              </li>
              <li className="flex gap-2 items-start">
                <span className="font-pixel text-[7px] bg-[#e4e2e1] dark:bg-[#303030] text-[#1b1c1c] dark:text-[#fcf9f8] w-5 h-5 flex items-center justify-center flex-shrink-0">
                  2
                </span>
                <span>Select <strong className="text-[#1b1c1c] dark:text-[#fcf9f8]">{activeLab.name}_SECURE</strong> from the list.</span>
              </li>
              <li className="flex gap-2 items-start">
                <span className="font-pixel text-[7px] bg-[#e4e2e1] dark:bg-[#303030] text-[#1b1c1c] dark:text-[#fcf9f8] w-5 h-5 flex items-center justify-center flex-shrink-0">
                  3
                </span>
                <span>When prompted, your device will auto-handshake using the OTP session.</span>
              </li>
            </ol>
          </div>

          {/* Lock & Exit CTA */}
          <button
            onClick={handleLockAndExit}
            className="w-full h-13 bg-[#f0c8ba] dark:bg-[#5c4036] text-[#705248] dark:text-[#ffdbcf] font-pixel text-[9px] pixel-border pixel-active flex items-center justify-center hover:brightness-95 mt-2"
          >
            [ LOCK & EXIT ]
          </button>
        </section>
      )}
    </div>
  );
};
