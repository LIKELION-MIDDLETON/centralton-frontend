/**
 * Normalized recommendation contract used by the app.
 *
 * The API may use Korean keys while the Spring response uses English keys.
 * Keep that wire-format detail out of screens and hooks; the adapter is the
 * only boundary that reads either representation.
 */

export const MAX_RECOMMENDED_PRODUCTS = 7;

/** The three products that can belong to the basic application routine. */
export type CoreRoutineSlotKey = 'toner' | 'lotion' | 'cream';

/** Known product categories. Unknown backend values stay safe as `unknown`. */
export type RecommendationSlotKey =
  | CoreRoutineSlotKey
  | 'cleanser'
  | 'remover'
  | 'essence'
  | 'serum'
  | 'sunCare'
  | 'mist'
  | 'specialCare'
  | 'unknown';

/** Display label from the backend, retained for product cards. */
export type RecommendationSlot = string;

/** Auxiliary sections are groupings, not additional application steps. */
export type RecommendationSupplementalGroup =
  | 'cleanser/remover'
  | 'essence/serum'
  | 'sun-care'
  | 'mist/special-care'
  | 'other';

export type RecommendationProductSection = 'basicRoutine' | 'recommendedTogether';

export interface MedicalAdvice {
  recommended: boolean;
  reasons: string[];
}

export interface RecommendationProduct {
  /** Backend product identifier, retained for detail links and future saves. */
  id?: string | null;
  /** Backend-provided product detail URL, when available. */
  productUrl?: string | null;
  /** Backend-enriched HTTPS product preview image, when available. */
  imageUrl?: string | null;
  /**
   * Server-declared application order for the three basic routine slots.
   * `null` means that this product is not assigned an application order.
   * Never infer or renumber this value on the client.
   */
  applicationOrder: number | null;
  /** Server display/card order only. It is not a usage sequence. */
  displayOrder: number;
  /** Backend display label, e.g. `토너` or `cleanser`. */
  slot: RecommendationSlot;
  /** Canonical category used for safe grouping without changing the label. */
  slotKey: RecommendationSlotKey;
  /** Optional server grouping label; absence is valid. */
  usageGroup: string | null;
  /** Whether the server assigned this product to the core routine. */
  isCoreRoutine: boolean;
  /** Safe UI grouping that does not imply an application order. */
  section: RecommendationProductSection;
  /** Derived only for auxiliary grouping; null for the basic routine. */
  supplementalGroup: RecommendationSupplementalGroup | null;
  goodsNo: string;
  brand: string;
  name: string;
  /** Deprecated purchase-price alias, retained only as a fallback. */
  price: number | null;
  dailyPrice: number | null;
  dailyUsage: string | null;
  totalCapacity: string | null;
  salePrice: number | null;
  recommendationReason: string | null;
  suitability: Record<string, number | null>;
  suitabilitySource: string | null;
  functionalInfo: string;
  unscented: boolean;
  comedogenicScore: number | null;
  /**
   * @deprecated Transitional alias for screens that have not moved to the
   * applicationOrder/displayOrder split yet. New consumers must use the
   * explicit fields above; this alias must not be treated as a usage order.
   */
  order: number;
}

export type ReflectedSurvey = Record<string, unknown>;

export interface RecommendationPurchaseOption {
  /** Server-calculated kit duration. Current contract exposes 14 and 28 days. */
  durationDays: number;
  label: string;
  /** AI daily total multiplied by duration; null means the option is unavailable. */
  totalPrice: number | null;
}

export interface RecommendationResult {
  diagnosis: string;
  headline: string;
  summary: string;
  confidence: number;
  triage: string;
  medicalAdvice: MedicalAdvice;
  reflectedSurvey?: ReflectedSurvey | null;
  /** A recommendation bundle may contain zero to seven products. */
  products: RecommendationProduct[];
  /** Deprecated purchase total; null when the server does not provide it. */
  totalPrice: number | null;
  /** Canonical one-day estimate; null when the server does not provide it. */
  dailyTotal: number | null;
  /** Backend-authoritative virtual kit prices derived from the AI daily total. */
  purchaseOptions: RecommendationPurchaseOption[];
  analysisSummary?: string | null;
  careRecommendations?: string[];
  disclaimer?: string | null;
}
