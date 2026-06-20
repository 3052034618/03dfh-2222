import * as XLSX from 'xlsx';
import type { CarrierScore, Waybill } from '@/types';

export function exportCarrierScoresToExcel(scores: CarrierScore[], filename: string = '承运商评分表.xlsx') {
  const data = scores.map(s => ({
    '排名': s.rank,
    '承运商': s.carrier,
    '运单总数': s.totalWaybills,
    '超温次数': s.overTempCount,
    '超温率(%)': s.overTempRate,
    '解释完整率(%)': s.explanationCompleteRate,
    '签收争议率(%)': s.disputeRate,
    '综合得分': s.totalScore,
  }));
  
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, '承运商评分');
  
  ws['!cols'] = [
    { wch: 8 },
    { wch: 16 },
    { wch: 12 },
    { wch: 12 },
    { wch: 12 },
    { wch: 14 },
    { wch: 14 },
    { wch: 12 },
  ];
  
  XLSX.writeFile(wb, filename);
}

export function exportWaybillsToExcel(waybills: Waybill[], filename: string = '运单列表.xlsx') {
  const data = waybills.map(w => ({
    '运单号': w.waybillNo,
    '客户': w.customer,
    '线路': w.route,
    '承运商': w.carrier,
    '货品名称': w.productName,
    '温区': w.tempZone,
    '温度范围': `${w.tempMin}℃ ~ ${w.tempMax}℃`,
    '起运时间': w.startTime,
    '到达时间': w.endTime,
    '起运地': w.startLocation,
    '目的地': w.endLocation,
    '风险点数量': w.riskCount,
    '复核状态': w.status,
  }));
  
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, '运单列表');
  
  XLSX.writeFile(wb, filename);
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}分钟`;
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}小时${mins}分` : `${hours}小时`;
}

export function formatDateTime(dateStr: string): string {
  return dateStr;
}

export function formatDate(dateStr: string): string {
  return dateStr.split(' ')[0];
}

export function getStatusColor(status: string): string {
  switch (status) {
    case '合格':
      return 'text-green-600 bg-green-50 border-green-200';
    case '不合格':
      return 'text-red-600 bg-red-50 border-red-200';
    case '复核中':
      return 'text-blue-600 bg-blue-50 border-blue-200';
    case '待复核':
      return 'text-gray-600 bg-gray-50 border-gray-200';
    case '疑似':
      return 'text-orange-600 bg-orange-50 border-orange-200';
    case '已确认':
      return 'text-red-600 bg-red-50 border-red-200';
    case '已忽略':
      return 'text-gray-500 bg-gray-50 border-gray-200';
    default:
      return 'text-gray-600 bg-gray-50 border-gray-200';
  }
}

export function getRiskTypeColor(type: string): string {
  switch (type) {
    case 'over_temp':
      return 'text-red-600 bg-red-50 border-red-200';
    case 'precool_fail':
      return 'text-orange-600 bg-orange-50 border-orange-200';
    case 'unload_wait':
      return 'text-amber-600 bg-amber-50 border-amber-200';
    case 'data_gap':
      return 'text-purple-600 bg-purple-50 border-purple-200';
    case 'fluctuation':
      return 'text-blue-600 bg-blue-50 border-blue-200';
    default:
      return 'text-gray-600 bg-gray-50 border-gray-200';
  }
}

export function getScoreColor(score: number): string {
  if (score >= 90) return 'text-green-600';
  if (score >= 80) return 'text-blue-600';
  if (score >= 70) return 'text-amber-600';
  if (score >= 60) return 'text-orange-600';
  return 'text-red-600';
}

export function getScoreBgColor(score: number): string {
  if (score >= 90) return 'bg-green-100';
  if (score >= 80) return 'bg-blue-100';
  if (score >= 70) return 'bg-amber-100';
  if (score >= 60) return 'bg-orange-100';
  return 'bg-red-100';
}
