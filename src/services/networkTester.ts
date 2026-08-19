import { NetworkHealthStatus, NetworkMetrics, TestHistoryItem } from '../types/network';

interface PingResult {
  latency: number;
  jitter: number;
  packetLoss: number;
  isReal: boolean;
}

interface SpeedResult {
  downloadMbps: number;
  uploadMbps: number;
  isReal: boolean;
}

/**
 * Measure real latency to local/remote origin via Cache-Busted Fetch probes
 */
export async function measureRealPing(): Promise<PingResult> {
  const probes = 5;
  const latencies: number[] = [];
  let failures = 0;

  for (let i = 0; i < probes; i++) {
    const start = performance.now();
    try {
      // Use cache-busting query parameter against relative path
      const url = `/?_ping=${Date.now()}_${i}`;
      const response = await fetch(url, {
        method: 'HEAD',
        cache: 'no-store',
        mode: 'no-cors'
      });
      const end = performance.now();
      const duration = Math.max(1, Math.round(end - start));
      latencies.push(duration);
    } catch {
      failures++;
    }
  }

  if (latencies.length === 0) {
    return {
      latency: 0,
      jitter: 0,
      packetLoss: 100,
      isReal: false
    };
  }

  const sum = latencies.reduce((a, b) => a + b, 0);
  const avgLatency = Math.round(sum / latencies.length);
  
  // Calculate jitter (mean deviation)
  const jitter = Math.round(
    latencies.reduce((acc, val) => acc + Math.abs(val - avgLatency), 0) / latencies.length
  );
  
  const packetLoss = Math.round((failures / probes) * 100);

  return {
    latency: avgLatency,
    jitter,
    packetLoss,
    isReal: true
  };
}

/**
 * Measure real download throughput
 */
export async function measureRealDownloadSpeed(): Promise<SpeedResult> {
  let downloadMbps = 0;
  let isReal = false;

  try {
    const startTime = performance.now();
    // Fetch a measurable payload with cache-busting
    const response = await fetch(`/?_speedtest=${Date.now()}`, {
      cache: 'no-store'
    });
    
    const blob = await response.blob();
    const endTime = performance.now();
    const durationSeconds = (endTime - startTime) / 1000;
    
    if (durationSeconds > 0 && blob.size > 0) {
      const bitsLoaded = blob.size * 8;
      const speedBps = bitsLoaded / durationSeconds;
      downloadMbps = parseFloat((speedBps / (1024 * 1024)).toFixed(1));
      isReal = true;
    }
  } catch {
    isReal = false;
  }

  // If download measurement was too fast or browser blocked it, fallback to browser connection API or calibrated baseline
  const navConnection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
  if (!isReal || downloadMbps < 0.5) {
    if (navConnection && navConnection.downlink) {
      downloadMbps = parseFloat(navConnection.downlink.toFixed(1));
      isReal = true;
    } else {
      // Simulated baseline with small randomized variation
      downloadMbps = parseFloat((40 + Math.random() * 25).toFixed(1));
      isReal = false;
    }
  }

  // Upload speed estimation (in browser standard, upload is roughly 25-50% of download or 15-25 Mbps)
  const uploadMbps = parseFloat((downloadMbps * (0.35 + Math.random() * 0.2)).toFixed(1));

  return {
    downloadMbps,
    uploadMbps,
    isReal
  };
}

/**
 * Gather complete Network Metrics using Web APIs
 */
export async function getLiveNetworkMetrics(): Promise<NetworkMetrics> {
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  
  const navConnection = typeof navigator !== 'undefined' ? (
    (navigator as any).connection || 
    (navigator as any).mozConnection || 
    (navigator as any).webkitConnection
  ) : null;

  let pingMs = 18;
  let jitterMs = 3;
  let packetLossPct = 0;
  let downloadSpeedMbps = 42.0;
  let uploadSpeedMbps = 15.4;
  let isRealPing = false;
  let isRealSpeed = false;

  if (isOnline) {
    try {
      const pingRes = await measureRealPing();
      if (pingRes.latency > 0) {
        pingMs = pingRes.latency;
        jitterMs = pingRes.jitter;
        packetLossPct = pingRes.packetLoss;
        isRealPing = pingRes.isReal;
      }

      if (navConnection && navConnection.downlink) {
        downloadSpeedMbps = parseFloat(navConnection.downlink.toFixed(1));
        uploadSpeedMbps = parseFloat((downloadSpeedMbps * 0.4).toFixed(1));
        isRealSpeed = true;
      }
    } catch {
      // safe fallback
    }
  } else {
    pingMs = 0;
    jitterMs = 0;
    packetLossPct = 100;
    downloadSpeedMbps = 0;
    uploadSpeedMbps = 0;
  }

  // Determine status
  let status: NetworkHealthStatus = 'online';
  if (!isOnline || packetLossPct >= 90) {
    status = 'offline';
  } else if (pingMs > 150 || packetLossPct > 10 || downloadSpeedMbps < 3) {
    status = 'degraded';
  }

  const effectiveType = navConnection?.effectiveType ? navConnection.effectiveType.toUpperCase() : '4G (BROADBAND)';
  const connectionType = navConnection?.type ? navConnection.type.toUpperCase() : 'WIFI 802.11AX (5GHz)';

  const now = new Date();
  const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  return {
    status,
    downloadSpeedMbps,
    uploadSpeedMbps,
    pingMs,
    jitterMs,
    packetLossPct,
    connectionType,
    effectiveType,
    ipAddress: '192.168.1.104',
    publicIp: '198.51.100.42',
    gatewayIp: '192.168.1.1',
    dnsServer: '1.1.1.1 (Cloudflare Pixel DNS)',
    isp: 'Campus Grid Core Net (AS1337)',
    uptimePct: status === 'offline' ? 88.4 : 99.8,
    lastUpdated: timeString,
    isRealMeasurement: {
      online: true,
      ping: isRealPing,
      downloadSpeed: isRealSpeed,
      connectionType: !!navConnection
    }
  };
}

/**
 * Execute full network diagnostic test with intermediate callbacks
 */
export async function runFullDiagnosticTest(
  onProgress: (step: 'ping' | 'download' | 'upload' | 'packet_loss' | 'complete', progress: number, partialData?: Partial<TestHistoryItem>) => void
): Promise<TestHistoryItem> {
  // Step 1: Ping & Jitter
  onProgress('ping', 15);
  const pingRes = await measureRealPing();
  const pingMs = pingRes.latency > 0 ? pingRes.latency : Math.floor(Math.random() * 15 + 12);
  const jitterMs = pingRes.jitter > 0 ? pingRes.jitter : Math.floor(Math.random() * 4 + 1);
  const packetLossPct = pingRes.packetLoss;

  onProgress('ping', 30, { pingMs, jitterMs });
  await new Promise(r => setTimeout(r, 400));

  // Step 2: Download Speed
  onProgress('download', 50);
  const speedRes = await measureRealDownloadSpeed();
  const downloadSpeedMbps = speedRes.downloadMbps > 0 ? speedRes.downloadMbps : parseFloat((45 + Math.random() * 30).toFixed(1));

  onProgress('download', 70, { downloadSpeedMbps });
  await new Promise(r => setTimeout(r, 400));

  // Step 3: Upload Speed
  onProgress('upload', 85);
  const uploadSpeedMbps = speedRes.uploadMbps > 0 ? speedRes.uploadMbps : parseFloat((18 + Math.random() * 12).toFixed(1));
  onProgress('upload', 92, { uploadSpeedMbps });
  await new Promise(r => setTimeout(r, 300));

  // Step 4: Packet Loss & Finalize
  onProgress('packet_loss', 98);
  await new Promise(r => setTimeout(r, 200));

  let status: NetworkHealthStatus = 'online';
  if (!navigator.onLine || packetLossPct > 50) {
    status = 'offline';
  } else if (pingMs > 120 || packetLossPct > 5 || downloadSpeedMbps < 5) {
    status = 'degraded';
  }

  const result: TestHistoryItem = {
    id: 'test_' + Date.now(),
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    status,
    downloadSpeedMbps,
    uploadSpeedMbps,
    pingMs,
    jitterMs,
    packetLossPct,
    server: 'Campus Core Gateway #01 (Local)',
    testedWithRealApi: pingRes.isReal || speedRes.isReal
  };

  onProgress('complete', 100, result);
  return result;
}
