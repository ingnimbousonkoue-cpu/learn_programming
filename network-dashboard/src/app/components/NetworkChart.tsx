import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Card } from './ui/card';

interface NetworkChartProps {
  data: Array<{
    time: string;
    upload: number;
    download: number;
  }>;
  title: string;
}

export function NetworkChart({ data, title }: NetworkChartProps) {
  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">{title}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis 
            dataKey="time" 
            stroke="#6b7280"
            tick={{ fill: '#6b7280' }}
          />
          <YAxis 
            stroke="#6b7280"
            tick={{ fill: '#6b7280' }}
            label={{ value: 'Mbps', angle: -90, position: 'insideLeft', fill: '#6b7280' }}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#ffffff', 
              border: '1px solid #e5e7eb',
              borderRadius: '8px'
            }}
            labelStyle={{ color: '#1f2937' }}
          />
          <Legend />
          <Line 
            type="monotone" 
            dataKey="download" 
            stroke="#2b4c8f" 
            strokeWidth={2}
            name="Téléchargement"
            dot={false}
          />
          <Line 
            type="monotone" 
            dataKey="upload" 
            stroke="#16a34a" 
            strokeWidth={2}
            name="Téléversement"
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
}