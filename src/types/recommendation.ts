/**
 * Normalized recommendation contract used by the app.
 *
 * The AI response is Korean-keyed.  Keep that wire format out of screens and
 * hooks; `normalizeRecommendation` is the only boundary that reads it.
 */

export type RecommendationSlot = '토너' | '로션' | '크림' | string;

export interface MedicalAdvice {
  recommended: boolean;
  reasons: string[];
}

export interface RecommendationProduct {
  /** Application order (토너 → 로션/워터·밀크 → 크림), not an AM/PM schedule. */
  order: number;
  slot: RecommendationSlot;
  goodsNo: string;
  brand: string;
  name: string;
  price: number;
  suitability: Record<string, number | null>;
  suitabilitySource: string | null;
  functionalInfo: string;
  unscented: boolean;
  comedogenicScore: number | null;
}

export type ReflectedSurvey = Record<string, unknown>;

export interface RecommendationResult {
  diagnosis: string;
  headline: string;
  summary: string;
  confidence: number;
  triage: string;
  medicalAdvice: MedicalAdvice;
  reflectedSurvey?: ReflectedSurvey | null;
  /** AI may return no candidates, or one to three candidates. */
  products: RecommendationProduct[];
  totalPrice: number;
  analysisSummary?: string | null;
  careRecommendations?: string[];
  disclaimer?: string | null;
}
