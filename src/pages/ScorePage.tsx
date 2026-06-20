import { useEffect, useState, useMemo } from 'react';
import {
  BarChart3,
  Download,
  TrendingUp,
  TrendingDown,
  Award,
  Truck,
  AlertTriangle,
  MessageSquare,
  FileX,
  RefreshCw,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { exportCarrierScoresToExcel, getScoreColor, getScoreBgColor } from '@/utils';

export default function ScorePage() {
  const { carrierScores, loadCarrierScores, filterOptions } = useAppStore();
  const [selectedCarriers, setSelectedCarriers] = useState<string[]>([]);
  const [dateRange, setDateRange] = useState<[string, string]>(['', '']);
  
  useEffect(() => {
    loadCarrierScores();
  }, [loadCarrierScores]);
  
  const filteredScores = useMemo(() => {
    if (selectedCarriers.length === 0) return carrierScores;
    return carrierScores.filter(s => selectedCarriers.includes(s.carrier));
  }, [carrierScores, selectedCarriers]);
  
  const toggleCarrier = (carrier: string) => {
    setSelectedCarriers(prev =>
      prev.includes(carrier)
        ? prev.filter(c => c !== carrier)
        : [...prev, carrier]
    );
  };
  
  const handleExport = () => {
    exportCarrierScoresToExcel(filteredScores);
  };
  
  const stats = useMemo(() => {
    if (carrierScores.length === 0) return null;
    
    const avgScore = carrierScores.reduce((sum, s) => sum + s.totalScore, 0) / carrierScores.length;
    const totalWaybills = carrierScores.reduce((sum, s) => sum + s.totalWaybills, 0);
    const totalOverTemp = carrierScores.reduce((sum, s) => sum + s.overTempCount, 0);
    const avgDisputeRate = carrierScores.reduce((sum, s) => sum + s.disputeRate, 0) / carrierScores.length;
    
    return {
      avgScore: Math.round(avgScore * 10) / 10,
      totalWaybills,
      totalOverTemp,
      avgDisputeRate: Math.round(avgDisputeRate * 10) / 10,
    };
  }, [carrierScores]);
  
  const maxScore = Math.max(...carrierScores.map(s => s.totalScore), 100);
  const minScore = Math.min(...carrierScores.map(s => s.totalScore), 0);
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">承运商评分</h1>
          <p className="text-sm text-gray-500 mt-1">多维度承运商服务质量对比，支持导出用于采购和物流管理决策</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            className="btn-secondary flex items-center gap-2"
            onClick={loadCarrierScores}
          >
            <RefreshCw className="w-4 h-4" />
            刷新数据
          </button>
          <button
            className="btn-primary flex items-center gap-2"
            onClick={handleExport}
          >
            <Download className="w-4 h-4" />
            导出报表
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-4 gap-4">
        <div className="card p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">平均综合得分</p>
              <p className={`text-3xl font-bold ${getScoreColor(stats?.avgScore || 0)}`}>
                {stats?.avgScore || '--'}
                <span className="text-sm font-normal text-gray-400 ml-1">分</span>
              </p>
            </div>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${getScoreBgColor(stats?.avgScore || 0)}`}>
              <Award className={`w-6 h-6 ${getScoreColor(stats?.avgScore || 0)}`} />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1 text-xs">
            <TrendingUp className="w-3.5 h-3.5 text-green-500" />
            <span className="text-green-600">较上月 +2.3分</span>
          </div>
        </div>
        
        <div className="card p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">运单总数</p>
              <p className="text-3xl font-bold text-gray-900">
                {stats?.totalWaybills || '--'}
                <span className="text-sm font-normal text-gray-400 ml-1">单</span>
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Truck className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1 text-xs">
            <span className="text-gray-500">覆盖 {carrierScores.length} 家承运商</span>
          </div>
        </div>
        
        <div className="card p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">超温总次数</p>
              <p className="text-3xl font-bold text-orange-600">
                {stats?.totalOverTemp || '--'}
                <span className="text-sm font-normal text-gray-400 ml-1">次</span>
              </p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-orange-600" />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1 text-xs">
            <TrendingDown className="w-3.5 h-3.5 text-green-500" />
            <span className="text-green-600">较上月 -12.5%</span>
          </div>
        </div>
        
        <div className="card p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">平均争议率</p>
              <p className="text-3xl font-bold text-red-600">
                {stats?.avgDisputeRate || '--'}
                <span className="text-sm font-normal text-gray-400 ml-1">%</span>
              </p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
              <FileX className="w-6 h-6 text-red-600" />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1 text-xs">
            <TrendingUp className="w-3.5 h-3.5 text-red-500" />
            <span className="text-red-600">较上月 +0.8%</span>
          </div>
        </div>
      </div>
      
      <div className="card p-5">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="w-4 h-4 text-gray-500" />
          <h3 className="text-sm font-semibold text-gray-900">筛选条件</h3>
        </div>
        
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="label-text">承运商</label>
            <div className="flex flex-wrap gap-2 mt-1">
              {filterOptions.carriers.map(carrier => (
                <button
                  key={carrier}
                  onClick={() => toggleCarrier(carrier)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                    selectedCarriers.includes(carrier) || selectedCarriers.length === 0
                      ? 'bg-primary-50 border-primary-200 text-primary-700'
                      : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {carrier}
                </button>
              ))}
              {selectedCarriers.length > 0 && (
                <button
                  onClick={() => setSelectedCarriers([])}
                  className="px-3 py-1.5 text-xs font-medium text-gray-500 hover:text-gray-700"
                >
                  全选
                </button>
              )}
            </div>
          </div>
          
          <div>
            <label className="label-text">统计周期</label>
            <div className="flex gap-2">
              <input
                type="date"
                className="select-field flex-1 text-xs"
                value={dateRange[0]}
                onChange={(e) => setDateRange([e.target.value, dateRange[1]])}
              />
              <input
                type="date"
                className="select-field flex-1 text-xs"
                value={dateRange[1]}
                onChange={(e) => setDateRange([dateRange[0], e.target.value])}
              />
            </div>
          </div>
        </div>
      </div>
      
      <div className="card overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-900">承运商评分对比表</h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="table-header">
              <tr>
                <th className="table-cell w-16">排名</th>
                <th className="table-cell">承运商</th>
                <th className="table-cell text-right">运单总数</th>
                <th className="table-cell text-right">超温次数</th>
                <th className="table-cell text-right">超温率</th>
                <th className="table-cell text-right">解释完整率</th>
                <th className="table-cell text-right">签收争议率</th>
                <th className="table-cell text-right">综合得分</th>
                <th className="table-cell w-32">得分分布</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredScores.map((score, idx) => (
                <tr
                  key={score.carrier}
                  className={`hover:bg-gray-50 ${idx % 2 === 1 ? 'bg-gray-50/50' : ''}`}
                >
                  <td className="table-cell">
                    <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-sm font-bold ${
                      score.rank === 1
                        ? 'bg-amber-100 text-amber-700'
                        : score.rank === 2
                        ? 'bg-gray-200 text-gray-700'
                        : score.rank === 3
                        ? 'bg-orange-100 text-orange-700'
                        : 'bg-gray-100 text-gray-600'
                    }`}>
                      {score.rank}
                    </span>
                  </td>
                  <td className="table-cell">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-navy-100 rounded-lg flex items-center justify-center">
                        <Truck className="w-4 h-4 text-navy-600" />
                      </div>
                      <span className="font-medium text-gray-900">{score.carrier}</span>
                    </div>
                  </td>
                  <td className="table-cell text-right font-mono">{score.totalWaybills}</td>
                  <td className="table-cell text-right">
                    <span className={score.overTempCount > 0 ? 'text-orange-600 font-medium' : 'text-gray-600'}>
                      {score.overTempCount}
                    </span>
                  </td>
                  <td className="table-cell text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-20 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            score.overTempRate > 30 ? 'bg-red-500' : score.overTempRate > 15 ? 'bg-orange-500' : 'bg-green-500'
                          }`}
                          style={{ width: `${score.overTempRate}%` }}
                        />
                      </div>
                      <span className="text-xs font-mono text-gray-600 w-12 text-right">
                        {score.overTempRate}%
                      </span>
                    </div>
                  </td>
                  <td className="table-cell text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-20 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-blue-500"
                          style={{ width: `${score.explanationCompleteRate}%` }}
                        />
                      </div>
                      <span className="text-xs font-mono text-gray-600 w-12 text-right">
                        {score.explanationCompleteRate}%
                      </span>
                    </div>
                  </td>
                  <td className="table-cell text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-20 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            score.disputeRate > 10 ? 'bg-red-500' : score.disputeRate > 5 ? 'bg-orange-500' : 'bg-green-500'
                          }`}
                          style={{ width: `${score.disputeRate}%` }}
                        />
                      </div>
                      <span className="text-xs font-mono text-gray-600 w-12 text-right">
                        {score.disputeRate}%
                      </span>
                    </div>
                  </td>
                  <td className="table-cell text-right">
                    <span className={`text-lg font-bold ${getScoreColor(score.totalScore)}`}>
                      {score.totalScore}
                    </span>
                  </td>
                  <td className="table-cell">
                    <div className="w-full h-4 bg-gray-100 rounded-full overflow-hidden relative">
                      <div
                        className={`h-full rounded-full ${getScoreBgColor(score.totalScore)}`}
                        style={{ width: `${score.totalScore}%` }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="p-4 border-t border-gray-100 bg-gray-50">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">
              共 {filteredScores.length} 家承运商
            </span>
            <div className="flex items-center gap-4 text-xs text-gray-500">
              <span className="flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-blue-500" />
                解释完整率
              </span>
              <span className="flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-orange-500" />
                超温率
              </span>
              <span className="flex items-center gap-1.5">
                <FileX className="w-3.5 h-3.5 text-red-500" />
                争议率
              </span>
            </div>
          </div>
        </div>
      </div>
      
      <div className="card p-5">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">评分规则说明</h3>
        <div className="grid grid-cols-3 gap-6">
          <div className="p-4 bg-orange-50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
              <span className="text-sm font-semibold text-gray-900">超温率</span>
              <span className="text-xs text-orange-600 font-medium ml-auto">权重 40%</span>
            </div>
            <p className="text-xs text-gray-600">
              超温次数占总运单的比例，比例越低得分越高。超温会直接影响货品质量安全，是最重要的考核指标。
            </p>
          </div>
          
          <div className="p-4 bg-blue-50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <MessageSquare className="w-5 h-5 text-blue-600" />
              <span className="text-sm font-semibold text-gray-900">解释完整率</span>
              <span className="text-xs text-blue-600 font-medium ml-auto">权重 30%</span>
            </div>
            <p className="text-xs text-gray-600">
              风险点稽核意见的填写完整度，反映承运商对问题的态度和整改意识，越高说明越配合。
            </p>
          </div>
          
          <div className="p-4 bg-red-50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <FileX className="w-5 h-5 text-red-600" />
              <span className="text-sm font-semibold text-gray-900">签收争议率</span>
              <span className="text-xs text-red-600 font-medium ml-auto">权重 30%</span>
            </div>
            <p className="text-xs text-gray-600">
              客户签收时提出温度异议的比例，直接反映客户满意度和实际质量问题，越低越好。
            </p>
          </div>
        </div>
        
        <div className="mt-4 p-4 bg-gray-50 rounded-lg">
          <p className="text-xs text-gray-500">
            <strong>计算公式：</strong>
            综合得分 = 100 - (超温率 × 40 + (1 - 解释完整率) × 30 + 签收争议率 × 30)
            ，满分 100 分，60 分以下为不合格。
          </p>
        </div>
      </div>
    </div>
  );
}
