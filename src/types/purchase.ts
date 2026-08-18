export type ModuleDetailSource = 'kitRecommendation' | 'app';

export type PurchaseDuration = '2weeks' | '4weeks';

export interface CartSummary {
  moduleId: string;
  duration: PurchaseDuration;
  productIds: string[];
}
