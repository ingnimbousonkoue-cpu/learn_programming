import { Server, Router, Wifi, HardDrive, Activity } from 'lucide-react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';

interface Device {
  id: string;
  name: string;
  type: 'server' | 'router' | 'wifi' | 'storage';
  status: 'online' | 'warning' | 'offline';
  ip: string;
  uptime: string;
  load?: number;
}

interface DeviceStatusProps {
  devices: Device[];
}

const deviceIcons = {
  server: Server,
  router: Router,
  wifi: Wifi,
  storage: HardDrive
};

const statusConfig = {
  online: { label: 'En ligne', color: 'bg-supptic-green' },
  warning: { label: 'Attention', color: 'bg-yellow-500' },
  offline: { label: 'Hors ligne', color: 'bg-red-500' }
};

export function DeviceStatus({ devices }: DeviceStatusProps) {
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">État des équipements</h3>
        <Badge variant="outline" className="gap-1">
          <Activity className="w-3 h-3" />
          {devices.filter(d => d.status === 'online').length}/{devices.length} actifs
        </Badge>
      </div>
      <div className="space-y-3">
        {devices.map((device) => {
          const Icon = deviceIcons[device.type];
          const statusInfo = statusConfig[device.status];
          
          return (
            <div 
              key={device.id}
              className="flex items-center justify-between p-4 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium">{device.name}</h4>
                    <div className={`w-2 h-2 rounded-full ${statusInfo.color}`} />
                  </div>
                  <p className="text-sm text-muted-foreground">{device.ip}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium">{statusInfo.label}</p>
                <p className="text-xs text-muted-foreground">Uptime: {device.uptime}</p>
                {device.load !== undefined && (
                  <p className="text-xs text-muted-foreground">Charge: {device.load}%</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}