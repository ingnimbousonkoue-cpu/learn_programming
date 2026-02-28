import { AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';

interface Alert {
  id: string;
  type: 'critical' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: string;
  device?: string;
}

interface AlertsPanelProps {
  alerts: Alert[];
  onDismiss?: (id: string) => void;
}

const alertConfig = {
  critical: {
    icon: AlertCircle,
    color: 'text-red-500',
    bgColor: 'bg-red-500/10',
    borderColor: 'border-red-500/20'
  },
  warning: {
    icon: AlertTriangle,
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-500/10',
    borderColor: 'border-yellow-500/20'
  },
  info: {
    icon: Info,
    color: 'text-supptic-blue',
    bgColor: 'bg-supptic-blue/10',
    borderColor: 'border-supptic-blue/20'
  }
};

export function AlertsPanel({ alerts, onDismiss }: AlertsPanelProps) {
  const criticalCount = alerts.filter(a => a.type === 'critical').length;
  const warningCount = alerts.filter(a => a.type === 'warning').length;

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Alertes & Événements</h3>
        <div className="flex gap-2">
          {criticalCount > 0 && (
            <Badge variant="destructive">{criticalCount} critique(s)</Badge>
          )}
          {warningCount > 0 && (
            <Badge className="bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500/30">
              {warningCount} attention
            </Badge>
          )}
        </div>
      </div>
      <div className="space-y-3 max-h-[400px] overflow-y-auto">
        {alerts.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Info className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>Aucune alerte active</p>
          </div>
        ) : (
          alerts.map((alert) => {
            const config = alertConfig[alert.type];
            const Icon = config.icon;
            
            return (
              <div 
                key={alert.id}
                className={`p-4 rounded-lg border-2 ${config.bgColor} ${config.borderColor}`}
              >
                <div className="flex items-start gap-3">
                  <Icon className={`w-5 h-5 mt-0.5 ${config.color}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-medium">{alert.title}</h4>
                      {onDismiss && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0"
                          onClick={() => onDismiss(alert.id)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{alert.message}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                      <span>{alert.timestamp}</span>
                      {alert.device && <span>• {alert.device}</span>}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </Card>
  );
}