/**
 * server.js — API Backend de métriques réseau
 * Optimisé pour Windows 11 Pro — syntaxe ESM
 * Lancer avec : node server.js
 */

import express from 'express';
import { execSync } from 'child_process';
import os from 'os';

const app = express();
const PORT = 3001;

// ─── CORS ─────────────────────────────────────────────────────────────────────
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  next();
});

app.use(express.json());

// ─── Variables pour le calcul du débit ───────────────────────────────────────
let prevNetStats = {};
let prevTimestamp = Date.now();

// ─── Route principale ─────────────────────────────────────────────────────────
app.get('/api/metrics', (req, res) => {
  try {
    res.json({
      bandwidth:     getBandwidth(),
      latency:       getLatency(),
      packetLoss:    getPacketLoss(),
      activeDevices: getActiveDevices(),
      wifi:          getWifiInfo(),
      system:        getSystemInfo(),
      timestamp:     new Date().toISOString(),
    });
  } catch (err) {
    console.error('[API /metrics] Erreur:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ─── Route santé ──────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', platform: process.platform, uptime: process.uptime() });
});

// ─── Bande passante via PowerShell ───────────────────────────────────────────
function getBandwidth() {
  try {
    const ps = `$a = Get-NetAdapterStatistics | Where-Object { $_.ReceivedBytes -gt 0 }; $a | Select-Object Name, ReceivedBytes, SentBytes | ConvertTo-Json`;
    const raw = execSync(`powershell -NoProfile -Command "${ps}"`, { timeout: 5000, encoding: 'utf8' });
    const data = JSON.parse(raw || '[]');
    const items = Array.isArray(data) ? data : [data];
    const now = Date.now();
    const elapsed = (now - prevTimestamp) / 1000;
    let totalDown = 0, totalUp = 0;
    const interfaces = [];
    items.forEach(iface => {
      const name = iface.Name;
      const rx = Number(iface.ReceivedBytes);
      const tx = Number(iface.SentBytes);
      if (prevNetStats[name]) {
        const down = +((Math.max(0, rx - prevNetStats[name].rx) / elapsed / 1024 / 1024) * 8).toFixed(3);
        const up   = +((Math.max(0, tx - prevNetStats[name].tx) / elapsed / 1024 / 1024) * 8).toFixed(3);
        totalDown += down;
        totalUp   += up;
        interfaces.push({ name, download: down, upload: up });
      }
      prevNetStats[name] = { rx, tx };
    });
    prevTimestamp = now;
    return { download: +totalDown.toFixed(3), upload: +totalUp.toFixed(3), interfaces };
  } catch (err) {
    return { download: 0, upload: 0, interfaces: [], error: err.message };
  }
}

// ─── Latence ─────────────────────────────────────────────────────────────────
function getLatency() {
  try {
    const out = execSync('ping -n 1 8.8.8.8', { timeout: 5000, encoding: 'utf8' });
    const m = out.match(/Dur[ée]+\s*[=<]\s*(\d+)\s*ms/i) || out.match(/time[=<](\d+)ms/i);
    return m ? parseFloat(m[1]) : 999;
  } catch { return 999; }
}

// ─── Perte de paquets ────────────────────────────────────────────────────────
function getPacketLoss() {
  try {
    const out = execSync('ping -n 10 8.8.8.8', { timeout: 15000, encoding: 'utf8' });
    const m = out.match(/(\d+)\s*%\s*de\s*pertes/i) || out.match(/\((\d+)%\s*loss\)/i);
    return m ? parseFloat(m[1]) : 0;
  } catch { return 100; }
}

// ─── Infos WiFi ───────────────────────────────────────────────────────────────
function getWifiInfo() {
  try {
    const out = execSync('netsh wlan show interfaces', { timeout: 4000, encoding: 'utf8' });
    const ssid = out.match(/\bSSID\s*:\s(.+)/)?.[1]?.trim();
    if (!ssid) return { connected: false, error: 'Aucun réseau WiFi détecté' };
    const signal = out.match(/Signal\s*:\s*(\d+)%/)?.[1];
    const pct = signal ? parseInt(signal) : null;
    return {
      connected:        true,
      ssid,
      bssid:            out.match(/BSSID\s*:\s(.+)/)?.[1]?.trim() ?? null,
      signalPercent:    pct,
      signalDbm:        pct ? Math.round((pct / 2) - 100) : null,
      radioType:        (out.match(/Type de radio\s*:\s*(.+)/)?.[1] || out.match(/Radio type\s*:\s*(.+)/)?.[1])?.trim() ?? null,
      channel:          parseInt(out.match(/Canal\s*:\s*(\d+)/)?.[1] || out.match(/Channel\s*:\s*(\d+)/)?.[1] || '0') || null,
      receivedRateMbps: parseFloat(out.match(/Vitesse de r[eé]ception.*?:\s*([\d.]+)/)?.[1] || out.match(/Receive rate.*?:\s*([\d.]+)/)?.[1] || '0') || null,
      transmitRateMbps: parseFloat(out.match(/Vitesse de transmission.*?:\s*([\d.]+)/)?.[1] || out.match(/Transmit rate.*?:\s*([\d.]+)/)?.[1] || '0') || null,
      authentication:   (out.match(/Authentification\s*:\s*(.+)/)?.[1] || out.match(/Authentication\s*:\s*(.+)/)?.[1])?.trim() ?? null,
      state:            (out.match(/[EÉ]tat\s*:\s*(.+)/)?.[1] || out.match(/State\s*:\s*(.+)/)?.[1])?.trim() ?? null,
    };
  } catch (err) {
    return { connected: false, error: err.message };
  }
}

// ─── Appareils réseau ─────────────────────────────────────────────────────────
function getActiveDevices() {
  try {
    const out = execSync('arp -a', { timeout: 4000, encoding: 'utf8' });
    return out.split('\n').filter(l => l.match(/\d+\.\d+\.\d+\.\d+/) && !l.includes('255.255') && !l.includes('224.')).length;
  } catch { return 0; }
}

// ─── Infos système ────────────────────────────────────────────────────────────
function getSystemInfo() {
  const total = os.totalmem();
  const free  = os.freemem();
  let cpu = 0;
  try {
    cpu = parseInt(execSync('powershell -NoProfile -Command "(Get-CimInstance Win32_Processor).LoadPercentage"', { timeout: 4000, encoding: 'utf8' }).trim()) || 0;
  } catch {}
  return {
    cpuPercent:    cpu,
    memUsedGB:     +((total - free) / 1024 / 1024 / 1024).toFixed(2),
    memTotalGB:    +(total           / 1024 / 1024 / 1024).toFixed(2),
    memPercent:    +(((total - free) / total) * 100).toFixed(1),
    platform:      os.platform(),
    hostname:      os.hostname(),
    uptimeSeconds: Math.floor(os.uptime()),
  };
}

// ─── Démarrage ────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log('');
  console.log('╔══════════════════════════════════════════╗');
  console.log('║   API Métriques Réseau — Windows 11      ║');
  console.log(`║   http://localhost:${PORT}                  ║`);
  console.log('╚══════════════════════════════════════════╝');
  console.log('');
  console.log(`  → GET http://localhost:${PORT}/api/metrics`);
  console.log(`  → GET http://localhost:${PORT}/api/health`);
  console.log('');
  console.log('  Ctrl+C pour arrêter.');
});
