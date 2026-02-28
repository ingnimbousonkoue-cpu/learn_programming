import { LucideIcon } from 'lucide-react';
import { Card } from './ui/card';

interface MetricCardProps {
  title: string;
  value: string;
  unit?: string;
  icon: LucideIcon;
  trend?: number;
  status?: 'normal' | 'warning' | 'critical';
  subtitle?: string;
  onClick?: () => void;
  clickable?: boolean;
}

export function MetricCard({
  title,
  value,
  unit,
  icon: Icon,
  trend,
  status = 'normal',
  subtitle,
  onClick,
  clickable = false,
}: MetricCardProps) {
  const statusColors = {
    normal:   'bg-supptic-green/10 text-supptic-green border-supptic-green/20',
    warning:  'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
    critical: 'bg-red-500/10 text-red-500 border-red-500/20',
  };

  const iconColors = {
    normal:   'text-supptic-green',
    warning:  'text-yellow-500',
    critical: 'text-red-500',
  };

  return (
    <Card
      className={`p-6 border-2 ${statusColors[status]} ${clickable ? 'cursor-pointer hover:shadow-lg transition-shadow' : ''}`}
      onClick={clickable ? onClick : undefined}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-muted-foreground mb-1">{title}</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-bold">{value}</h3>
            {unit && <span className="text-lg text-muted-foreground">{unit}</span>}
          </div>
          {subtitle && <p className="text-xs text-muted-foreground mt-2">{subtitle}</p>}
          {trend !== undefined && (
            <div className={`text-xs mt-2 ${trend >= 0 ? 'text-green-500' : 'text-red-500'}`}>
              {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}% vs dernière heure
            </div>
          )}
          {clickable && (
            <p className="text-xs text-supptic-blue mt-2 font-medium">Cliquez pour les détails →</p>
          )}
        </div>
        <div className={`p-3 rounded-lg ${statusColors[status]}`}>
          <Icon className={`w-6 h-6 ${iconColors[status]}`} />
        </div>
      </div>
    </Card>
  );
}
