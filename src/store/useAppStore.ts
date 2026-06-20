import { create } from 'zustand';
import type { Waybill, TempPoint, RiskPoint, ReviewRecord, CarrierScore, FilterOptions } from '@/types';
import { generateWaybills, generateTempData, analyzeRisks, generateCarrierScores, getFilterOptions } from '@/data/mockData';

interface AppState {
  waybills: Waybill[];
  filterOptions: FilterOptions;
  selectedWaybillIds: string[];
  currentWaybill: Waybill | null;
  currentTempData: TempPoint[];
  currentRisks: RiskPoint[];
  reviewRecords: ReviewRecord[];
  carrierScores: CarrierScore[];
  
  filters: {
    customer: string;
    route: string;
    carrier: string;
    tempZone: string;
    dateRange: [string, string] | null;
  };
  
  setFilters: (filters: Partial<AppState['filters']>) => void;
  resetFilters: () => void;
  
  toggleSelectWaybill: (id: string) => void;
  selectAllWaybills: (select: boolean) => void;
  clearSelection: () => void;
  
  setCurrentWaybill: (waybill: Waybill | null) => void;
  loadTempData: (waybill: Waybill) => void;
  
  updateRiskPoint: (riskId: string, updates: Partial<RiskPoint>) => void;
  saveReviewRecord: (record: ReviewRecord) => void;
  
  getFilteredWaybills: () => Waybill[];
  loadCarrierScores: () => void;
}

const initialWaybills = generateWaybills(60);
const initialFilters = {
  customer: '',
  route: '',
  carrier: '',
  tempZone: '',
  dateRange: null as [string, string] | null,
};

export const useAppStore = create<AppState>((set, get) => ({
  waybills: initialWaybills,
  filterOptions: getFilterOptions(initialWaybills),
  selectedWaybillIds: [],
  currentWaybill: null,
  currentTempData: [],
  currentRisks: [],
  reviewRecords: [],
  carrierScores: [],
  
  filters: initialFilters,
  
  setFilters: (filters) => set((state) => ({
    filters: { ...state.filters, ...filters },
  })),
  
  resetFilters: () => set({ filters: initialFilters }),
  
  toggleSelectWaybill: (id) => set((state) => {
    const isSelected = state.selectedWaybillIds.includes(id);
    return {
      selectedWaybillIds: isSelected
        ? state.selectedWaybillIds.filter(sid => sid !== id)
        : [...state.selectedWaybillIds, id],
    };
  }),
  
  selectAllWaybills: (select) => set((state) => {
    const filtered = get().getFilteredWaybills();
    return {
      selectedWaybillIds: select ? filtered.map(w => w.id) : [],
    };
  }),
  
  clearSelection: () => set({ selectedWaybillIds: [] }),
  
  setCurrentWaybill: (waybill) => set({ currentWaybill: waybill }),
  
  loadTempData: (waybill) => {
    const tempData = generateTempData(waybill);
    const risks = analyzeRisks(waybill, tempData);
    set({
      currentWaybill: waybill,
      currentTempData: tempData,
      currentRisks: risks,
    });
  },
  
  updateRiskPoint: (riskId, updates) => set((state) => ({
    currentRisks: state.currentRisks.map(r =>
      r.id === riskId ? { ...r, ...updates } : r
    ),
  })),
  
  saveReviewRecord: (record) => set((state) => {
    const existingIndex = state.reviewRecords.findIndex(r => r.waybillId === record.waybillId);
    const newRecords = existingIndex >= 0
      ? state.reviewRecords.map((r, i) => i === existingIndex ? record : r)
      : [...state.reviewRecords, record];
    
    const updatedWaybills = state.waybills.map(w =>
      w.id === record.waybillId
        ? { ...w, status: record.overallResult }
        : w
    );
    
    return {
      reviewRecords: newRecords,
      waybills: updatedWaybills,
    };
  }),
  
  getFilteredWaybills: () => {
    const state = get();
    const { waybills, filters } = state;
    
    return waybills.filter(wb => {
      if (filters.customer && wb.customer !== filters.customer) return false;
      if (filters.route && wb.route !== filters.route) return false;
      if (filters.carrier && wb.carrier !== filters.carrier) return false;
      if (filters.tempZone && wb.tempZone !== filters.tempZone) return false;
      if (filters.dateRange) {
        const wbDate = new Date(wb.startTime).getTime();
        const startDate = new Date(filters.dateRange[0]).getTime();
        const endDate = new Date(filters.dateRange[1]).getTime();
        if (wbDate < startDate || wbDate > endDate) return false;
      }
      return true;
    });
  },
  
  loadCarrierScores: () => {
    const scores = generateCarrierScores(get().waybills);
    set({ carrierScores: scores });
  },
}));
