import { useMemo, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Scatter,
  ZAxis,
} from 'recharts';
import type { TempPoint, RiskPoint, Waybill } from '@/types';

interface TempChartProps {
  tempData: TempPoint[];
  waybill: Waybill;
  risks: RiskPoint[];
  selectedRiskId?: string;
  onRiskClick?: (risk: RiskPoint) => void;
}

function formatTime(timeStr: string): string {
  const parts = timeStr.split(' ');
  if (parts.length === 2) {
    return parts[1];
  }
  return timeStr;
}

export default function TempChart({ tempData, waybill, risks, selectedRiskId, onRiskClick }: TempChartProps) {
  const [hoveredRisk, setHoveredRisk] = useState<string | null>(null);
  
  const chartData = useMemo(() => {
    return tempData.map(p => ({
      ...p,
      timeLabel: formatTime(p.time),
      risk: null as RiskPoint | null,
    }));
  }, [tempData]);
  
  const riskScatterData = useMemo(() => {
    const data: { time: string; temperature: number; riskId: string; type: string }[] = [];
    
    risks.forEach(risk => {
      const startPoint = tempData.find(p => p.time === risk.startTime);
      if (startPoint) {
        data.push({
          time: startPoint.time,
          temperature: startPoint.temperature,
          riskId: risk.id,
          type: risk.type,
        });
      }
      
      const midTime = new Date(new Date(risk.startTime).getTime() + risk.durationMinutes * 30000);
      const midPoint = tempData.find(p => 
        Math.abs(new Date(p.time).getTime() - midTime.getTime()) < 5 * 60 * 1000
      );
      if (midPoint && !data.find(d => d.riskId === risk.id && d.time === midPoint.time)) {
        data.push({
          time: midPoint.time,
          temperature: midPoint.temperature,
          riskId: risk.id,
          type: risk.type,
        });
      }
      
      const endPoint = tempData.find(p => p.time === risk.endTime);
      if (endPoint && !data.find(d => d.riskId === risk.id && d.time === endPoint.time)) {
        data.push({
          time: endPoint.time,
          temperature: endPoint.temperature,
          riskId: risk.id,
          type: risk.type,
        });
      }
    });
    
    return data;
  }, [risks, tempData]);
  
  const getRiskColor = (type: string, isSelected: boolean, isHovered: boolean) => {
    if (isSelected || isHovered) {
      switch (type) {
        case 'over_temp': return '#dc2626';
        case 'precool_fail': return '#f97316';
        case 'unload_wait': return '#f59e0b';
        case 'data_gap': return '#9333ea';
        case 'fluctuation': return '#2563eb';
        default: return '#dc2626';
      }
    }
    return '#dc2626';
  };
  
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200">
          <p className="text-sm text-gray-600 mb-1">{data.time}</p>
          <p className="text-lg font-semibold text-gray-900">
            <span className="text-primary-600">{data.temperature.toFixed(1)}℃</span>
          </p>
          {data.humidity && (
            <p className="text-sm text-gray-500">湿度: {data.humidity}%</p>
          )}
        </div>
      );
    }
    return null;
  };
  
  const yDomain = useMemo(() => {
    const temps = tempData.map(p => p.temperature);
    const min = Math.min(...temps, waybill.tempMin);
    const max = Math.max(...temps, waybill.tempMax);
    const padding = (max - min) * 0.1;
    return [min - padding, max + padding];
  }, [tempData, waybill.tempMin, waybill.tempMax]);
  
  return (
    <div className="w-full h-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={chartData}
          margin={{ top: 20, right: 30, left: 10, bottom: 30 }}
        >
          <defs>
            <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
          </defs>
          
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          
          <XAxis
            dataKey="timeLabel"
            tick={{ fontSize: 11, fill: '#6b7280' }}
            tickLine={false}
            axisLine={{ stroke: '#d1d5db' }}
            interval={Math.floor(chartData.length / 6)}
          />
          
          <YAxis
            domain={yDomain}
            tick={{ fontSize: 11, fill: '#6b7280' }}
            tickLine={false}
            axisLine={{ stroke: '#d1d5db' }}
            tickFormatter={(value) => `${value}℃`}
            width={50}
          />
          
          <ZAxis range={[60, 60]} />
          
          <Tooltip content={<CustomTooltip />} />
          
          <ReferenceLine
            y={waybill.tempMax}
            stroke="#dc2626"
            strokeDasharray="5 5"
            strokeWidth={1.5}
            label={{
              value: `上限 ${waybill.tempMax}℃`,
              position: 'right',
              fill: '#dc2626',
              fontSize: 11,
            }}
          />
          
          <ReferenceLine
            y={waybill.tempMin}
            stroke="#2563eb"
            strokeDasharray="5 5"
            strokeWidth={1.5}
            label={{
              value: `下限 ${waybill.tempMin}℃`,
              position: 'right',
              fill: '#2563eb',
              fontSize: 11,
            }}
          />
          
          <Line
            type="monotone"
            dataKey="temperature"
            stroke="#2563eb"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 5, fill: '#2563eb', stroke: '#fff', strokeWidth: 2 }}
          />
          
          <Scatter
            data={riskScatterData}
            dataKey="temperature"
            shape={(props: any) => {
              const { cx, cy, payload } = props;
              const isSelected = payload.riskId === selectedRiskId;
              const isHovered = payload.riskId === hoveredRisk;
              const color = getRiskColor(payload.type, isSelected, isHovered);
              const size = isSelected || isHovered ? 10 : 7;
              
              return (
                <circle
                  cx={cx}
                  cy={cy}
                  r={size}
                  fill={color}
                  stroke="white"
                  strokeWidth={2}
                  className="cursor-pointer transition-all duration-150"
                  onClick={() => {
                    const risk = risks.find(r => r.id === payload.riskId);
                    if (risk && onRiskClick) {
                      onRiskClick(risk);
                    }
                  }}
                  onMouseEnter={() => setHoveredRisk(payload.riskId)}
                  onMouseLeave={() => setHoveredRisk(null)}
                />
              );
            }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
