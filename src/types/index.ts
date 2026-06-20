export interface Waybill {
  id: string;
  waybillNo: string;
  customer: string;
  route: string;
  carrier: string;
  productName: string;
  tempZone: '冷藏' | '冷冻' | '恒温';
  tempMin: number;
  tempMax: number;
  startTime: string;
  endTime: string;
  startLocation: string;
  endLocation: string;
  status: '待复核' | '复核中' | '合格' | '不合格';
  riskCount: number;
}

export interface TempPoint {
  time: string;
  timestamp: number;
  temperature: number;
  humidity?: number;
  location?: string;
}

export type RiskType = 'precool_fail' | 'unload_wait' | 'data_gap' | 'over_temp' | 'fluctuation';

export interface RiskPoint {
  id: string;
  type: RiskType;
  typeName: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  maxTemp?: number;
  minTemp?: number;
  description: string;
  status: '疑似' | '已确认' | '已忽略';
  judgeResult?: '合格' | '不合格';
  auditOpinion?: string;
}

export interface ReviewRecord {
  waybillId: string;
  reviewer: string;
  reviewTime: string;
  riskPoints: RiskPoint[];
  overallResult: '合格' | '不合格';
  overallOpinion: string;
}

export interface CarrierScore {
  carrier: string;
  totalWaybills: number;
  overTempCount: number;
  overTempRate: number;
  explanationCompleteRate: number;
  disputeRate: number;
  totalScore: number;
  rank: number;
}

export interface FilterOptions {
  customers: string[];
  routes: string[];
  carriers: string[];
  tempZones: string[];
}
