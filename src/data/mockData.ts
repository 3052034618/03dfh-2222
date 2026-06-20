import type { Waybill, TempPoint, RiskPoint, CarrierScore, FilterOptions } from '@/types';

const CUSTOMERS = ['华润万家', '永辉超市', '盒马鲜生', '京东到家', '沃尔玛', '大润发', '物美超市'];
const CARRIERS = ['顺丰冷运', '京东冷链', '中通冷链', '圆通冷链', '韵达冷链'];
const ROUTES = [
  '北京-上海', '北京-广州', '上海-深圳', '广州-成都',
  '北京-成都', '上海-杭州', '广州-武汉', '深圳-长沙',
  '北京-杭州', '上海-南京'
];
const PRODUCTS = [
  { name: '鲜牛奶', zone: '冷藏' as const, min: 2, max: 8 },
  { name: '冰淇淋', zone: '冷冻' as const, min: -25, max: -18 },
  { name: '生鲜猪肉', zone: '冷藏' as const, min: 0, max: 4 },
  { name: '速冻水饺', zone: '冷冻' as const, min: -22, max: -18 },
  { name: '胰岛素注射液', zone: '冷藏' as const, min: 2, max: 8 },
  { name: '疫苗试剂', zone: '冷藏' as const, min: 2, max: 8 },
  { name: '巧克力', zone: '恒温' as const, min: 15, max: 22 },
  { name: '红酒', zone: '恒温' as const, min: 12, max: 18 },
];

function randomPick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomRange(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const h = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d} ${h}:${min}`;
}

export function generateWaybills(count: number = 60): Waybill[] {
  const waybills: Waybill[] = [];
  
  for (let i = 0; i < count; i++) {
    const product = randomPick(PRODUCTS);
    const customer = randomPick(CUSTOMERS);
    const carrier = randomPick(CARRIERS);
    const route = randomPick(ROUTES);
    const [startLoc, endLoc] = route.split('-');
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - Math.floor(Math.random() * 30));
    startDate.setHours(6 + Math.floor(Math.random() * 8), Math.floor(Math.random() * 60));
    
    const durationHours = 8 + Math.floor(Math.random() * 36);
    const endDate = new Date(startDate.getTime() + durationHours * 60 * 60 * 1000);
    
    const hasRisk = Math.random() > 0.3;
    const riskCount = hasRisk ? Math.floor(Math.random() * 5) + 1 : 0;
    
    const statuses: Waybill['status'][] = ['待复核', '复核中', '合格', '不合格'];
    const status = hasRisk 
      ? statuses[Math.floor(Math.random() * 3)] 
      : (Math.random() > 0.5 ? '合格' : '待复核');
    
    waybills.push({
      id: `WB${String(i + 1).padStart(6, '0')}`,
      waybillNo: `YD${Date.now()}${String(i).padStart(4, '0')}`,
      customer,
      route,
      carrier,
      productName: product.name,
      tempZone: product.zone,
      tempMin: product.min,
      tempMax: product.max,
      startTime: formatDate(startDate),
      endTime: formatDate(endDate),
      startLocation: startLoc + '仓',
      endLocation: endLoc + '仓',
      status,
      riskCount,
    });
  }
  
  return waybills.sort((a, b) => 
    new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
  );
}

export function generateTempData(waybill: Waybill): TempPoint[] {
  const points: TempPoint[] = [];
  const startTime = new Date(waybill.startTime).getTime();
  const endTime = new Date(waybill.endTime).getTime();
  const intervalMs = 5 * 60 * 1000;
  
  let currentTemp = waybill.tempMin + (waybill.tempMax - waybill.tempMin) * 0.4;
  let currentTime = startTime;
  
  while (currentTime <= endTime) {
    const noise = randomRange(-0.5, 0.5);
    const timeProgress = (currentTime - startTime) / (endTime - startTime);
    
    let tempOffset = 0;
    
    if (timeProgress < 0.05) {
      tempOffset = (waybill.tempMax - waybill.tempMin) * 0.3 * (1 - timeProgress / 0.05);
    }
    
    if (timeProgress > 0.85 && timeProgress < 0.95) {
      tempOffset += (waybill.tempMax - waybill.tempMin) * 0.2;
    }
    
    if (timeProgress > 0.4 && timeProgress < 0.45) {
      tempOffset += (waybill.tempMax - waybill.tempMin) * 0.15 * Math.sin((timeProgress - 0.4) / 0.05 * Math.PI);
    }
    
    const temperature = currentTemp + noise + tempOffset;
    
    points.push({
      time: formatDate(new Date(currentTime)),
      timestamp: currentTime,
      temperature: Math.round(temperature * 10) / 10,
      humidity: Math.round(randomRange(60, 90)),
    });
    
    currentTime += intervalMs;
  }
  
  if (waybill.riskCount > 0) {
    const gapIndex = Math.floor(points.length * 0.6);
    for (let i = 0; i < 4 && gapIndex + i < points.length; i++) {
      points.splice(gapIndex, 1);
    }
  }
  
  return points;
}

export function analyzeRisks(waybill: Waybill, tempData: TempPoint[]): RiskPoint[] {
  const risks: RiskPoint[] = [];
  const { tempMin, tempMax } = waybill;
  
  let riskId = 0;
  
  const first30Min = tempData.filter(p => 
    p.timestamp - tempData[0].timestamp < 30 * 60 * 1000
  );
  const precoolFails = first30Min.filter(p => p.temperature > tempMax);
  if (precoolFails.length >= 3) {
    risks.push({
      id: `RISK_${++riskId}`,
      type: 'precool_fail',
      typeName: '起运未预冷',
      startTime: precoolFails[0].time,
      endTime: precoolFails[precoolFails.length - 1].time,
      durationMinutes: Math.round((precoolFails[precoolFails.length - 1].timestamp - precoolFails[0].timestamp) / 60000),
      maxTemp: Math.max(...precoolFails.map(p => p.temperature)),
      description: `起运前30分钟内温度高于上限${tempMax}℃，最高达到${Math.max(...precoolFails.map(p => p.temperature)).toFixed(1)}℃`,
      status: '疑似',
    });
  }
  
  let overTempStart: TempPoint | null = null;
  let overTempEnd: TempPoint | null = null;
  
  for (let i = 0; i < tempData.length; i++) {
    const p = tempData[i];
    const isOver = p.temperature > tempMax || p.temperature < tempMin;
    
    if (isOver && !overTempStart) {
      overTempStart = p;
    }
    if (overTempStart) {
      if (!isOver || i === tempData.length - 1) {
        overTempEnd = isOver ? p : tempData[i - 1];
        const duration = (overTempEnd.timestamp - overTempStart.timestamp) / 60000;
        
        if (duration >= 10) {
          const segment = tempData.slice(
            tempData.indexOf(overTempStart),
            tempData.indexOf(overTempEnd) + 1
          );
          const temps = segment.map(s => s.temperature);
          
          risks.push({
            id: `RISK_${++riskId}`,
            type: 'over_temp',
            typeName: '温度超标',
            startTime: overTempStart.time,
            endTime: overTempEnd.time,
            durationMinutes: Math.round(duration),
            maxTemp: Math.max(...temps),
            minTemp: Math.min(...temps),
            description: `连续${Math.round(duration)}分钟温度超出范围[${tempMin}℃, ${tempMax}℃]`,
            status: '疑似',
          });
        }
        overTempStart = null;
      }
    }
  }
  
  for (let i = 1; i < tempData.length; i++) {
    const gap = tempData[i].timestamp - tempData[i - 1].timestamp;
    if (gap > 15 * 60 * 1000) {
      risks.push({
        id: `RISK_${++riskId}`,
        type: 'data_gap',
        typeName: '数据缺失',
        startTime: tempData[i - 1].time,
        endTime: tempData[i].time,
        durationMinutes: Math.round(gap / 60000),
        description: `数据中断${Math.round(gap / 60000)}分钟，可能存在设备故障或信号丢失`,
        status: '疑似',
      });
    }
  }
  
  const last90Min = tempData.filter(p => 
    tempData[tempData.length - 1].timestamp - p.timestamp < 90 * 60 * 1000
  );
  const highTemps = last90Min.filter(p => p.temperature > tempMax - 1);
  if (highTemps.length >= 12) {
    risks.push({
      id: `RISK_${++riskId}`,
      type: 'unload_wait',
      typeName: '卸货等待过长',
      startTime: highTemps[0].time,
      endTime: highTemps[highTemps.length - 1].time,
      durationMinutes: Math.round((highTemps[highTemps.length - 1].timestamp - highTemps[0].timestamp) / 60000),
      maxTemp: Math.max(...highTemps.map(p => p.temperature)),
      description: `卸货阶段温度持续偏高，等待时间过长，可能影响货品质量`,
      status: '疑似',
    });
  }
  
  const windowSize = 6;
  for (let i = 0; i < tempData.length - windowSize; i++) {
    const window = tempData.slice(i, i + windowSize);
    const temps = window.map(p => p.temperature);
    const fluctuation = Math.max(...temps) - Math.min(...temps);
    
    if (fluctuation > 5) {
      risks.push({
        id: `RISK_${++riskId}`,
        type: 'fluctuation',
        typeName: '温度波动',
        startTime: window[0].time,
        endTime: window[window.length - 1].time,
        durationMinutes: Math.round((window[window.length - 1].timestamp - window[0].timestamp) / 60000),
        maxTemp: Math.max(...temps),
        minTemp: Math.min(...temps),
        description: `30分钟内温度波动达${fluctuation.toFixed(1)}℃，超出正常波动范围`,
        status: '疑似',
      });
      break;
    }
  }
  
  return risks;
}

export function generateCarrierScores(waybills: Waybill[]): CarrierScore[] {
  const carrierMap = new Map<string, { total: number; overTemp: number; explained: number; disputes: number }>();
  
  CARRIERS.forEach(carrier => {
    carrierMap.set(carrier, { total: 0, overTemp: 0, explained: 0, disputes: 0 });
  });
  
  waybills.forEach(wb => {
    const data = carrierMap.get(wb.carrier);
    if (data) {
      data.total++;
      if (wb.riskCount > 0) {
        data.overTemp++;
      }
      if (wb.status === '合格' || wb.status === '不合格') {
        data.explained++;
      }
      if (wb.status === '不合格') {
        data.disputes++;
      }
    }
  });
  
  const scores: CarrierScore[] = [];
  
  carrierMap.forEach((data, carrier) => {
    const overTempRate = data.total > 0 ? data.overTemp / data.total : 0;
    const explanationCompleteRate = data.total > 0 ? data.explained / data.total : 0;
    const disputeRate = data.total > 0 ? data.disputes / data.total : 0;
    
    const totalScore = Math.round(
      100 - (overTempRate * 40 + (1 - explanationCompleteRate) * 30 + disputeRate * 30)
    );
    
    scores.push({
      carrier,
      totalWaybills: data.total,
      overTempCount: data.overTemp,
      overTempRate: Math.round(overTempRate * 1000) / 10,
      explanationCompleteRate: Math.round(explanationCompleteRate * 1000) / 10,
      disputeRate: Math.round(disputeRate * 1000) / 10,
      totalScore: Math.max(0, Math.min(100, totalScore)),
      rank: 0,
    });
  });
  
  scores.sort((a, b) => b.totalScore - a.totalScore);
  scores.forEach((s, i) => s.rank = i + 1);
  
  return scores;
}

export function getFilterOptions(waybills: Waybill[]): FilterOptions {
  return {
    customers: [...new Set(waybills.map(w => w.customer))].sort(),
    routes: [...new Set(waybills.map(w => w.route))].sort(),
    carriers: [...new Set(waybills.map(w => w.carrier))].sort(),
    tempZones: [...new Set(waybills.map(w => w.tempZone))].sort(),
  };
}
