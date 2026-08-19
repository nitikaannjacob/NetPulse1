import React, { useState } from 'react';
import { NetworkProvider, useNetwork } from './context/NetworkContext';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { AlertBanner } from './components/AlertBanner';
import { HomeView } from './components/HomeView';
import { StatsView } from './components/StatsView';
import { ProfileView } from './components/ProfileView';
import { OtpLabView } from './components/OtpLabView';
import { NetworkTestModal } from './components/NetworkTestModal';
import { SplashScreen } from './components/SplashScreen';

const MainAppContent: React.FC = () => {
  const { currentTab } = useNetwork();
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    const seen = sessionStorage.getItem('netpulse_splash_seen');
    return !seen;
  });

  const handleSplashDone = () => {
    sessionStorage.setItem('netpulse_splash_seen', 'true');
    setShowSplash(false);
  };

  if (showSplash) {
    return <SplashScreen onComplete={handleSplashDone} />;
  }

  return (
    <div className="min-h-screen bg-white dark:bg-[#121212] text-[#1b1c1c] dark:text-[#fcf9f8] font-body flex flex-col items-center">
      {/* Responsive Container: Fluid on mobile, structured card/canvas on tablet (md) & laptop/desktop (lg/xl) */}
      <div className="w-full max-w-5xl min-h-screen bg-white dark:bg-[#121212] flex flex-col relative pixel-grid-bg md:border-x-[3px] md:border-[#1b1c1c] md:dark:border-[#71787c] md:shadow-2xl">
        {/* Top App Bar with Desktop Navigation */}
        <Header />

        {/* Main Content View */}
        <main className="flex-1 p-3 sm:p-5 md:p-6 pb-24 md:pb-8 w-full overflow-x-hidden bg-white dark:bg-[#121212]">
          <AlertBanner />

          {currentTab === 'home' && <HomeView />}
          {currentTab === 'stats' && <StatsView />}
          {currentTab === 'profile' && <ProfileView />}
          {currentTab === 'otp' && <OtpLabView />}
        </main>

        {/* Bottom Navigation (Mobile Only: hidden on md+) */}
        <BottomNav />

        {/* Network Diagnostic Test Modal */}
        <NetworkTestModal />
      </div>
    </div>
  );
};

export default function App() {
  return (
    <NetworkProvider>
      <MainAppContent />
    </NetworkProvider>
  );
}
