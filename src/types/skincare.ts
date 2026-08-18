export type TabKey = 'today' | 'scan' | 'pack' | 'skin';
export type RoutinePeriod = 'morning' | 'evening';
export type ScanStage =
  | 'idle'
  | 'qcIssue'
  | 'capturing'
  | 'analyzing'
  | 'result'
  | 'firewall';

export interface RoutineStep {
  id: string;
  order: number;
  category: string;
  product: string;
  instruction: string;
  wait?: string;
  new?: boolean;
}

export interface SkinMetric {
  key: string;
  label: string;
  value: number;
  change: number;
  confidence: number;
  kind: 'visual' | 'estimated';
}

export interface ForecastDay {
  day: string;
  weather: string;
  temperature: number;
  uv: number;
  risk: 'calm' | 'dry' | 'uv';
}

export interface ProductModule {
  id: string;
  name: string;
  role: string;
  count: number;
  owned?: boolean;
  summary: string;
  howToUse: string;
  expectedEffect: string;
  products: ModuleProduct[];
}

export interface ModuleProduct {
  id: string;
  name: string;
  brand: string;
  description: string;
  price: number;
}

export interface DashboardData {
  userName: string;
  dateLabel: string;
  reason: string;
  morning: RoutineStep[];
  evening: RoutineStep[];
  recovery: RoutineStep[];
  forecast: ForecastDay[];
  metrics: SkinMetric[];
  modules: ProductModule[];
}

export interface FirewallResult {
  productName: string;
  status: 'caution';
  summary: string;
  detail: string;
  pausedProduct: string;
  replacement: string;
  adjustedEvening: RoutineStep[];
}
