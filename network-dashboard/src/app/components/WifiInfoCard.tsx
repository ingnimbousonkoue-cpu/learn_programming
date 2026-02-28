import { Wifi, WifiOff, Radio, Lock, Hash, ArrowDown, ArrowUp } from 'lucide-react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';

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

interface WifiInfoCardProps {
  wifi: WifiInfo;
}

function SignalBar({ percent }: { percent: number }) {
  const bars = [25, 50, 75, 100];
  return (
    <div className="flex items-end gap-0.5 h-5">
      {bars.map((threshold, i) => (
        <div
          key={i}
          className="w-2 rounded-sm transition-all"
          style={{
            height: `${(i + 1) * 25}%`,
            backgroundColor: percent >= threshold
              ? percent > 60 ? '#16a34a' : percent > 30 ? '#f59e0b' : '#ef4444'
              : '#e5e7eb',
          }}
        />
      ))}
    </div>
  );
}

export function WifiInfoCard({ wifi }: WifiInfoCardProps) {
  if (!wifi.connected) {
    return (
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <WifiOff className="w-5 h-5 text-red-500" />
          <h3 className="text-lg font-semibold">Connexion WiFi</h3>
          <Badge variant="destructive">Déconnecté</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          {wifi.error ?? 'Aucun réseau WiFi détecté sur cette machine.'}
        </p>
      </Card>
    );
  }

  const signalColor =
    (wifi.signalPercent ?? 0) > 60 ? 'text-supptic-green' :
    (wifi.signalPercent ?? 0) > 30 ? 'text-yellow-500' : 'text-red-500';

  const rows: { label: string; value: string | number | null | undefined; icon: React.ReactNode }[] = [
    { label: 'SSID',            value: wifi.ssid,                                icon: <Wifi className="w-4 h-4" /> },
    { label: 'BSSID',           value: wifi.bssid,                               icon: <Radio className="w-4 h-4" /> },
    { label: 'Type radio',      value: wifi.radioType,                           icon: <Radio className="w-4 h-4" /> },
    { label: 'Canal',           value: wifi.channel != null ? `Canal ${wifi.channel}` : null, icon: <Hash className="w-4 h-4" /> },
    { label: 'Authentification',value: wifi.authentication,                      icon: <Lock className="w-4 h-4" /> },
    { label: 'Débit réception', value: wifi.receivedRateMbps != null ? `${wifi.receivedRateMbps} Mbps` : null, icon: <ArrowDown className="w-4 h-4" /> },
    { label: 'Débit émission',  value: wifi.transmitRateMbps != null ? `${wifi.transmitRateMbps} Mbps` : null, icon: <ArrowUp className="w-4 h-4" /> },
  ];

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <Wifi className="w-5 h-5 text-supptic-blue" />
          <h3 className="text-lg font-semibold">Réseau WiFi connecté</h3>
        </div>
        <Badge className="bg-supptic-green/10 text-supptic-green border-supptic-green/20">
          {wifi.state ?? 'Connecté'}
        </Badge>
      </div>

      {/* Signal visuel */}
      <div className="flex items-center justify-between p-4 rounded-lg bg-secondary/30 mb-4">
        <div>
          <p className="text-xs text-muted-foreground mb-1">Force du signal</p>
          <div className={`text-3xl font-bold ${signalColor}`}>
            {wifi.signalPercent != null ? `${wifi.signalPercent}%` : '—'}
          </div>
          {wifi.signalDbm != null && (
            <p className="text-xs text-muted-foreground mt-1">{wifi.signalDbm} dBm</p>
          )}
        </div>
        <SignalBar percent={wifi.signalPercent ?? 0} />
      </div>

      {/* Détails */}
      <div className="space-y-2">
        {rows.map(({ label, value, icon }) =>
          value != null ? (
            <div key={label} className="flex items-center justify-between py-1.5 border-b border-border/50 last:border-0">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="text-muted-foreground/60">{icon}</span>
                {label}
              </div>
              <span className="text-sm font-medium truncate max-w-[180px]">{value}</span>
            </div>
          ) : null
        )}
      </div>
    </Card>
  );
}
