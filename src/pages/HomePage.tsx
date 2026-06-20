import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Filter,
  RefreshCw,
  CheckSquare,
  Square,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  Thermometer,
  Clock,
  Package,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { getStatusColor, exportWaybillsToExcel } from '@/utils';

export default function HomePage() {
  const navigate = useNavigate();
  const {
    filterOptions,
    selectedWaybillIds,
    filters,
    setFilters,
    resetFilters,
    toggleSelectWaybill,
    selectAllWaybills,
    getFilteredWaybills,
  } = useAppStore();
  
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(15);
  const [searchText, setSearchText] = useState('');
  
  const filteredWaybills = useMemo(() => {
    const waybills = getFilteredWaybills();
    if (!searchText) return waybills;
    return waybills.filter(w => 
      w.waybillNo.includes(searchText) ||
      w.customer.includes(searchText) ||
      w.productName.includes(searchText)
    );
  }, [getFilteredWaybills, searchText]);
  
  const paginatedWaybills = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredWaybills.slice(start, start + pageSize);
  }, [filteredWaybills, currentPage, pageSize]);
  
  const totalPages = Math.ceil(filteredWaybills.length / pageSize);
  
  const allSelected = useMemo(() => {
    if (filteredWaybills.length === 0) return false;
    return filteredWaybills.every(w => selectedWaybillIds.includes(w.id));
  }, [filteredWaybills, selectedWaybillIds]);
  
  const stats = useMemo(() => {
    const waybills = getFilteredWaybills();
    return {
      total: waybills.length,
      hasRisk: waybills.filter(w => w.riskCount > 0).length,
      pending: waybills.filter(w => w.status === '待复核').length,
      unqualified: waybills.filter(w => w.status === '不合格').length,
    };
  }, [getFilteredWaybills]);
  
  const handleStartReview = () => {
    if (selectedWaybillIds.length > 0) {
      navigate('/review', { state: { selectedIds: selectedWaybillIds } });
    }
  };
  
  const handleExport = () => {
    exportWaybillsToExcel(filteredWaybills);
  };
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">运单筛选</h1>
          <p className="text-sm text-gray-500 mt-1">多维度筛选历史运单，选择样本进行温度复核</p>
        </div>
      </div>
      
      <div className="grid grid-cols-4 gap-4">
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
              <Package className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              <p className="text-xs text-gray-500">运单总数</p>
            </div>
          </div>
        </div>
        
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <Thermometer className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.hasRisk}</p>
              <p className="text-xs text-gray-500">存在风险</p>
            </div>
          </div>
        </div>
        
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.pending}</p>
              <p className="text-xs text-gray-500">待复核</p>
            </div>
          </div>
        </div>
        
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <Thermometer className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.unqualified}</p>
              <p className="text-xs text-gray-500">不合格</p>
            </div>
          </div>
        </div>
      </div>
      
      <div className="card p-5">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="w-4 h-4 text-gray-500" />
          <h3 className="text-sm font-semibold text-gray-900">筛选条件</h3>
        </div>
        
        <div className="grid grid-cols-5 gap-4">
          <div>
            <label className="label-text">客户</label>
            <select
              className="select-field"
              value={filters.customer}
              onChange={(e) => setFilters({ customer: e.target.value })}
            >
              <option value="">全部客户</option>
              {filterOptions.customers.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="label-text">线路</label>
            <select
              className="select-field"
              value={filters.route}
              onChange={(e) => setFilters({ route: e.target.value })}
            >
              <option value="">全部线路</option>
              {filterOptions.routes.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="label-text">承运商</label>
            <select
              className="select-field"
              value={filters.carrier}
              onChange={(e) => setFilters({ carrier: e.target.value })}
            >
              <option value="">全部承运商</option>
              {filterOptions.carriers.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="label-text">温区</label>
            <select
              className="select-field"
              value={filters.tempZone}
              onChange={(e) => setFilters({ tempZone: e.target.value })}
            >
              <option value="">全部温区</option>
              {filterOptions.tempZones.map(z => (
                <option key={z} value={z}>{z}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="label-text">起运日期</label>
            <div className="flex gap-2">
              <input
                type="date"
                className="select-field flex-1 text-xs"
                value={filters.dateRange?.[0] || ''}
                onChange={(e) => setFilters({
                  dateRange: [e.target.value, filters.dateRange?.[1] || '']
                })}
              />
              <input
                type="date"
                className="select-field flex-1 text-xs"
                value={filters.dateRange?.[1] || ''}
                onChange={(e) => setFilters({
                  dateRange: [filters.dateRange?.[0] || '', e.target.value]
                })}
              />
            </div>
          </div>
        </div>
        
        <div className="flex items-center justify-end gap-3 mt-4 pt-4 border-t border-gray-100">
          <button
            className="btn-secondary flex items-center gap-2"
            onClick={resetFilters}
          >
            <RefreshCw className="w-4 h-4" />
            重置
          </button>
        </div>
      </div>
      
      <div className="card overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="搜索运单号、客户、货品..."
                className="input-field pl-9 w-72"
                value={searchText}
                onChange={(e) => {
                  setSearchText(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
            
            <span className="text-sm text-gray-500">
              共 <span className="font-medium text-gray-900">{filteredWaybills.length}</span> 条记录
              {selectedWaybillIds.length > 0 && (
                <span className="ml-2 text-primary-600">
                  已选 <span className="font-medium">{selectedWaybillIds.length}</span> 条
                </span>
              )}
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              className="btn-secondary flex items-center gap-2"
              onClick={handleExport}
            >
              <FileSpreadsheet className="w-4 h-4" />
              导出列表
            </button>
            <button
              className="btn-primary flex items-center gap-2"
              disabled={selectedWaybillIds.length === 0}
              onClick={handleStartReview}
            >
              <Thermometer className="w-4 h-4" />
              批量复核 ({selectedWaybillIds.length})
            </button>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="table-header">
              <tr>
                <th className="table-cell w-10">
                  <button
                    onClick={() => selectAllWaybills(!allSelected)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    {allSelected ? (
                      <CheckSquare className="w-4 h-4 text-primary-600" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                  </button>
                </th>
                <th className="table-cell">运单号</th>
                <th className="table-cell">客户</th>
                <th className="table-cell">线路</th>
                <th className="table-cell">承运商</th>
                <th className="table-cell">货品</th>
                <th className="table-cell">温区</th>
                <th className="table-cell">起运时间</th>
                <th className="table-cell">到达时间</th>
                <th className="table-cell">风险点</th>
                <th className="table-cell">状态</th>
                <th className="table-cell text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {paginatedWaybills.map((wb, idx) => {
                const isSelected = selectedWaybillIds.includes(wb.id);
                const tempColor = wb.riskCount > 0 ? 'text-orange-600' : 'text-green-600';
                
                return (
                  <tr
                    key={wb.id}
                    className={`hover:bg-gray-50 cursor-pointer ${
                      idx % 2 === 1 ? 'bg-gray-50/50' : ''
                    }`}
                    onClick={() => toggleSelectWaybill(wb.id)}
                  >
                    <td className="table-cell">
                      {isSelected ? (
                        <CheckSquare className="w-4 h-4 text-primary-600" />
                      ) : (
                        <Square className="w-4 h-4 text-gray-300" />
                      )}
                    </td>
                    <td className="table-cell font-mono text-xs font-medium text-gray-900">
                      {wb.waybillNo}
                    </td>
                    <td className="table-cell">{wb.customer}</td>
                    <td className="table-cell">{wb.route}</td>
                    <td className="table-cell">{wb.carrier}</td>
                    <td className="table-cell">{wb.productName}</td>
                    <td className="table-cell">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                        {wb.tempZone}
                      </span>
                    </td>
                    <td className="table-cell text-xs text-gray-600">{wb.startTime}</td>
                    <td className="table-cell text-xs text-gray-600">{wb.endTime}</td>
                    <td className="table-cell">
                      <span className={`text-sm font-semibold ${tempColor}`}>
                        {wb.riskCount} 个
                      </span>
                    </td>
                    <td className="table-cell">
                      <span className={`status-badge ${getStatusColor(wb.status)}`}>
                        {wb.status}
                      </span>
                    </td>
                    <td className="table-cell text-right">
                      <button
                        className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate('/review', { state: { selectedIds: [wb.id] } });
                        }}
                      >
                        查看详情
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        
        {totalPages > 1 && (
          <div className="p-4 border-t border-gray-100 flex items-center justify-between">
            <span className="text-sm text-gray-500">
              显示 {(currentPage - 1) * pageSize + 1} - {Math.min(currentPage * pageSize, filteredWaybills.length)} 条，
              共 {filteredWaybills.length} 条
            </span>
            <div className="flex items-center gap-1">
              <button
                className="p-2 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => p - 1)}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let page;
                if (totalPages <= 5) {
                  page = i + 1;
                } else if (currentPage <= 3) {
                  page = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  page = totalPages - 4 + i;
                } else {
                  page = currentPage - 2 + i;
                }
                
                return (
                  <button
                    key={page}
                    className={`w-8 h-8 rounded text-sm font-medium transition-colors ${
                      page === currentPage
                        ? 'bg-primary-600 text-white'
                        : 'hover:bg-gray-100 text-gray-600'
                    }`}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </button>
                );
              })}
              
              <button
                className="p-2 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(p => p + 1)}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
