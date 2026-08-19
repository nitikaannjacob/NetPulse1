export type NetworkHealthStatus = 'online' | 'degraded' | 'offline';

export interface Hotspot {
  id: string;
  name: string;
  category: 'public' | 'lab';
  status: 'good' | 'busy' | 'locked' | 'unlocked';
  usersCount: number;
  maxUsers: number;
  speedMbps: number;
  dataUsageGB?: number;
  dataLimitGB?: number;
  timeRemainingMin?: number;
  signalBars: number; // 1-4
  securityType: string;
  accessCode?: string;
  description?: string;
  connected?: boolean;
}

export interface NetworkMetrics {
  status: NetworkHealthStatus;
  downloadSpeedMbps: number;
  uploadSpeedMbps: number;
  pingMs: number;
  jitterMs: number;
  packetLossPct: number;
  connectionType: string;
  effectiveType: string;
  ipAddress: string;
  publicIp: string;
  gatewayIp: string;
  dnsServer: string;
  isp: string;
  uptimePct: number;
  lastUpdated: string;
  isRealMeasurement: {
    online: boolean;
    ping: boolean;
    downloadSpeed: boolean;
    connectionType: boolean;
  };
}

export interface TestHistoryItem {
  id: string;
  timestamp: string;
  status: NetworkHealthStatus;
  downloadSpeedMbps: number;
  uploadSpeedMbps: number;
  pingMs: number;
  jitterMs: number;
  packetLossPct: number;
  server: string;
  testedWithRealApi: boolean;
}

export interface BandwidthPoint {
  time: string;
  downloadMbps: number;
  uploadMbps: number;
  pingMs: number;
}

export interface UserProfile {
  name: string;
  title: string;
  email: string;
  rollNumber: string;
  year: number;
  quotaUsedGB: number;
  quotaLimitGB: number;
  avgSpeedMbps: number;
  uptimePct: number;
  isLoggedIn: boolean;
}

export interface AlertNotification {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  message: string;
  timestamp: string;
}
