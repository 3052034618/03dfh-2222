import { NavLink, useLocation } from 'react-router-dom';
import { ClipboardList, Thermometer, BarChart3, Snowflake } from 'lucide-react';

export default function Sidebar() {
  const location = useLocation();
  
  const navItems = [
    { path: '/', label: '运单筛选', icon: ClipboardList, exact: true },
    { path: '/review', label: '温度复核', icon: Thermometer },
    { path: '/carrier-score', label: '承运商评分', icon: BarChart3 },
  ];
  
  const isActive = (path: string, exact?: boolean) => {
    if (exact) return location.pathname === path;
    return location.pathname.startsWith(path);
  };
  
  return (
    <aside className="w-60 bg-navy-900 text-white flex flex-col h-screen fixed left-0 top-0">
      <div className="h-16 flex items-center px-5 border-b border-navy-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-primary-500 rounded-lg flex items-center justify-center">
            <Snowflake className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold leading-tight">冷链质量稽核</h1>
            <p className="text-xs text-gray-400">Cold Chain Audit</p>
          </div>
        </div>
      </div>
      
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map(item => {
          const Icon = item.icon;
          const active = isActive(item.path, item.exact);
          
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`nav-item ${active ? 'nav-item-active' : ''}`}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm font-medium">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
      
      <div className="p-4 border-t border-navy-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-navy-700 flex items-center justify-center">
            <span className="text-sm font-medium text-gray-200">质</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">质控管理员</p>
            <p className="text-xs text-gray-400 truncate">quality@company.com</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
