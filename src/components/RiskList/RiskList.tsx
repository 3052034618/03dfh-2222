import { useState } from 'react';
import {
  AlertTriangle,
  Clock,
  ThermometerSun,
  WifiOff,
  Activity,
  Check,
  X,
  ChevronDown,
  ChevronUp,
  MessageSquare,
} from 'lucide-react';
import type { RiskPoint } from '@/types';
import { formatDuration, getRiskTypeColor, getStatusColor } from '@/utils';

interface RiskListProps {
  risks: RiskPoint[];
  selectedRiskId?: string;
  onRiskClick?: (risk: RiskPoint) => void;
  onUpdateRisk?: (riskId: string, updates: Partial<RiskPoint>) => void;
}

const riskIconMap: Record<string, any> = {
  precool_fail: ThermometerSun,
  unload_wait: Clock,
  data_gap: WifiOff,
  over_temp: AlertTriangle,
  fluctuation: Activity,
};

export default function RiskList({ risks, selectedRiskId, onRiskClick, onUpdateRisk }: RiskListProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>('all');
  
  const filteredRisks = filter === 'all' 
    ? risks 
    : risks.filter(r => r.status === filter);
  
  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };
  
  const handleConfirm = (risk: RiskPoint, isQualified: boolean) => {
    if (onUpdateRisk) {
      onUpdateRisk(risk.id, {
        status: '已确认',
        judgeResult: isQualified ? '合格' : '不合格',
      });
    }
  };
  
  const handleDismiss = (risk: RiskPoint) => {
    if (onUpdateRisk) {
      onUpdateRisk(risk.id, {
        status: '已忽略',
        judgeResult: undefined,
      });
    }
  };
  
  const stats = {
    total: risks.length,
    suspected: risks.filter(r => r.status === '疑似').length,
    confirmed: risks.filter(r => r.status === '已确认').length,
    dismissed: risks.filter(r => r.status === '已忽略').length,
  };
  
  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-gray-200 bg-gray-50">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">风险点列表</h3>
        <div className="flex gap-2 mb-3">
          {[
            { key: 'all', label: '全部', count: stats.total },
            { key: '疑似', label: '疑似', count: stats.suspected },
            { key: '已确认', label: '已确认', count: stats.confirmed },
            { key: '已忽略', label: '已忽略', count: stats.dismissed },
          ].map(item => (
            <button
              key={item.key}
              onClick={() => setFilter(item.key)}
              className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
                filter === item.key
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              {item.label}
              <span className="ml-1 opacity-75">({item.count})</span>
            </button>
          ))}
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto">
        {filteredRisks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-gray-400">
            <AlertTriangle className="w-8 h-8 mb-2" />
            <p className="text-sm">暂无风险点</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredRisks.map(risk => {
              const Icon = riskIconMap[risk.type] || AlertTriangle;
              const isExpanded = expandedId === risk.id;
              const isSelected = selectedRiskId === risk.id;
              const typeColor = getRiskTypeColor(risk.type);
              const statusColor = getStatusColor(risk.status);
              
              return (
                <div
                  key={risk.id}
                  className={`cursor-pointer transition-colors ${
                    isSelected ? 'bg-primary-50' : 'hover:bg-gray-50'
                  }`}
                  onClick={() => {
                    onRiskClick?.(risk);
                  }}
                >
                  <div
                    className="p-4"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleExpand(risk.id);
                    }}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${typeColor.split(' ')[1]}`}>
                        <Icon className={`w-4 h-4 ${typeColor.split(' ')[0]}`} />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-medium text-gray-900">{risk.typeName}</span>
                          <span className={`status-badge ${statusColor}`}>
                            {risk.status}
                          </span>
                          {risk.judgeResult && (
                            <span className={`status-badge ${
                              risk.judgeResult === '合格' 
                                ? 'text-green-600 bg-green-50 border-green-200'
                                : 'text-red-600 bg-red-50 border-red-200'
                            }`}>
                              {risk.judgeResult}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 mb-2 line-clamp-2">{risk.description}</p>
                        <div className="flex items-center gap-4 text-xs text-gray-400">
                          <span>时长: {formatDuration(risk.durationMinutes)}</span>
                          {risk.maxTemp !== undefined && (
                            <span>最高: {risk.maxTemp.toFixed(1)}℃</span>
                          )}
                          {risk.minTemp !== undefined && (
                            <span>最低: {risk.minTemp.toFixed(1)}℃</span>
                          )}
                        </div>
                      </div>
                      
                      <button className="flex-shrink-0 p-1 text-gray-400 hover:text-gray-600">
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  
                  {isExpanded && (
                    <div className="px-4 pb-4 pl-15">
                      <div className="bg-gray-50 rounded-lg p-3 space-y-3">
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="text-gray-500">开始时间：</span>
                            <span className="text-gray-700">{risk.startTime}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">结束时间：</span>
                            <span className="text-gray-700">{risk.endTime}</span>
                          </div>
                        </div>
                        
                        {risk.auditOpinion && (
                          <div className="flex items-start gap-2">
                            <MessageSquare className="w-3.5 h-3.5 text-gray-400 mt-0.5" />
                            <div className="flex-1">
                              <p className="text-xs text-gray-500 mb-1">稽核意见</p>
                              <p className="text-xs text-gray-700">{risk.auditOpinion}</p>
                            </div>
                          </div>
                        )}
                        
                        {risk.status === '疑似' && (
                          <div className="flex gap-2 pt-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleConfirm(risk, true);
                              }}
                              className="flex-1 flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-medium text-green-700 bg-green-50 rounded hover:bg-green-100 transition-colors"
                            >
                              <Check className="w-3.5 h-3.5" />
                              判定合格
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleConfirm(risk, false);
                              }}
                              className="flex-1 flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-medium text-red-700 bg-red-50 rounded hover:bg-red-100 transition-colors"
                            >
                              <X className="w-3.5 h-3.5" />
                              判定不合格
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDismiss(risk);
                              }}
                              className="px-3 py-1.5 text-xs font-medium text-gray-600 bg-white border border-gray-200 rounded hover:bg-gray-50 transition-colors"
                            >
                              忽略
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
