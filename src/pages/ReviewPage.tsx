import { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Save,
  MessageSquare,
  Check,
  X,
  MapPin,
  Clock,
  Package,
  Truck,
  Thermometer,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import TempChart from '@/components/TempChart/TempChart';
import RiskList from '@/components/RiskList/RiskList';
import type { RiskPoint, ReviewRecord } from '@/types';
import { getStatusColor } from '@/utils';

export default function ReviewPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    waybills,
    currentWaybill,
    currentTempData,
    currentRisks,
    loadTempData,
    updateRiskPoint,
    saveReviewRecord,
  } = useAppStore();
  
  const [selectedRiskId, setSelectedRiskId] = useState<string | undefined>();
  const [overallResult, setOverallResult] = useState<'合格' | '不合格' | undefined>();
  const [overallOpinion, setOverallOpinion] = useState('');
  const [riskOpinions, setRiskOpinions] = useState<Record<string, string>>({});
  
  const selectedIds = (location.state as any)?.selectedIds as string[] || [];
  
  const reviewWaybills = useMemo(() => {
    if (selectedIds.length > 0) {
      return waybills.filter(w => selectedIds.includes(w.id));
    }
    return waybills.slice(0, 10);
  }, [waybills, selectedIds]);
  
  const [currentIndex, setCurrentIndex] = useState(0);
  
  const currentReviewWaybill = reviewWaybills[currentIndex];
  
  useEffect(() => {
    if (currentReviewWaybill) {
      loadTempData(currentReviewWaybill);
      setSelectedRiskId(undefined);
      setOverallResult(undefined);
      setOverallOpinion('');
      setRiskOpinions({});
    }
  }, [currentReviewWaybill?.id, loadTempData, currentReviewWaybill]);
  
  const handleRiskClick = (risk: RiskPoint) => {
    setSelectedRiskId(risk.id);
  };
  
  const handleUpdateRisk = (riskId: string, updates: Partial<RiskPoint>) => {
    updateRiskPoint(riskId, updates);
    
    const opinion = riskOpinions[riskId];
    if (opinion && updates.status === '已确认') {
      updateRiskPoint(riskId, { auditOpinion: opinion });
    }
  };
  
  const handleSave = () => {
    if (!currentWaybill) return;
    
    const record: ReviewRecord = {
      waybillId: currentWaybill.id,
      reviewer: '质控管理员',
      reviewTime: new Date().toLocaleString('zh-CN'),
      riskPoints: currentRisks.map(r => ({
        ...r,
        auditOpinion: riskOpinions[r.id] || r.auditOpinion,
      })),
      overallResult: overallResult || (currentRisks.some(r => r.judgeResult === '不合格') ? '不合格' : '合格'),
      overallOpinion: overallOpinion,
    };
    
    saveReviewRecord(record);
    
    if (currentIndex < reviewWaybills.length - 1) {
      setCurrentIndex(i => i + 1);
    } else {
      navigate('/');
    }
  };
  
  const goToPrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(i => i - 1);
    }
  };
  
  const goToNext = () => {
    if (currentIndex < reviewWaybills.length - 1) {
      setCurrentIndex(i => i + 1);
    }
  };
  
  const selectedRisk = currentRisks.find(r => r.id === selectedRiskId);
  
  const stats = useMemo(() => ({
    total: currentRisks.length,
    confirmed: currentRisks.filter(r => r.status === '已确认').length,
    unqualified: currentRisks.filter(r => r.judgeResult === '不合格').length,
    dismissed: currentRisks.filter(r => r.status === '已忽略').length,
  }), [currentRisks]);
  
  if (!currentWaybill || !currentReviewWaybill) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-gray-500">暂无运单数据</p>
      </div>
    );
  }
  
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
            onClick={() => navigate('/')}
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm font-medium">返回列表</span>
          </button>
          <div className="h-6 w-px bg-gray-300" />
          <div>
            <h1 className="text-xl font-bold text-gray-900">温度复核</h1>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 text-sm text-gray-500">
            <span>第</span>
            <span className="font-semibold text-gray-900">{currentIndex + 1}</span>
            <span>/</span>
            <span>{reviewWaybills.length}</span>
            <span>单</span>
          </div>
          <div className="flex items-center">
            <button
              className="p-2 rounded-l-md border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={goToPrev}
              disabled={currentIndex === 0}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              className="p-2 rounded-r-md border border-l-0 border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={goToNext}
              disabled={currentIndex === reviewWaybills.length - 1}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
      
      <div className="card p-4">
        <div className="grid grid-cols-6 gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
              <Package className="w-3.5 h-3.5" />
              运单号
            </div>
            <p className="text-sm font-semibold text-gray-900 font-mono">{currentWaybill.waybillNo}</p>
          </div>
          <div>
            <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
              <MapPin className="w-3.5 h-3.5" />
              客户
            </div>
            <p className="text-sm font-medium text-gray-900">{currentWaybill.customer}</p>
          </div>
          <div>
            <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
              <Truck className="w-3.5 h-3.5" />
              承运商
            </div>
            <p className="text-sm font-medium text-gray-900">{currentWaybill.carrier}</p>
          </div>
          <div>
            <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
              <Thermometer className="w-3.5 h-3.5" />
              货品 / 温区
            </div>
            <p className="text-sm font-medium text-gray-900">
              {currentWaybill.productName}
              <span className="ml-2 text-xs text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                {currentWaybill.tempZone} ({currentWaybill.tempMin}~{currentWaybill.tempMax}℃)
              </span>
            </p>
          </div>
          <div>
            <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
              <Clock className="w-3.5 h-3.5" />
              起运 / 到达
            </div>
            <p className="text-sm font-medium text-gray-900">
              {currentWaybill.startTime} → {currentWaybill.endTime.split(' ')[1]}
            </p>
          </div>
          <div>
            <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
              <MapPin className="w-3.5 h-3.5" />
              线路
            </div>
            <p className="text-sm font-medium text-gray-900">
              {currentWaybill.startLocation} → {currentWaybill.endLocation}
            </p>
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-4 gap-4">
        <div className="col-span-3 space-y-4">
          <div className="card overflow-hidden" style={{ height: '400px' }}>
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-900">温度曲线</h3>
              <div className="flex items-center gap-4 text-xs">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-red-500" />
                  上限 {currentWaybill.tempMax}℃
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-blue-500" />
                  下限 {currentWaybill.tempMin}℃
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-red-500 ring-2 ring-white" />
                  风险点
                </span>
              </div>
            </div>
            <div className="p-4 h-[calc(100%-49px)]">
              <TempChart
                tempData={currentTempData}
                waybill={currentWaybill}
                risks={currentRisks}
                selectedRiskId={selectedRiskId}
                onRiskClick={handleRiskClick}
              />
            </div>
          </div>
          
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              复核判定
            </h3>
            
            <div className="grid grid-cols-4 gap-4 mb-5">
              <div className="bg-gray-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                <p className="text-xs text-gray-500 mt-0.5">风险点总数</p>
              </div>
              <div className="bg-orange-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-orange-600">{stats.total - stats.confirmed - stats.dismissed}</p>
                <p className="text-xs text-gray-500 mt-0.5">待确认</p>
              </div>
              <div className="bg-green-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-green-600">{stats.confirmed - stats.unqualified}</p>
                <p className="text-xs text-gray-500 mt-0.5">判定合格</p>
              </div>
              <div className="bg-red-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-red-600">{stats.unqualified}</p>
                <p className="text-xs text-gray-500 mt-0.5">判定不合格</p>
              </div>
            </div>
            
            {selectedRisk && (
              <div className="mb-5 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className={`status-badge ${getStatusColor(selectedRisk.status)}`}>
                      {selectedRisk.typeName}
                    </span>
                    <span className="text-sm text-gray-600">
                      {selectedRisk.startTime} - {selectedRisk.endTime}
                    </span>
                  </div>
                  {selectedRisk.judgeResult && (
                    <span className={`status-badge ${
                      selectedRisk.judgeResult === '合格'
                        ? 'text-green-600 bg-green-50 border-green-200'
                        : 'text-red-600 bg-red-50 border-red-200'
                    }`}>
                      {selectedRisk.judgeResult}
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-700 mb-3">{selectedRisk.description}</p>
                
                <div>
                  <label className="label-text">稽核意见</label>
                  <textarea
                    className="input-field h-20 resize-none"
                    placeholder="请输入对该风险点的稽核意见..."
                    value={riskOpinions[selectedRisk.id] || selectedRisk.auditOpinion || ''}
                    onChange={(e) => setRiskOpinions(prev => ({
                      ...prev,
                      [selectedRisk.id]: e.target.value
                    }))}
                  />
                </div>
                
                {selectedRisk.status === '疑似' && (
                  <div className="flex gap-2 mt-3">
                    <button
                      className="btn-success flex-1 flex items-center justify-center gap-2"
                      onClick={() => handleUpdateRisk(selectedRisk.id, {
                        status: '已确认',
                        judgeResult: '合格',
                      })}
                    >
                      <Check className="w-4 h-4" />
                      判定合格
                    </button>
                    <button
                      className="btn-danger flex-1 flex items-center justify-center gap-2"
                      onClick={() => handleUpdateRisk(selectedRisk.id, {
                        status: '已确认',
                        judgeResult: '不合格',
                      })}
                    >
                      <X className="w-4 h-4" />
                      判定不合格
                    </button>
                  </div>
                )}
              </div>
            )}
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label-text">总体判定</label>
                <div className="flex gap-2">
                  <button
                    className={`flex-1 py-2 px-4 rounded-md text-sm font-medium border transition-colors flex items-center justify-center gap-2 ${
                      overallResult === '合格'
                        ? 'bg-green-50 border-green-200 text-green-700'
                        : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                    onClick={() => setOverallResult('合格')}
                  >
                    <Check className="w-4 h-4" />
                    合格
                  </button>
                  <button
                    className={`flex-1 py-2 px-4 rounded-md text-sm font-medium border transition-colors flex items-center justify-center gap-2 ${
                      overallResult === '不合格'
                        ? 'bg-red-50 border-red-200 text-red-700'
                        : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                    onClick={() => setOverallResult('不合格')}
                  >
                    <X className="w-4 h-4" />
                    不合格
                  </button>
                </div>
              </div>
              <div />
            </div>
            
            <div className="mt-4">
              <label className="label-text">总体稽核意见</label>
              <textarea
                className="input-field h-20 resize-none"
                placeholder="请输入该运单的总体稽核意见..."
                value={overallOpinion}
                onChange={(e) => setOverallOpinion(e.target.value)}
              />
            </div>
            
            <div className="flex justify-end gap-3 mt-5 pt-4 border-t border-gray-100">
              <button
                className="btn-secondary"
                onClick={() => navigate('/')}
              >
                取消
              </button>
              <button
                className="btn-primary flex items-center gap-2"
                onClick={handleSave}
              >
                <Save className="w-4 h-4" />
                保存并{currentIndex < reviewWaybills.length - 1 ? '下一单' : '完成'}
              </button>
            </div>
          </div>
        </div>
        
        <div className="card overflow-hidden" style={{ height: 'calc(100vh - 280px)', minHeight: '600px' }}>
          <RiskList
            risks={currentRisks}
            selectedRiskId={selectedRiskId}
            onRiskClick={handleRiskClick}
            onUpdateRisk={handleUpdateRisk}
          />
        </div>
      </div>
    </div>
  );
}
