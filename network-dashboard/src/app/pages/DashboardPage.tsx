import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router';
import { Activity, Wifi, AlertCircle, Zap, TrendingUp, LogOut, Cpu, MemoryStick, Signal, RefreshCw } from 'lucide-react';
import { MetricCard } from '../components/MetricCard';
import { NetworkChart } from '../components/NetworkChart';
import { DeviceStatus } from '../components/DeviceStatus';
import { AlertsPanel } from '../components/AlertsPanel';
import { PerformanceGauge } from '../components/PerformanceGauge';
import { WifiInfoCard } from '../components/WifiInfoCard';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { MetricDetailsDialog } from '../components/MetricDetailsDialog';

// ─── URL de l'API backend ──────────────────────────────────────────────────────
const API_URL = 'http://localhost:3001/api/metrics';
const REFRESH_INTERVAL = 5000; // ms

// ─── Types ─────────────────────────────────────────────────────────────────────
interface NetworkData {
  time: string;
  upload: number;
  download: number;
}

interface Device {
  id: string;
  name: string;
  type: 'server' | 'router' | 'wifi' | 'storage';
  status: 'online' | 'warning' | 'offline';
  ip: string;
  uptime: string;
  load?: number;
}

interface Alert {
  id: string;
  type: 'critical' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: string;
  device?: string;
}

interface WifiInfo {
  connected: boolean;
  ssid?: string;
  bssid?: string;
  signalPercent?: number | null;
  signalDbm?: number | null;
  radioType?: string | null;
  channel?: number | null;
  receivedRateMbps?: number | null;
  transmitRateMbps?: number | null;
  authentication?: string | null;
  state?: string | null;
  error?: string;
}

interface SystemInfo {
  cpuPercent: number;
  memUsedGB: number;
  memTotalGB: number;
  memPercent: number;
  platform: string;
  hostname: string;
  uptimeSeconds: number;
}

// ─── Données statiques initiales des devices réseau ───────────────────────────
const initialDevices: Device[] = [
  { id: '1', name: 'Routeur Principal',         type: 'router',  status: 'online',  ip: '192.168.1.1',  uptime: '—', load: 0 },
  { id: '2', name: 'Serveur Web',               type: 'server',  status: 'online',  ip: '192.168.1.10', uptime: '—', load: 0 },
  { id: '3', name: 'Point d\'accès WiFi',        type: 'wifi',    status: 'warning', ip: '192.168.1.20', uptime: '—', load: 0 },
  { id: '4', name: 'Stockage NAS',              type: 'storage', status: 'online',  ip: '192.168.1.30', uptime: '—', load: 0 },
  { id: '5', name: 'Serveur Base de Données',   type: 'server',  status: 'online',  ip: '192.168.1.11', uptime: '—', load: 0 },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function timeLabel(): string {
  const now = new Date();
  return `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
}

function formatUptime(seconds: number): string {
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (d > 0) return `${d}j ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

// ─── Composant principal ───────────────────────────────────────────────────────
export function DashboardPage() {
  const navigate = useNavigate();

  // Métriques réseau
  const [networkData,      setNetworkData]      = useState<NetworkData[]>([]);
  const [bandwidth,        setBandwidth]        = useState(0);
  const [latency,          setLatency]          = useState(0);
  const [packetLoss,       setPacketLoss]       = useState(0);
  const [activeDevices,    setActiveDevices]    = useState(0);
  const [wifiInfo,         setWifiInfo]         = useState<WifiInfo | null>(null);
  const [systemInfo,       setSystemInfo]       = useState<SystemInfo | null>(null);

  // Historiques pour les dialogues détaillés
  const [latencyHistory,    setLatencyHistory]    = useState<{ time: string; value: number }[]>([]);
  const [packetLossHistory, setPacketLossHistory] = useState<{ time: string; value: number }[]>([]);

  // UI state
  const [devices,          setDevices]          = useState<Device[]>(initialDevices);
  const [alerts,           setAlerts]           = useState<Alert[]>([]);
  const [lastUpdate,       setLastUpdate]       = useState<Date | null>(null);
  const [apiError,         setApiError]         = useState<string | null>(null);
  const [isLoading,        setIsLoading]        = useState(true);
  const [selectedMetric,   setSelectedMetric]   = useState<'latency' | 'packetLoss' | null>(null);

  // ─── Fonction de fetch ─────────────────────────────────────────────────────
  const fetchMetrics = useCallback(async () => {
    try {
      const res = await fetch(API_URL, { signal: AbortSignal.timeout(8000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      const t = timeLabel();

      // ── Bande passante ──
      setBandwidth(data.bandwidth?.download ?? 0);

      // ── Latence ──
      const lat = data.latency ?? 0;
      setLatency(lat);

      // ── Perte de paquets ──
      const pl = data.packetLoss ?? 0;
      setPacketLoss(pl);

      // ── Appareils ──
      setActiveDevices(data.activeDevices ?? 0);

      // ── Infos WiFi ──
      setWifiInfo(data.wifi ?? null);

      // ── Infos système ──
      const sys: SystemInfo = data.system;
      setSystemInfo(sys);

      // ── Graphique trafic réseau (sliding window 30 points) ──
      setNetworkData(prev => {
        const next = [...prev, {
          time: t,
          upload: data.bandwidth?.upload ?? 0,
          download: data.bandwidth?.download ?? 0,
        }];
        return next.slice(-30);
      });

      // ── Historiques ──
      setLatencyHistory(prev => [...prev, { time: t, value: lat }].slice(-30));
      setPacketLossHistory(prev => [...prev, { time: t, value: pl }].slice(-30));

      // ── Charge des devices (simulée à partir du CPU système) ──
      if (sys) {
        setDevices(prev => prev.map(d => ({
          ...d,
          uptime: formatUptime(sys.uptimeSeconds),
          load: d.type === 'server'
            ? Math.min(100, sys.cpuPercent + Math.round((Math.random() - 0.5) * 10))
            : d.load,
        })));
      }

      // ── Alertes automatiques ──
      setAlerts(prev => {
        let next = [...prev];

        // Alerte latence
        const latAlert = { id: 'auto-latency', type: 'critical' as const, title: 'Latence élevée détectée', message: `Latence actuelle : ${lat.toFixed(0)} ms (seuil : 100 ms)`, timestamp: 'À l\'instant' };
        if (lat > 100) {
          if (!next.find(a => a.id === 'auto-latency')) next = [latAlert, ...next];
        } else {
          next = next.filter(a => a.id !== 'auto-latency');
        }

        // Alerte perte de paquets
        const plAlert = { id: 'auto-packetloss', type: 'warning' as const, title: 'Perte de paquets détectée', message: `Taux actuel : ${pl.toFixed(1)}% (seuil : 5%)`, timestamp: 'À l\'instant' };
        if (pl > 5) {
          if (!next.find(a => a.id === 'auto-packetloss')) next = [plAlert, ...next];
        } else {
          next = next.filter(a => a.id !== 'auto-packetloss');
        }

        // Alerte CPU
        if (sys?.cpuPercent > 85) {
          const cpuAlert = { id: 'auto-cpu', type: 'warning' as const, title: 'Charge CPU élevée', message: `CPU à ${sys.cpuPercent}% sur ${sys.hostname}`, timestamp: 'À l\'instant' };
          if (!next.find(a => a.id === 'auto-cpu')) next = [cpuAlert, ...next];
        } else {
          next = next.filter(a => a.id !== 'auto-cpu');
        }

        // Alerte RAM
        if (sys?.memPercent > 90) {
          const ramAlert = { id: 'auto-ram', type: 'critical' as const, title: 'Mémoire RAM critique', message: `${sys.memUsedGB} Go / ${sys.memTotalGB} Go utilisés (${sys.memPercent}%)`, timestamp: 'À l\'instant' };
          if (!next.find(a => a.id === 'auto-ram')) next = [ramAlert, ...next];
        } else {
          next = next.filter(a => a.id !== 'auto-ram');
        }

        // Alerte WiFi signal faible
        if (data.wifi?.connected && data.wifi?.signalPercent && data.wifi.signalPercent < 30) {
          const wifiAlert = { id: 'auto-wifi', type: 'warning' as const, title: 'Signal WiFi faible', message: `Signal : ${data.wifi.signalPercent}% sur "${data.wifi.ssid}"`, timestamp: 'À l\'instant', device: data.wifi.ssid };
          if (!next.find(a => a.id === 'auto-wifi')) next = [wifiAlert, ...next];
        } else {
          next = next.filter(a => a.id !== 'auto-wifi');
        }

        return next.slice(0, 10); // max 10 alertes
      });

      setApiError(null);
      setLastUpdate(new Date());
      setIsLoading(false);

    } catch (err: any) {
      setApiError('Impossible de joindre le serveur API. Assurez-vous que node server.js est lancé.');
      setIsLoading(false);
      console.error('[fetchMetrics]', err.message);
    }
  }, []);

  // ─── Polling ───────────────────────────────────────────────────────────────
  useEffect(() => {
    fetchMetrics();
    const interval = setInterval(fetchMetrics, REFRESH_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchMetrics]);

  // ─── Handlers ──────────────────────────────────────────────────────────────
  const handleDismissAlert = (id: string) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
  };

  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated');
    navigate('/');
  };

  // ─── Status global ─────────────────────────────────────────────────────────
  const networkStatus = alerts.some(a => a.type === 'critical') ? 'critical'
                      : alerts.some(a => a.type === 'warning')  ? 'warning'
                      : 'normal';

  const statusColors = { normal: 'bg-supptic-green', warning: 'bg-yellow-500', critical: 'bg-red-500' };
  const statusLabels = { normal: 'Réseau opérationnel', warning: 'Attention requise', critical: 'Problème critique' };

  // ─── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-background">

      {/* ── Header ── */}
      <header className="border-b bg-card shadow-sm sticky top-0 z-10">
        <div className="max-w-[1800px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-supptic-blue/10 flex items-center justify-center">
                <Activity className="w-6 h-6 text-supptic-blue" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-supptic-blue">Supervision Réseau SUPPTIC</h1>
                <p className="text-sm text-muted-foreground">
                  {systemInfo ? `${systemInfo.hostname} · Windows 11 Pro` : 'Surveillance en temps réel'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Infos WiFi dans le header */}
              {wifiInfo?.connected && wifiInfo.ssid && (
                <Badge variant="outline" className="gap-2 text-xs">
                  <Wifi className="w-3 h-3" />
                  {wifiInfo.ssid}
                  {wifiInfo.signalPercent != null && (
                    <span className={wifiInfo.signalPercent > 60 ? 'text-supptic-green' : 'text-yellow-500'}>
                      {wifiInfo.signalPercent}%
                    </span>
                  )}
                </Badge>
              )}

              <div className="text-right">
                <p className="text-xs text-muted-foreground">Dernière mise à jour</p>
                <p className="text-sm font-medium">
                  {lastUpdate ? lastUpdate.toLocaleTimeString('fr-FR') : '—'}
                </p>
              </div>

              <Badge className={`${statusColors[networkStatus]} text-white gap-2`}>
                <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                {statusLabels[networkStatus]}
              </Badge>

              <Button variant="outline" size="sm" onClick={fetchMetrics} className="gap-2">
                <RefreshCw className="w-4 h-4" />
                Actualiser
              </Button>

              <Button variant="outline" size="sm" onClick={handleLogout} className="gap-2">
                <LogOut className="w-4 h-4" />
                Déconnexion
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* ── Bannière erreur API ── */}
      {apiError && (
        <div className="bg-red-50 border-b border-red-200 px-6 py-3 text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{apiError}</span>
          <code className="ml-2 bg-red-100 px-2 py-0.5 rounded text-xs font-mono">
            node server.js
          </code>
        </div>
      )}

      {/* ── Contenu principal ── */}
      <main className="max-w-[1800px] mx-auto px-6 py-6 space-y-6">

        {/* ── Métriques réseau ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Bande passante ↓"
            value={bandwidth.toFixed(2)}
            unit="Mbps"
            icon={TrendingUp}
            status={bandwidth > 100 ? 'warning' : 'normal'}
            subtitle={`Upload : ${networkData.at(-1)?.upload?.toFixed(2) ?? '0'} Mbps`}
          />
          <MetricCard
            title="Latence"
            value={isLoading ? '…' : latency.toFixed(0)}
            unit="ms"
            icon={Zap}
            status={latency > 100 ? 'critical' : latency > 50 ? 'warning' : 'normal'}
            subtitle="Ping vers 8.8.8.8"
            onClick={() => setSelectedMetric('latency')}
            clickable
          />
          <MetricCard
            title="Perte de paquets"
            value={isLoading ? '…' : packetLoss.toFixed(1)}
            unit="%"
            icon={AlertCircle}
            status={packetLoss > 5 ? 'critical' : packetLoss > 1 ? 'warning' : 'normal'}
            subtitle="Fiabilité de la connexion"
            onClick={() => setSelectedMetric('packetLoss')}
            clickable
          />
          <MetricCard
            title="Appareils détectés"
            value={activeDevices.toString()}
            icon={Wifi}
            status="normal"
            subtitle="Table ARP locale"
          />
        </div>

        {/* ── Métriques système ── */}
        {systemInfo && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <MetricCard
              title="CPU"
              value={systemInfo.cpuPercent.toString()}
              unit="%"
              icon={Cpu}
              status={systemInfo.cpuPercent > 85 ? 'critical' : systemInfo.cpuPercent > 65 ? 'warning' : 'normal'}
              subtitle="Charge processeur"
            />
            <MetricCard
              title="RAM utilisée"
              value={systemInfo.memUsedGB.toFixed(1)}
              unit="Go"
              icon={MemoryStick}
              status={systemInfo.memPercent > 90 ? 'critical' : systemInfo.memPercent > 75 ? 'warning' : 'normal'}
              subtitle={`${systemInfo.memPercent}% de ${systemInfo.memTotalGB} Go`}
            />
            {wifiInfo?.connected && (
              <>
                <MetricCard
                  title="Signal WiFi"
                  value={wifiInfo.signalPercent?.toString() ?? '—'}
                  unit="%"
                  icon={Signal}
                  status={(wifiInfo.signalPercent ?? 0) < 30 ? 'critical' : (wifiInfo.signalPercent ?? 0) < 50 ? 'warning' : 'normal'}
                  subtitle={wifiInfo.ssid ?? ''}
                />
                <MetricCard
                  title="Débit WiFi max"
                  value={wifiInfo.receivedRateMbps?.toFixed(0) ?? '—'}
                  unit="Mbps"
                  icon={Wifi}
                  status="normal"
                  subtitle={`Canal ${wifiInfo.channel ?? '?'} · ${wifiInfo.radioType ?? ''}`}
                />
              </>
            )}
          </div>
        )}

        {/* ── Graphique trafic + Jauge ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <NetworkChart
              data={networkData}
              title="Trafic réseau en temps réel"
            />
          </div>
          <PerformanceGauge
            title="Latence actuelle"
            value={latency}
            max={150}
            unit="ms"
            status={latency > 100 ? 'critical' : latency > 50 ? 'warning' : 'normal'}
          />
        </div>

        {/* ── Carte WiFi détaillée + Appareils + Alertes ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {wifiInfo && (
            <WifiInfoCard wifi={wifiInfo} />
          )}
          <div className={wifiInfo ? 'lg:col-span-1' : 'lg:col-span-2'}>
            <DeviceStatus devices={devices} />
          </div>
          <AlertsPanel alerts={alerts} onDismiss={handleDismissAlert} />
        </div>

      </main>

      {/* ── Dialogue détails métriques ── */}
      {selectedMetric && (
        <MetricDetailsDialog
          open={!!selectedMetric}
          onOpenChange={(open) => !open && setSelectedMetric(null)}
          metric={selectedMetric}
          currentValue={selectedMetric === 'latency' ? latency : packetLoss}
          history={selectedMetric === 'latency' ? latencyHistory : packetLossHistory}
        />
      )}
    </div>
  );
}
