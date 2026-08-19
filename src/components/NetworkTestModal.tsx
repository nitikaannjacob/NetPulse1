import React from 'react';
import { useNetwork } from '../context/NetworkContext';

export const NetworkTestModal: React.FC = () => {
  const { 
    isTestModalOpen, 
    setIsTestModalOpen, 
    isTesting, 
    currentTestStep, 
    testProgress, 
    latestTestResult, 
    startNetworkTest,
    metrics,
    playBipSound 
  } = useNetwork();

  if (!isTestModalOpen) return null;

  const handleClose = () => {
    playBipSound('click');
    setIsTestModalOpen(false);
  };

  const isComplete = !isTesting && latestTestResult !== null;

  return (
    <div className="fixed inset-0 z-50 bg-[#1b1c1c]/80 flex items-center justify-center p-4">
      <div className="bg-[#fcf9f8] dark:bg-[#252626] pixel-border w-full max-w-md p-4 space-y-4 animate-scale-up relative">
        {/* Header */}
        <div className="flex justify-between items-center border-b-2 border-[#1b1c1c] dark:border-[#71787c] pb-2">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#356574] dark:text-[#baeafc]">
              speed
            </span>
            <h3 className="font-pixel text-[10px] md:text-[11px] font-bold text-[#1b1c1c] dark:text-[#fcf9f8]">
              NETWORK SPEED DIAGNOSTIC
            </h3>
          </div>
          <button
            onClick={handleClose}
            className="font-pixel text-[9px] px-2 py-0.5 bg-[#f0eded] dark:bg-[#303030] pixel-border-2 pixel-active text-[#1b1c1c] dark:text-[#fcf9f8]"
            aria-label="Close"
          >
            [X]
          </button>
        </div>

        {/* Diagnostic Status / Visualizer */}
        <div className="bg-[#f0eded] dark:bg-[#1b1c1c] pixel-border p-4 text-center space-y-3">
          {isTesting ? (
            <div className="space-y-3 py-2">
              <div className="w-14 h-14 mx-auto bg-[#356574] text-white pixel-border flex items-center justify-center animate-spin">
                <span className="material-symbols-outlined text-[28px]">sync</span>
              </div>
              <div>
                <p className="font-pixel text-[9px] text-[#356574] dark:text-[#baeafc] uppercase">
                  {currentTestStep === 'ping' && 'PROBING LATENCY & JITTER...'}
                  {currentTestStep === 'download' && 'TESTING DOWNLOAD THROUGHPUT...'}
                  {currentTestStep === 'upload' && 'ESTIMATING UPLOAD BANDWIDTH...'}
                  {currentTestStep === 'packet_loss' && 'CHECKING PACKET INTEGRITY...'}
                </p>
                <p className="font-pixel text-[7px] text-[#71787c] mt-1">
                  EXECUTION STAGE: {testProgress}%
                </p>
              </div>

              {/* Progress bar */}
              <div className="w-full h-4 pixel-border bg-[#fcf9f8] dark:bg-[#252626] p-0.5">
                <div 
                  className="h-full bg-[#356949] progress-stepped" 
                  style={{ width: `${testProgress}%` }} 
                />
              </div>
            </div>
          ) : isComplete ? (
            <div className="space-y-3">
              <div className="inline-block p-2 bg-[#b8efc8] dark:bg-[#1c5033] text-[#1c5033] dark:text-[#b8efc8] pixel-border">
                <span className="font-pixel text-[9px] font-bold">
                  [ DIAGNOSTIC COMPLETE ]
                </span>
              </div>

              {/* Results Grid */}
              <div className="grid grid-cols-2 gap-2 text-left pt-1">
                <div className="p-2 bg-[#fcf9f8] dark:bg-[#252626] pixel-border">
                  <span className="font-pixel text-[6px] text-[#71787c] block">DOWNLOAD SPEED</span>
                  <span className="font-pixel text-sm text-[#356574] dark:text-[#baeafc]">
                    {latestTestResult.downloadSpeedMbps} <span className="text-[8px]">Mbps</span>
                  </span>
                </div>

                <div className="p-2 bg-[#fcf9f8] dark:bg-[#252626] pixel-border">
                  <span className="font-pixel text-[6px] text-[#71787c] block">UPLOAD SPEED</span>
                  <span className="font-pixel text-sm text-[#356949] dark:text-[#b8efc8]">
                    {latestTestResult.uploadSpeedMbps} <span className="text-[8px]">Mbps</span>
                  </span>
                </div>

                <div className="p-2 bg-[#fcf9f8] dark:bg-[#252626] pixel-border">
                  <span className="font-pixel text-[6px] text-[#71787c] block">ROUND-TRIP PING</span>
                  <span className="font-pixel text-sm text-[#1b1c1c] dark:text-[#fcf9f8]">
                    {latestTestResult.pingMs}ms <span className="text-[7px] text-[#71787c]">(±{latestTestResult.jitterMs}ms)</span>
                  </span>
                </div>

                <div className="p-2 bg-[#fcf9f8] dark:bg-[#252626] pixel-border">
                  <span className="font-pixel text-[6px] text-[#71787c] block">PACKET LOSS</span>
                  <span className="font-pixel text-sm text-[#76574d] dark:text-[#ffdbcf]">
                    {latestTestResult.packetLossPct}%
                  </span>
                </div>
              </div>

              {/* Suitability score checklist */}
              <div className="p-2.5 bg-[#fcf9f8] dark:bg-[#252626] pixel-border text-left space-y-1 font-pixel text-[7px]">
                <div className="flex justify-between">
                  <span>VIDEO CALLS (1080p):</span>
                  <span className={latestTestResult.downloadSpeedMbps >= 5 && latestTestResult.pingMs < 100 ? 'text-[#356949]' : 'text-[#ba1a1a]'}>
                    {latestTestResult.downloadSpeedMbps >= 5 && latestTestResult.pingMs < 100 ? '[ EXCELLENT ]' : '[ DEGRADED ]'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>ONLINE GAMING:</span>
                  <span className={latestTestResult.pingMs <= 40 ? 'text-[#356949]' : 'text-[#76574d]'}>
                    {latestTestResult.pingMs <= 40 ? '[ LOW LATENCY ]' : '[ MODERATE ]'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>4K UHD STREAMING:</span>
                  <span className={latestTestResult.downloadSpeedMbps >= 25 ? 'text-[#356949]' : 'text-[#ba1a1a]'}>
                    {latestTestResult.downloadSpeedMbps >= 25 ? '[ READY ]' : '[ BUFFERING ]'}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 py-2">
              <span className="material-symbols-outlined text-4xl text-[#356574] dark:text-[#baeafc]">
                network_check
              </span>
              <div>
                <p className="font-body text-sm font-bold text-[#1b1c1c] dark:text-[#fcf9f8]">
                  Ready to Probe Network Performance
                </p>
                <p className="font-body text-[12px] text-[#40484b] dark:text-[#c0c8cb] mt-1">
                  Executes browser-level latency probes, download bandwidth measurement, and jitter analysis.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Real vs Simulated Metric Disclosure */}
        <div className="p-2 bg-[#fcf9f8] dark:bg-[#252626] pixel-border text-left">
          <span className="font-pixel text-[6px] text-[#71787c] block uppercase mb-0.5">
            MEASUREMENT ENGINE METRICS
          </span>
          <p className="font-pixel text-[6px] text-[#40484b] dark:text-[#c0c8cb]">
            • Online State: <span className="text-[#356949]">REAL (navigator.onLine)</span><br />
            • Latency / Jitter: <span className="text-[#356949]">REAL (Performance.now + Fetch Probes)</span><br />
            • Download Speed: <span className="text-[#356949]">REAL (Payload Stream Calculation)</span>
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={startNetworkTest}
            disabled={isTesting}
            className={`flex-1 p-3 font-pixel text-[9px] pixel-border pixel-active flex items-center justify-center gap-2 ${
              isTesting 
                ? 'bg-[#e4e2e1] text-[#71787c] cursor-not-allowed' 
                : 'bg-[#356574] text-white hover:bg-[#2f5f6f]'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">play_arrow</span>
            <span>{isTesting ? '[ TESTING... ]' : isComplete ? '[ RETEST NETWORK ]' : '[ START NETWORK TEST ]'}</span>
          </button>

          <button
            onClick={handleClose}
            className="px-4 p-3 bg-[#f0eded] dark:bg-[#303030] text-[#1b1c1c] dark:text-[#fcf9f8] pixel-border font-pixel text-[8px] pixel-active hover:bg-[#eae7e7]"
          >
            [ CLOSE ]
          </button>
        </div>
      </div>
    </div>
  );
};
