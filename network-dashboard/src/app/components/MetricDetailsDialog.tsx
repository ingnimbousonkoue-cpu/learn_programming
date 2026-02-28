import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { Card } from './ui/card';
import { TrendingDown, TrendingUp, Activity } from 'lucide-react';

interface MetricDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  metric: 'latency' | 'packetLoss';
  currentValue: number;
  history: { time: string; value: number }[];
}

export function MetricDetailsDialog({
  open,
  onOpenChange,
  metric,
  currentValue,
  history
}: MetricDetailsDialogProps) {
  const metricConfig = {
    latency: {
      title: 'Latence réseau détaillée',
      description: 'Évolution de la latence sur les 30 dernières minutes',
      unit: 'ms',
      color: '#10b981',
      thresholds: {
        good: 50,
        warning: 100,
        critical: 150
      },
      stats: {
        min: Math.min(...history.map(h => h.value)),
        max: Math.max(...history.map(h => h.value)),
        avg: history.reduce((sum, h) => sum + h.value, 0) / history.length
      }
    },
    packetLoss: {
      title: 'Perte de paquets détaillée',
      description: 'Évolution de la perte de paquets sur les 30 dernières minutes',
      unit: '%',
      color: '#f59e0b',
      thresholds: {
        good: 0.5,
        warning: 1,
        critical: 2
      },
      stats: {
        min: Math.min(...history.map(h => h.value)),
        max: Math.max(...history.map(h => h.value)),
        avg: history.reduce((sum, h) => sum + h.value, 0) / history.length
      }
    }
  };

  const config = metricConfig[metric];

  const getStatusColor = (value: number) => {
    if (value >= config.thresholds.critical) return '#ef4444';
    if (value >= config.thresholds.warning) return '#f59e0b';
    return '#10b981';
  };

  const trend = history.length > 1 
    ? ((history[history.length - 1].value - history[0].value) / history[0].value) * 100 
    : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2">
            <Activity className="w-6 h-6 text-supptic-blue" />
            {config.title}
          </DialogTitle>
          <DialogDescription>{config.description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Current Value Card */}
          <Card className="p-6 bg-gradient-to-br from-supptic-blue/5 to-supptic-green/5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Valeur actuelle</p>
                <p className="text-4xl font-bold" style={{ color: getStatusColor(currentValue) }}>
                  {metric === 'latency' 
                    ? currentValue.toFixed(0) 
                    : currentValue.toFixed(2)} 
                  <span className="text-xl ml-2">{config.unit}</span>
                </p>
              </div>
              <div className="flex items-center gap-2">
                {trend > 0 ? (
                  <TrendingUp className="w-6 h-6 text-red-500" />
                ) : (
                  <TrendingDown className="w-6 h-6 text-green-500" />
                )}
                <span className={trend > 0 ? 'text-red-500' : 'text-green-500'}>
                  {Math.abs(trend).toFixed(1)}%
                </span>
              </div>
            </div>
          </Card>

          {/* Statistics Cards */}
          <div className="grid grid-cols-3 gap-4">
            <Card className="p-4">
              <p className="text-sm text-muted-foreground mb-1">Minimum</p>
              <p className="text-2xl font-bold text-supptic-green">
                {metric === 'latency' 
                  ? config.stats.min.toFixed(0) 
                  : config.stats.min.toFixed(2)}
                <span className="text-sm ml-1">{config.unit}</span>
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-sm text-muted-foreground mb-1">Moyenne</p>
              <p className="text-2xl font-bold text-supptic-blue">
                {metric === 'latency' 
                  ? config.stats.avg.toFixed(0) 
                  : config.stats.avg.toFixed(2)}
                <span className="text-sm ml-1">{config.unit}</span>
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-sm text-muted-foreground mb-1">Maximum</p>
              <p className="text-2xl font-bold text-orange-500">
                {metric === 'latency' 
                  ? config.stats.max.toFixed(0) 
                  : config.stats.max.toFixed(2)}
                <span className="text-sm ml-1">{config.unit}</span>
              </p>
            </Card>
          </div>

          {/* Chart */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Historique détaillé</h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={history}>
                <defs>
                  <linearGradient id={`color${metric}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={config.color} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={config.color} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis 
                  dataKey="time" 
                  stroke="#6b7280"
                  tick={{ fontSize: 12 }}
                  interval="preserveStartEnd"
                />
                <YAxis 
                  stroke="#6b7280"
                  tick={{ fontSize: 12 }}
                  label={{ 
                    value: config.unit, 
                    angle: -90, 
                    position: 'insideLeft',
                    style: { fontSize: 12 }
                  }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    padding: '8px 12px'
                  }}
                  formatter={(value: number) => [
                    `${metric === 'latency' ? value.toFixed(0) : value.toFixed(2)} ${config.unit}`,
                    metric === 'latency' ? 'Latence' : 'Perte de paquets'
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={config.color}
                  strokeWidth={2}
                  fill={`url(#color${metric})`}
                />
              </AreaChart>
            </ResponsiveContainer>
          </Card>

          {/* Thresholds Info */}
          <Card className="p-6 bg-muted/50">
            <h3 className="text-lg font-semibold mb-4">Seuils de surveillance</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full bg-supptic-green" />
                <span className="text-sm">
                  Normal : &lt; {config.thresholds.good} {config.unit}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full bg-yellow-500" />
                <span className="text-sm">
                  Avertissement : {config.thresholds.good} - {config.thresholds.warning} {config.unit}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full bg-red-500" />
                <span className="text-sm">
                  Critique : &gt; {config.thresholds.warning} {config.unit}
                </span>
              </div>
            </div>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}
