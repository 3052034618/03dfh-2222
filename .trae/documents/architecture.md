# 冷链质量稽核桌面客户端 - 技术架构文档

## 1. 架构设计

本项目采用 Electron + React 的桌面应用架构，前端使用 React + TypeScript + Vite 构建，通过 Electron 打包为 Windows 桌面客户端。数据层使用本地 JSON + IndexedDB 存储模拟数据，支持离线使用。

```mermaid
graph TD
    A["Electron 主进程"] --> B["应用窗口管理"]
    A --> C["本地文件系统"]
    A --> D["导出功能 (Excel/CSV)"]
    
    E["Electron 渲染进程"] --> F["React 应用层"]
    F --> G["页面组件 (3大模块)"]
    F --> H["状态管理 (Zustand)"]
    F --> I["UI 组件库"]
    
    G --> J["运单筛选首页"]
    G --> K["温度复核窗口"]
    G --> L["承运商评分"]
    
    H --> M["Mock 数据层"]
    M --> N["IndexedDB / JSON"]
```

## 2. 技术选型说明

| 层级 | 技术 | 版本 | 说明 |
|------|------|------|------|
| 桌面框架 | Electron | ^30.0 | 跨平台桌面应用打包 |
| 前端框架 | React | ^18.2 | 组件化 UI 开发 |
| 语言 | TypeScript | ^5.4 | 类型安全 |
| 构建工具 | Vite | ^5.2 | 快速开发构建 |
| 样式方案 | Tailwind CSS | ^3.4 | 原子化 CSS |
| 状态管理 | Zustand | ^4.5 | 轻量状态管理 |
| 图表库 | Recharts | ^2.12 | 温度曲线绘制 |
| 图标库 | Lucide React | ^0.378 | 统一图标体系 |
| 导出库 | xlsx | ^0.18.5 | Excel 导出 |
| 路由 | React Router | ^6.23 | 前端路由 |

## 3. 路由定义

| 路由 | 页面 | 说明 |
|------|------|------|
| / | 运单筛选首页 | 默认首页，运单列表和筛选 |
| /review | 温度复核窗口 | 批量温度复核，支持运单切换 |
| /carrier-score | 承运商评分 | 承运商评分对比和导出 |

## 4. 数据模型

### 4.1 核心数据结构

```typescript
// 运单信息
interface Waybill {
  id: string;
  waybillNo: string;
  customer: string;
  route: string;
  carrier: string;
  productName: string;
  tempZone: string; // 温区：冷藏/冷冻/恒温
  tempMin: number;  // 温度下限
  tempMax: number;  // 温度上限
  startTime: string;
  endTime: string;
  startLocation: string;
  endLocation: string;
  status: 'pending' | 'reviewing' | 'qualified' | 'unqualified';
  riskCount: number;
}

// 温度数据点
interface TempPoint {
  time: string;
  timestamp: number;
  temperature: number;
  humidity?: number;
  location?: string;
}

// 风险点
interface RiskPoint {
  id: string;
  type: 'precool_fail' | 'unload_wait' | 'data_gap' | 'over_temp' | 'fluctuation';
  typeName: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  maxTemp?: number;
  minTemp?: number;
  description: string;
  status: 'suspected' | 'confirmed' | 'dismissed';
  judgeResult?: 'qualified' | 'unqualified';
  auditOpinion?: string;
}

// 复核记录
interface ReviewRecord {
  waybillId: string;
  reviewer: string;
  reviewTime: string;
  riskPoints: RiskPoint[];
  overallResult: 'qualified' | 'unqualified';
  overallOpinion: string;
}

// 承运商评分
interface CarrierScore {
  carrier: string;
  totalWaybills: number;
  overTempCount: number;
  overTempRate: number;
  explanationCompleteRate: number;
  disputeRate: number;
  totalScore: number;
  rank: number;
}
```

### 4.2 Mock 数据规划

- 生成 50-100 条模拟运单数据
- 每条运单包含 200-500 个温度数据点
- 模拟 3-5 家承运商
- 模拟 5-10 个客户
- 模拟多条运输线路
- 温区分为：冷藏(2-8℃)、冷冻(-18℃以下)、恒温(15-25℃)

## 5. 目录结构

```
src/
├── components/          # 公共组件
│   ├── Layout/         # 布局组件
│   ├── TempChart/      # 温度曲线图组件
│   ├── RiskList/       # 风险点列表组件
│   ├── DataTable/      # 数据表格组件
│   └── common/         # 通用 UI 组件
├── pages/              # 页面组件
│   ├── HomePage.tsx    # 运单筛选首页
│   ├── ReviewPage.tsx  # 温度复核窗口
│   └── ScorePage.tsx   # 承运商评分
├── store/              # 状态管理
│   ├── waybillStore.ts
│   ├── reviewStore.ts
│   └── scoreStore.ts
├── data/               # Mock 数据
│   ├── waybills.ts
│   ├── tempData.ts
│   └── carriers.ts
├── utils/              # 工具函数
│   ├── tempAnalysis.ts # 温度分析算法
│   ├── export.ts       # 导出工具
│   └── format.ts       # 格式化工具
├── types/              # 类型定义
│   └── index.ts
├── App.tsx
├── main.tsx
└── index.css
```

## 6. 温度分析算法

### 6.1 风险点识别规则

1. **起运前未预冷**：起运后前 30 分钟内温度高于温区上限
2. **卸货等待过长**：温度接近上限且位置在终点附近持续超过 60 分钟
3. **途中连续缺点**：连续 3 个以上数据点缺失（间隔 > 15 分钟）
4. **超温**：连续 10 分钟以上温度超出温区范围
5. **温度波动**：30 分钟内温度波动超过 5℃

### 6.2 评分规则

- 超温次数：权重 40%，次数越少得分越高
- 解释完整率：权重 30%，稽核意见填写完整率
- 签收争议率：权重 30%，客户投诉争议率
- 综合得分 = 100 - (超温率×40 + (1-解释完整率)×30 + 争议率×30)
