'use client';

import { SimulationResult } from '../../../shared/types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface SimulationChartProps {
  result: SimulationResult;
}

export function SimulationChart({ result }: SimulationChartProps) {
  const data = result.series.p50.map((value, index) => ({
    month: index,
    year: Math.floor(index / 12),
    p10: result.series.p10[index],
    p50: value,
    p90: result.series.p90[index],
  }));

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatTooltip = (value: number, name: string) => {
    return [formatCurrency(value), name];
  };

  return (
    <div className="w-full h-96">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="year" 
            label={{ value: 'Years', position: 'insideBottom', offset: -10 }}
          />
          <YAxis 
            tickFormatter={formatCurrency}
            label={{ value: 'Net Worth', angle: -90, position: 'insideLeft' }}
          />
          <Tooltip 
            formatter={formatTooltip}
            labelFormatter={(label) => `Year ${label}`}
          />
          <Legend />
          <Line 
            type="monotone" 
            dataKey="p10" 
            stroke="#ef4444" 
            strokeWidth={2}
            name="10th Percentile"
            dot={false}
          />
          <Line 
            type="monotone" 
            dataKey="p50" 
            stroke="#3b82f6" 
            strokeWidth={3}
            name="Median"
            dot={false}
          />
          <Line 
            type="monotone" 
            dataKey="p90" 
            stroke="#10b981" 
            strokeWidth={2}
            name="90th Percentile"
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

