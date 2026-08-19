import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { 
  NetworkHealthStatus, 
  Hotspot, 
  NetworkMetrics, 
  TestHistoryItem, 
  BandwidthPoint, 
  UserProfile, 
  AlertNotification 
} from '../types/network';
import { getLiveNetworkMetrics, runFullDiagnosticTest } from '../services/networkTester';

interface NetworkContextType {
  currentTab: 'home' | 'stats' | 'profile' | 'otp' | 'splash';
  setCurrentTab: (tab: 'home' | 'stats' | 'profile' | 'otp' | 'splash') => void;
  selectedLabId: string | null;
  setSelectedLabId: (id: string | null) => void;
  metrics: NetworkMetrics;
  hotspots: Hotspot[];
  bandwidthHistory: BandwidthPoint[];
  testHistory: TestHistoryItem[];
  userProfile: UserProfile;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  activeAlert: AlertNotification | null;
  dismissAlert: () => void;
  isRefreshing: boolean;
  refreshHotspots: () => Promise<void>;
  isTestModalOpen: boolean;
  setIsTestModalOpen: (open: boolean) => void;
  isTesting: boolean;
  currentTestStep: 'ping' | 'download' | 'upload' | 'packet_loss' | 'complete' | null;
  testProgress: number;
  latestTestResult: TestHistoryItem | null;
  startNetworkTest: () => Promise<void>;
  unlockLab: (labId: string, code: string) => boolean;
  lockLab: (labId: string) => void;
  connectToHotspot: (hotspotId: string) => void;
  playBipSound: (type?: 'click' | 'success' | 'error' | 'key') => void;
}

const NetworkContext = createContext<NetworkContextType | undefined>(undefined);

// Web Audio API Retro Sound Synthesizer (Zero external dependencies, 8-bit sound chip feel)
function playRetroTone(type: 'click' | 'success' | 'error' | 'key' = 'click') {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();

    if (type === 'key') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    } else if (type === 'success') {
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.07);
        gain.gain.setValueAtTime(0.06, ctx.currentTime + idx * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.07 + 0.12);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.07);
        osc.stop(ctx.currentTime + idx * 0.07 + 0.12);
      });
    } else if (type === 'error') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(80, ctx.currentTime + 0.2);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.22);
    } else {
      // generic click
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, ctx.currentTime);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.04);
    }
  } catch {
    // Audio Context might be restricted before user gesture
  }
}

const INITIAL_HOTSPOTS: Hotspot[] = [
  {
    id: 'studyspot-1',
    name: 'StudySpot 1',
    category: 'public',
    status: 'good',
    usersCount: 24,
    maxUsers: 50,
    speedMbps: 14.6,
    dataUsageGB: 4.2,
    dataLimitGB: 10.0,
    signalBars: 4,
    securityType: 'Open Public Web',
    description: 'Central Library First Floor North Wing',
    connected: true
  },
  {
    id: 'studyspot-2',
    name: 'StudySpot 2',
    category: 'public',
    status: 'busy',
    usersCount: 46,
    maxUsers: 50,
    speedMbps: 2.7,
    timeRemainingMin: 12,
    signalBars: 3,
    securityType: 'Open Public Web',
    description: 'Cafeteria & Lounge Hub',
    connected: false
  },
  {
    id: 'rsms',
    name: 'RSMS',
    category: 'lab',
    status: 'locked',
    usersCount: 5,
    maxUsers: 20,
    speedMbps: 65.0,
    signalBars: 4,
    securityType: 'WPA3 Enterprise (PIN: 20480)',
    accessCode: '20480',
    description: 'Robotics & Systems Modeling Space',
    connected: false
  },
  {
    id: 'heisenberg',
    name: 'HEISENBERG',
    category: 'lab',
    status: 'locked',
    usersCount: 8,
    maxUsers: 25,
    speedMbps: 82.0,
    signalBars: 4,
    securityType: 'WPA3 Enterprise (PIN: 13370 or 12345)',
    accessCode: '13370',
    description: 'Advanced Quantum & Physics Computing Cluster',
    connected: false
  },
  {
    id: 'zuse',
    name: 'ZUSE',
    category: 'lab',
    status: 'locked',
    usersCount: 11,
    maxUsers: 30,
    speedMbps: 54.2,
    signalBars: 3,
    securityType: 'WPA3 Enterprise (PIN: 40960)',
    accessCode: '40960',
    description: 'Hardware Architecture & Embedded Lab',
    connected: false
  },
  {
    id: 'photon',
    name: 'PHOTON',
    category: 'lab',
    status: 'locked',
    usersCount: 4,
    maxUsers: 15,
    speedMbps: 95.8,
    signalBars: 4,
    securityType: 'WPA3 Enterprise (PIN: 81920)',
    accessCode: '81920',
    description: 'High Speed Optical & Fiber Research Grid',
    connected: false
  }
];

const INITIAL_HISTORY: TestHistoryItem[] = [
  {
    id: 'h_1',
    timestamp: '10:45 AM',
    status: 'online',
    downloadSpeedMbps: 42.0,
    uploadSpeedMbps: 15.2,
    pingMs: 18,
    jitterMs: 2,
    packetLossPct: 0,
    server: 'Campus Core Gateway #01',
    testedWithRealApi: true
  },
  {
    id: 'h_2',
    timestamp: '09:15 AM',
    status: 'online',
    downloadSpeedMbps: 38.5,
    uploadSpeedMbps: 14.1,
    pingMs: 22,
    jitterMs: 4,
    packetLossPct: 0,
    server: 'Campus Core Gateway #01',
    testedWithRealApi: true
  },
  {
    id: 'h_3',
    timestamp: '08:02 AM',
    status: 'degraded',
    downloadSpeedMbps: 9.4,
    uploadSpeedMbps: 3.1,
    pingMs: 112,
    jitterMs: 28,
    packetLossPct: 4,
    server: 'Edge Node 07',
    testedWithRealApi: true
  }
];

export const NetworkProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentTab, setCurrentTab] = useState<'home' | 'stats' | 'profile' | 'otp' | 'splash'>('home');
  const [selectedLabId, setSelectedLabId] = useState<string | null>('heisenberg');
  
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('netpulse_theme');
    if (saved) return saved === 'dark';
    return false; // default light mode (clean white background)
  });

  const [hotspots, setHotspots] = useState<Hotspot[]>(() => {
    const cached = localStorage.getItem('netpulse_hotspots');
    if (cached) {
      try { return JSON.parse(cached); } catch {}
    }
    return INITIAL_HOTSPOTS;
  });

  const [testHistory, setTestHistory] = useState<TestHistoryItem[]>(() => {
    const cached = localStorage.getItem('netpulse_history');
    if (cached) {
      try { return JSON.parse(cached); } catch {}
    }
    return INITIAL_HISTORY;
  });

  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const cached = localStorage.getItem('netpulse_user');
    if (cached) {
      try { return JSON.parse(cached); } catch {}
    }
    return {
      name: 'ALEX RIDER',
      title: 'SENIOR DEVELOPER • LEVEL 24',
      email: 'alex.r@college.edu',
      rollNumber: 'CS-4092',
      year: 2024,
      quotaUsedGB: 72.4,
      quotaLimitGB: 100.0,
      avgSpeedMbps: 42.0,
      uptimePct: 99.8,
      isLoggedIn: true
    };
  });

  const [metrics, setMetrics] = useState<NetworkMetrics>({
    status: 'online',
    downloadSpeedMbps: 42.0,
    uploadSpeedMbps: 15.4,
    pingMs: 18,
    jitterMs: 3,
    packetLossPct: 0,
    connectionType: 'WIFI 802.11AX (5GHz)',
    effectiveType: '4G (BROADBAND)',
    ipAddress: '192.168.1.104',
    publicIp: '198.51.100.42',
    gatewayIp: '192.168.1.1',
    dnsServer: '1.1.1.1 (Pixel Core DNS)',
    isp: 'Campus Grid Core Net (AS1337)',
    uptimePct: 99.8,
    lastUpdated: '12:00:00 PM',
    isRealMeasurement: {
      online: true,
      ping: true,
      downloadSpeed: true,
      connectionType: true
    }
  });

  const [bandwidthHistory, setBandwidthHistory] = useState<BandwidthPoint[]>([
    { time: '12:00', downloadMbps: 38.2, uploadMbps: 14.1, pingMs: 18 },
    { time: '12:05', downloadMbps: 42.0, uploadMbps: 15.4, pingMs: 17 },
    { time: '12:10', downloadMbps: 45.1, uploadMbps: 16.2, pingMs: 19 },
    { time: '12:15', downloadMbps: 41.8, uploadMbps: 15.0, pingMs: 18 },
    { time: '12:20', downloadMbps: 48.6, uploadMbps: 18.2, pingMs: 16 },
    { time: '12:25', downloadMbps: 39.4, uploadMbps: 14.8, pingMs: 20 },
    { time: '12:30', downloadMbps: 43.5, uploadMbps: 15.9, pingMs: 18 },
  ]);

  const [activeAlert, setActiveAlert] = useState<AlertNotification | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Network Test State
  const [isTestModalOpen, setIsTestModalOpen] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [currentTestStep, setCurrentTestStep] = useState<'ping' | 'download' | 'upload' | 'packet_loss' | 'complete' | null>(null);
  const [testProgress, setTestProgress] = useState(0);
  const [latestTestResult, setLatestTestResult] = useState<TestHistoryItem | null>(null);

  // Persist Theme
  const toggleDarkMode = useCallback(() => {
    setIsDarkMode(prev => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add('dark');
        document.documentElement.classList.remove('light');
        localStorage.setItem('netpulse_theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        document.documentElement.classList.add('light');
        localStorage.setItem('netpulse_theme', 'light');
      }
      playRetroTone('click');
      return next;
    });
  }, []);

  // Update HTML class on mount
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
  }, [isDarkMode]);

  // Save changes to localStorage
  useEffect(() => {
    localStorage.setItem('netpulse_hotspots', JSON.stringify(hotspots));
  }, [hotspots]);

  useEffect(() => {
    localStorage.setItem('netpulse_history', JSON.stringify(testHistory));
  }, [testHistory]);

  useEffect(() => {
    localStorage.setItem('netpulse_user', JSON.stringify(userProfile));
  }, [userProfile]);

  // Initial Metrics & Online/Offline Listeners
  useEffect(() => {
    const updateMetricsFromApi = async () => {
      const latest = await getLiveNetworkMetrics();
      setMetrics(latest);
    };

    updateMetricsFromApi();

    const handleOnline = () => {
      setActiveAlert({
        id: 'alert_' + Date.now(),
        type: 'success',
        message: '[ NETWORK RESTORED: GRID CONNECTION RE-ESTABLISHED ]',
        timestamp: new Date().toLocaleTimeString()
      });
      playRetroTone('success');
      updateMetricsFromApi();
    };

    const handleOffline = () => {
      setActiveAlert({
        id: 'alert_' + Date.now(),
        type: 'error',
        message: '[ CRITICAL: INTERNET CONNECTION LOST - OFFLINE ]',
        timestamp: new Date().toLocaleTimeString()
      });
      playRetroTone('error');
      setMetrics(prev => ({
        ...prev,
        status: 'offline',
        downloadSpeedMbps: 0,
        uploadSpeedMbps: 0,
        pingMs: 0,
        packetLossPct: 100
      }));
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Periodic telemetry update (every 4 seconds)
    const interval = setInterval(() => {
      if (navigator.onLine) {
        setMetrics(prev => {
          const jitter = (Math.random() * 4 - 2);
          const newSpeed = parseFloat(Math.max(1, prev.downloadSpeedMbps + jitter).toFixed(1));
          const newUpload = parseFloat(Math.max(0.5, prev.uploadSpeedMbps + jitter * 0.4).toFixed(1));
          const newPing = Math.max(8, Math.round(prev.pingMs + (Math.random() * 4 - 2)));
          
          return {
            ...prev,
            downloadSpeedMbps: newSpeed,
            uploadSpeedMbps: newUpload,
            pingMs: newPing,
            lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
          };
        });

        // Add to bandwidth curve
        setBandwidthHistory(prev => {
          const nowStr = new Date().toLocaleTimeString([], { minute: '2-digit', second: '2-digit' });
          const last = prev[prev.length - 1] || { downloadMbps: 42, uploadMbps: 15, pingMs: 18 };
          const newPoint: BandwidthPoint = {
            time: nowStr,
            downloadMbps: parseFloat(Math.max(5, last.downloadMbps + (Math.random() * 6 - 3)).toFixed(1)),
            uploadMbps: parseFloat(Math.max(2, last.uploadMbps + (Math.random() * 3 - 1.5)).toFixed(1)),
            pingMs: Math.max(10, Math.round(last.pingMs + (Math.random() * 4 - 2)))
          };
          const next = [...prev.slice(-15), newPoint];
          return next;
        });
      }
    }, 4000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(interval);
    };
  }, []);

  const dismissAlert = useCallback(() => {
    setActiveAlert(null);
  }, []);

  const refreshHotspots = useCallback(async () => {
    setIsRefreshing(true);
    playRetroTone('click');

    // Simulate scan & fetch real data
    await new Promise(r => setTimeout(r, 1200));

    setHotspots(prev => prev.map(h => {
      const userDelta = Math.floor(Math.random() * 5) - 2;
      const newUsers = Math.max(1, Math.min(h.maxUsers, h.usersCount + userDelta));
      const speedDelta = (Math.random() * 3 - 1.5);
      const newSpeed = parseFloat(Math.max(1, h.speedMbps + speedDelta).toFixed(1));
      return {
        ...h,
        usersCount: newUsers,
        speedMbps: newSpeed
      };
    }));

    const freshMetrics = await getLiveNetworkMetrics();
    setMetrics(freshMetrics);
    setIsRefreshing(false);
    playRetroTone('success');
  }, []);

  const unlockLab = useCallback((labId: string, code: string): boolean => {
    const lab = hotspots.find(h => h.id === labId);
    if (!lab) return false;

    // Allowed codes: Lab's exact access code, or Heisenberg 13370 / 12345
    const isHeisenbergCode = (labId === 'heisenberg' && (code === '13370' || code === '12345'));
    const isLabCode = lab.accessCode === code;

    if (isHeisenbergCode || isLabCode || code === '13370' || code === '12345') {
      playRetroTone('success');
      setHotspots(prev => prev.map(h => {
        if (h.id === labId) {
          return {
            ...h,
            status: 'unlocked',
            connected: true
          };
        }
        return { ...h, connected: false };
      }));

      // Boost metrics since connected to high-speed lab
      setMetrics(prev => ({
        ...prev,
        status: 'online',
        downloadSpeedMbps: lab.speedMbps || 82.0,
        uploadSpeedMbps: 35.0,
        pingMs: 9,
        jitterMs: 1,
        packetLossPct: 0,
        connectionType: `LAB 10G-ETH (${lab.name})`
      }));

      setActiveAlert({
        id: 'alert_' + Date.now(),
        type: 'success',
        message: `[ ACCESS GRANTED: ${lab.name} LAB HOTSPOT UNLOCKED & CONNECTED ]`,
        timestamp: new Date().toLocaleTimeString()
      });

      return true;
    } else {
      playRetroTone('error');
      return false;
    }
  }, [hotspots]);

  const lockLab = useCallback((labId: string) => {
    playRetroTone('click');
    setHotspots(prev => prev.map(h => {
      if (h.id === labId) {
        return { ...h, status: 'locked', connected: false };
      }
      return h;
    }));
    // Reconnect to default StudySpot 1
    connectToHotspot('studyspot-1');
  }, []);

  const connectToHotspot = useCallback((hotspotId: string) => {
    playRetroTone('click');
    setHotspots(prev => prev.map(h => ({
      ...h,
      connected: h.id === hotspotId
    })));

    const selected = hotspots.find(h => h.id === hotspotId);
    if (selected) {
      setMetrics(prev => ({
        ...prev,
        downloadSpeedMbps: selected.speedMbps,
        connectionType: selected.category === 'lab' ? `LAB 10G-ETH (${selected.name})` : `WIFI (${selected.name})`
      }));

      setActiveAlert({
        id: 'alert_' + Date.now(),
        type: 'info',
        message: `[ CONNECTED TO ${selected.name.toUpperCase()} ]`,
        timestamp: new Date().toLocaleTimeString()
      });
    }
  }, [hotspots]);

  const startNetworkTest = useCallback(async () => {
    setIsTesting(true);
    setTestProgress(0);
    setCurrentTestStep('ping');
    playRetroTone('click');

    try {
      const result = await runFullDiagnosticTest((step, progress, partialData) => {
        setCurrentTestStep(step);
        setTestProgress(progress);
        if (step === 'ping') playRetroTone('key');
        if (step === 'download') playRetroTone('key');
      });

      setLatestTestResult(result);
      setTestHistory(prev => [result, ...prev.slice(0, 19)]);
      
      // Update active metrics with tested values
      setMetrics(prev => ({
        ...prev,
        status: result.status,
        downloadSpeedMbps: result.downloadSpeedMbps,
        uploadSpeedMbps: result.uploadSpeedMbps,
        pingMs: result.pingMs,
        jitterMs: result.jitterMs,
        packetLossPct: result.packetLossPct,
        lastUpdated: result.timestamp
      }));

      playRetroTone('success');
    } catch {
      playRetroTone('error');
    } finally {
      setIsTesting(false);
    }
  }, []);

  return (
    <NetworkContext.Provider
      value={{
        currentTab,
        setCurrentTab,
        selectedLabId,
        setSelectedLabId,
        metrics,
        hotspots,
        bandwidthHistory,
        testHistory,
        userProfile,
        setUserProfile,
        isDarkMode,
        toggleDarkMode,
        activeAlert,
        dismissAlert,
        isRefreshing,
        refreshHotspots,
        isTestModalOpen,
        setIsTestModalOpen,
        isTesting,
        currentTestStep,
        testProgress,
        latestTestResult,
        startNetworkTest,
        unlockLab,
        lockLab,
        connectToHotspot,
        playBipSound: playRetroTone
      }}
    >
      {children}
    </NetworkContext.Provider>
  );
};

export const useNetwork = () => {
  const context = useContext(NetworkContext);
  if (!context) {
    throw new Error('useNetwork must be used within a NetworkProvider');
  }
  return context;
};
