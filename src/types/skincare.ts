export type TabKey = 'today' | 'scan' | 'skin';

export type ScanStage =
  | 'idle'
  | 'qcIssue'
  | 'capturing'
  | 'analyzing'
  | 'result'
  | 'error';

export interface RecommendationStep {
  id: string;
  order: number;
  slot: string;
  product: string;
  instruction: string;
}
