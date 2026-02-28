import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { Card } from './ui/card';

interface PerformanceGaugeProps {
  title: string;
  value: number;
  max: number;
  unit: string;
  status?: 'normal' | 'warning' | 'critical';
}

export function PerformanceGauge({ title, value, max, unit, status = 'normal' }: PerformanceGaugeProps) {
  const percentage = Math.min((value / max) * 100, 100);
  
  const data = [
    { name: 'value', value: percentage },
    { name: 'empty', value: 100 - percentage }
  ];

  const statusColors = {
    normal: '#16a34a',
    warning: '#F59E0B',
    critical: '#EF4444'
  };

  const color = statusColors[status];

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">{title}</h3>
      <div className="relative">
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              startAngle={180}
              endAngle={0}
              innerRadius={60}
              outerRadius={80}
              dataKey="value"
              stroke="none"
            >
              <Cell fill={color} />
              <Cell fill="#e5e7eb" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-4xl font-bold" style={{ color }}>{value}</div>
          <div className="text-sm text-muted-foreground">{unit}</div>
        </div>
      </div>
      <div className="mt-4 flex justify-between items-center text-sm">
        <span className="text-muted-foreground">Min: 0 {unit}</span>
        <span className="text-muted-foreground">Max: {max} {unit}</span>
      </div>
    </Card>
  );
}