import React, { useState } from 'react';
import { useNetwork } from '../context/NetworkContext';

export const ProfileView: React.FC = () => {
  const { 
    userProfile, 
    setUserProfile, 
    isDarkMode, 
    toggleDarkMode, 
    playBipSound 
  } = useNetwork();

  const [activeModal, setActiveModal] = useState<'profile' | 'login' | 'onboarding'>('profile');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Onboarding form state
  const [nameInput, setNameInput] = useState('Alex Rider');
  const [emailInput, setEmailInput] = useState('alex.r@college.edu');
  const [rollInput, setRollInput] = useState('CS-4092');

  const triggerFeedback = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 1600);
  };

  const handleSignOut = () => {
    playBipSound('click');
    triggerFeedback('[ SIGNING OUT... ]');
    setTimeout(() => {
      setUserProfile(prev => ({ ...prev, isLoggedIn: false }));
      setActiveModal('login');
    }, 600);
  };

  const handleGoogleSignIn = () => {
    playBipSound('click');
    setActiveModal('onboarding');
  };

  const handleOnboardingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    playBipSound('success');
    setUserProfile(prev => ({
      ...prev,
      name: nameInput.toUpperCase(),
      email: emailInput,
      rollNumber: rollInput,
      isLoggedIn: true
    }));
    triggerFeedback('[ PROFILE UPDATED ]');
    setActiveModal('profile');
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Toast Feedback */}
      {feedbackMsg && (
        <div className="bg-[#b8efc8] dark:bg-[#1c5033] text-[#1c5033] dark:text-[#b8efc8] border-[3px] border-[#1b1c1c] dark:border-[#71787c] p-2 text-center animate-bounce-short">
          <span className="font-pixel text-[8px] font-bold">{feedbackMsg}</span>
        </div>
      )}

      {/* ---------------- LOGIN SCREEN MODAL ---------------- */}
      {activeModal === 'login' && (
        <section className="bg-white dark:bg-[#252626] p-6 pixel-border space-y-4 max-w-md mx-auto animate-scale-up">
          <h2 className="font-body text-base font-bold text-center text-[#1b1c1c] dark:text-[#fcf9f8]">
            RESTRICTED ACCESS
          </h2>
          <p className="font-body text-[13px] text-center text-[#40484b] dark:text-[#c0c8cb]">
            Please authenticate with your campus credentials to connect with the grid.
          </p>

          <button
            onClick={handleGoogleSignIn}
            className="w-full bg-white dark:bg-[#303030] border-[#1b1c1c] dark:border-[#71787c] pixel-border p-3.5 flex items-center justify-center gap-2 pixel-active hover:bg-[#eae7e7] dark:hover:bg-[#40484b]"
          >
            <span className="material-symbols-outlined text-[20px]">account_circle</span>
            <span className="font-pixel text-[8px]">[ SIGN IN WITH GOOGLE ]</span>
          </button>

          <p className="font-pixel text-[7px] text-center text-[#ba1a1a]">
            @college.edu ONLY
          </p>
        </section>
      )}

      {/* ---------------- ONBOARDING FORM MODAL ---------------- */}
      {activeModal === 'onboarding' && (
        <section className="bg-white dark:bg-[#252626] pixel-border p-6 space-y-4 max-w-md mx-auto animate-scale-up">
          <h2 className="font-body text-base font-bold text-center text-[#1b1c1c] dark:text-[#fcf9f8]">
            NEW USER ONBOARDING
          </h2>

          <form onSubmit={handleOnboardingSubmit} className="space-y-3">
            <div className="space-y-1">
              <label className="font-pixel text-[7px] text-[#71787c] block">NAME</label>
              <input
                type="text"
                required
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full pixel-border bg-[#f0eded] dark:bg-[#1b1c1c] p-2 font-body text-[13px] text-[#1b1c1c] dark:text-[#fcf9f8] focus:outline-none focus:border-[#356574]"
              />
            </div>

            <div className="space-y-1">
              <label className="font-pixel text-[7px] text-[#71787c] block">CAMPUS EMAIL</label>
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="w-full pixel-border bg-[#f0eded] dark:bg-[#1b1c1c] p-2 font-body text-[13px] text-[#1b1c1c] dark:text-[#fcf9f8] focus:outline-none focus:border-[#356574]"
              />
            </div>

            <div className="space-y-1">
              <label className="font-pixel text-[7px] text-[#71787c] block">ROLL NUMBER</label>
              <input
                type="text"
                required
                value={rollInput}
                onChange={(e) => setRollInput(e.target.value)}
                className="w-full pixel-border bg-[#f0eded] dark:bg-[#1b1c1c] p-2 font-body text-[13px] text-[#1b1c1c] dark:text-[#fcf9f8] focus:outline-none focus:border-[#356574]"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#356574] text-white pixel-border p-3 font-pixel text-[9px] pixel-active hover:bg-[#2f5f6f] mt-2"
            >
              [ SUBMIT DATA ]
            </button>
          </form>
        </section>
      )}

      {/* ---------------- DEFAULT PROFILE VIEW (RESPONSIVE 2-COLUMN) ---------------- */}
      {activeModal === 'profile' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* LEFT COLUMN: Identity, Avatar & Actions (Desktop: 5 cols) */}
          <div className="md:col-span-5 space-y-4">
            {/* Avatar Card */}
            <div className="bg-white dark:bg-[#252626] pixel-border p-4 flex flex-col items-center gap-3 text-center">
              {/* 8x8 Pixel Art Character Block */}
              <div className="w-24 h-24 pixel-border overflow-hidden grid grid-cols-8 grid-rows-8 bg-white dark:bg-[#303030]">
                {/* Row 1 */}
                <div className="bg-white" /><div className="bg-white" /><div className="bg-[#356574]" /><div className="bg-[#356574]" /><div className="bg-[#356574]" /><div className="bg-[#356574]" /><div className="bg-white" /><div className="bg-white" />
                {/* Row 2 */}
                <div className="bg-white" /><div className="bg-[#356574]" /><div className="bg-[#356574]" /><div className="bg-[#356574]" /><div className="bg-[#356574]" /><div className="bg-[#356574]" /><div className="bg-[#356574]" /><div className="bg-white" />
                {/* Row 3 */}
                <div className="bg-[#356574]" /><div className="bg-[#356574]" /><div className="bg-white" /><div className="bg-[#356574]" /><div className="bg-[#356574]" /><div className="bg-white" /><div className="bg-[#356574]" /><div className="bg-[#356574]" />
                {/* Row 4 */}
                <div className="bg-[#356574]" /><div className="bg-[#356574]" /><div className="bg-[#356574]" /><div className="bg-[#356574]" /><div className="bg-[#356574]" /><div className="bg-[#356574]" /><div className="bg-[#356574]" /><div className="bg-[#356574]" />
                {/* Row 5 */}
                <div className="bg-[#356574]" /><div className="bg-[#b5edc5]" /><div className="bg-[#b5edc5]" /><div className="bg-[#b5edc5]" /><div className="bg-[#b5edc5]" /><div className="bg-[#b5edc5]" /><div className="bg-[#b5edc5]" /><div className="bg-[#356574]" />
                {/* Row 6 */}
                <div className="bg-white" /><div className="bg-[#356574]" /><div className="bg-[#356574]" /><div className="bg-[#356574]" /><div className="bg-[#356574]" /><div className="bg-[#356574]" /><div className="bg-[#356574]" /><div className="bg-white" />
                {/* Row 7 */}
                <div className="bg-white" /><div className="bg-white" /><div className="bg-[#f0c8ba]" /><div className="bg-[#f0c8ba]" /><div className="bg-[#f0c8ba]" /><div className="bg-[#f0c8ba]" /><div className="bg-white" /><div className="bg-white" />
                {/* Row 8 */}
                <div className="bg-white" /><div className="bg-white" /><div className="bg-[#f0c8ba]" /><div className="bg-[#f0c8ba]" /><div className="bg-[#f0c8ba]" /><div className="bg-[#f0c8ba]" /><div className="bg-white" /><div className="bg-white" />
              </div>

              <div>
                <h1 className="font-body text-lg font-bold uppercase text-[#1b1c1c] dark:text-[#fcf9f8]">
                  {userProfile.name}
                </h1>
                <p className="font-pixel text-[8px] text-[#71787c] mt-0.5">
                  {userProfile.title}
                </p>
              </div>
            </div>

            {/* Campus ID Card */}
            <div className="bg-white dark:bg-[#252626] pixel-border p-3.5 space-y-1.5">
              <p className="font-pixel text-[7px] text-[#71787c]">CAMPUS ID</p>
              <p className="font-body text-sm font-bold text-[#1b1c1c] dark:text-[#fcf9f8]">
                {userProfile.email}
              </p>
              <div className="pt-2 flex justify-between font-pixel text-[7px] text-[#71787c] border-t border-[#e4e2e1] dark:border-[#40484b]">
                <span>ROLL: {userProfile.rollNumber}</span>
                <span>YEAR: {userProfile.year}</span>
              </div>
            </div>

            {/* Controls: Dark Mode & Sign Out */}
            <div className="space-y-2">
              <div className="flex items-center justify-between p-3 bg-white dark:bg-[#252626] pixel-border">
                <span className="font-pixel text-[8px] text-[#1b1c1c] dark:text-[#fcf9f8]">
                  PIXEL DARK MODE
                </span>
                <button
                  onClick={() => {
                    toggleDarkMode();
                    triggerFeedback('[ SETTINGS SAVED ]');
                  }}
                  className={`w-11 h-6 pixel-border relative p-0.5 transition-colors ${
                    isDarkMode ? 'bg-[#356949]' : 'bg-[#e4e2e1]'
                  }`}
                  aria-label="Toggle dark mode"
                >
                  <div
                    className={`w-4 h-4 bg-[#356574] dark:bg-[#baeafc] border-[2px] border-[#1b1c1c] transition-transform ${
                      isDarkMode ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <button
                onClick={handleSignOut}
                className="w-full bg-[#ffdbcf] dark:bg-[#5c4036] text-[#705248] dark:text-[#ffdbcf] pixel-border p-3 font-pixel text-[9px] pixel-active flex items-center justify-center gap-2 hover:brightness-95"
              >
                <span className="material-symbols-outlined text-[16px]">logout</span>
                <span>[ SIGN OUT ]</span>
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN: Usage & Extended Bento Metrics (Desktop: 7 cols) */}
          <div className="md:col-span-7 space-y-4">
            {/* Quota Usage Card */}
            <div className="bg-[#b5edc5] dark:bg-[#1c5033] text-[#1c5033] dark:text-[#b8efc8] pixel-border p-4 space-y-2">
              <div className="flex justify-between items-center">
                <h3 className="font-pixel text-[8px] sm:text-[9px]">CAMPUS DATA QUOTA</h3>
                <span className="font-pixel text-[7px] sm:text-[8px]">{userProfile.quotaUsedGB} GB / {userProfile.quotaLimitGB} GB</span>
              </div>
              <div className="h-6 w-full pixel-border bg-white dark:bg-[#1b1c1c] p-0.5">
                <div 
                  className="h-full bg-[#356949] dark:bg-[#b8efc8] progress-stepped" 
                  style={{ width: `${(userProfile.quotaUsedGB / userProfile.quotaLimitGB) * 100}%` }} 
                />
              </div>
              <div className="flex justify-between font-pixel text-[7px]">
                <span>{(userProfile.quotaLimitGB - userProfile.quotaUsedGB).toFixed(1)} GB REMAINING</span>
                <span>RESETS IN 11 DAYS</span>
              </div>
            </div>

            {/* Statistics Bento (4 cards on desktop) */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-[#f0c8ba] dark:bg-[#5c4036] text-[#705248] dark:text-[#f0c8ba] pixel-border p-3.5 flex flex-col items-center text-center">
                <span className="material-symbols-outlined text-[24px]">speed</span>
                <span className="font-pixel text-[7px] mt-1 text-[#705248] dark:text-[#ffdbcf]">AVG SPEED</span>
                <span className="font-body text-base font-bold mt-0.5">{userProfile.avgSpeedMbps} MBPS</span>
              </div>

              <div className="bg-[#a8d8ea] dark:bg-[#2f5f6f] text-[#2f5f6f] dark:text-[#baeafc] pixel-border p-3.5 flex flex-col items-center text-center">
                <span className="material-symbols-outlined text-[24px]">timer</span>
                <span className="font-pixel text-[7px] mt-1 text-[#2f5f6f] dark:text-[#baeafc]">UPTIME</span>
                <span className="font-body text-base font-bold mt-0.5">{userProfile.uptimePct}%</span>
              </div>

              <div className="bg-white dark:bg-[#252626] pixel-border p-3.5 flex flex-col items-center text-center">
                <span className="material-symbols-outlined text-[24px] text-[#356949] dark:text-[#b8efc8]">bolt</span>
                <span className="font-pixel text-[7px] mt-1 text-[#71787c]">PEAK RECORD</span>
                <span className="font-body text-base font-bold mt-0.5 text-[#1b1c1c] dark:text-[#fcf9f8]">95.8 MBPS</span>
              </div>

              <div className="bg-white dark:bg-[#252626] pixel-border p-3.5 flex flex-col items-center text-center">
                <span className="material-symbols-outlined text-[24px] text-[#356574] dark:text-[#baeafc]">vpn_lock</span>
                <span className="font-pixel text-[7px] mt-1 text-[#71787c]">ACCESS TIER</span>
                <span className="font-body text-base font-bold mt-0.5 text-[#1b1c1c] dark:text-[#fcf9f8]">LEVEL 24 LAB</span>
              </div>
            </div>

            {/* Network Access Clearance */}
            <div className="bg-white dark:bg-[#252626] pixel-border p-3.5 space-y-2">
              <h4 className="font-pixel text-[8px] text-[#1b1c1c] dark:text-[#fcf9f8] uppercase">
                CLEARANCE & PRIVILEGES
              </h4>
              <div className="space-y-1 font-pixel text-[7px] text-[#40484b] dark:text-[#c0c8cb]">
                <div className="flex justify-between items-center py-0.5">
                  <span>• PUBLIC WIFI STUDY SPOTS:</span>
                  <span className="text-[#356949]">[ UNRESTRICTED ]</span>
                </div>
                <div className="flex justify-between items-center py-0.5">
                  <span>• RESEARCH & LAB HOTSPOTS:</span>
                  <span className="text-[#356949]">[ OTP / PIN ENABLED ]</span>
                </div>
                <div className="flex justify-between items-center py-0.5">
                  <span>• QUANTUM CORE (HEISENBERG):</span>
                  <span className="text-[#356574] dark:text-[#baeafc]">[ GRANTED ]</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
