import type {
  RecommendationProduct,
  RecommendationResult,
  ReflectedSurvey,
} from '../types/recommendation';

type UnknownRecord = Record<string, unknown>;

const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const firstValue = (record: UnknownRecord, keys: string[]) => {
  for (const key of keys) {
    if (record[key] !== undefined) {
      return record[key];
    }
  }

  return undefined;
};

const asString = (value: unknown, fallback = '') =>
  typeof value === 'string' ? value : value === undefined || value === null ? fallback : String(value);

const asNullableString = (value: unknown) =>
  value === undefined || value === null ? null : asString(value);

const asNumber = (value: unknown, fallback = 0) => {
  if (value === undefined || value === null || value === '') {
    return fallback;
  }
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const asBoolean = (value: unknown, fallback = false) => {
  if (typeof value === 'boolean') {
    return value;
  }
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (normalized === 'true' || normalized === 'yes' || normalized === '1') {
      return true;
    }
    if (normalized === 'false' || normalized === 'no' || normalized === '0') {
      return false;
    }
  }
  if (typeof value === 'number') {
    return value !== 0;
  }
  return fallback;
};

const asStringArray = (value: unknown) => {
  if (Array.isArray(value)) {
    return value.filter(item => typeof item === 'string').map(item => item.trim()).filter(Boolean);
  }
  if (typeof value === 'string' && value.trim()) {
    return [value.trim()];
  }
  return [];
};

const asSurvey = (value: unknown): ReflectedSurvey | null | undefined => {
  if (value === undefined) {
    return undefined;
  }
  return isRecord(value) ? value : null;
};

const asSuitability = (value: unknown) => {
  if (!isRecord(value)) {
    return {};
  }

  return Object.entries(value).reduce<Record<string, number | null>>((result, [key, item]) => {
    if (item === null || item === undefined || item === '') {
      result[key] = null;
    } else {
      const parsed = Number(item);
      result[key] = Number.isFinite(parsed) ? parsed : null;
    }
    return result;
  }, {});
};

const adaptProduct = (raw: UnknownRecord, index: number): RecommendationProduct => ({
  order: asNumber(firstValue(raw, ['order', '순서']), index + 1),
  slot: asString(firstValue(raw, ['slot', '슬롯'])),
  goodsNo: asString(firstValue(raw, ['goodsNo', 'goods_no'])),
  brand: asString(firstValue(raw, ['brand', '브랜드'])),
  name: asString(firstValue(raw, ['name', '제품명'])),
  price: asNumber(firstValue(raw, ['price', '가격'])),
  suitability: asSuitability(firstValue(raw, ['suitability', '적합도'])),
  suitabilitySource: asNullableString(firstValue(raw, ['suitabilitySource', '적합도출처'])),
  functionalInfo: asString(firstValue(raw, ['functionalInfo', '고시'])),
  unscented: asBoolean(firstValue(raw, ['unscented', '무향'])),
  comedogenicScore: (() => {
    const rawScore = firstValue(raw, ['comedogenicScore', '코메도']);
    return rawScore === undefined || rawScore === null || rawScore === ''
      ? null
      : asNumber(rawScore, 0);
  })(),
});

const adaptProducts = (value: unknown) => {
  if (!Array.isArray(value)) {
    return [];
  }

  // The API currently exposes up to three fixed application slots.  Trim an
  // unexpectedly larger response at the adapter boundary so every consumer
  // remains safe without inventing additional slots.
  return value
    .filter(isRecord)
    .slice(0, 3)
    .map((item, index) => adaptProduct(item, index));
};

/**
 * Convert the Korean-keyed AI v5 payload (or an equivalent English fixture)
 * into the stable frontend contract.
 */
export const normalizeRecommendation = (payload: unknown): RecommendationResult => {
  const raw = isRecord(payload) ? payload : {};
  const rawMedicalAdviceValue = firstValue(raw, ['medicalAdvice', '의료상담']);
  const rawMedicalAdvice = isRecord(rawMedicalAdviceValue)
    ? rawMedicalAdviceValue
    : undefined;
  const topLevelMedicalAdvice =
    firstValue(raw, ['medicalAdviceRecommended', '의료상담권고']) ??
    (typeof rawMedicalAdviceValue === 'boolean' ? rawMedicalAdviceValue : undefined);
  const products = adaptProducts(firstValue(raw, ['products', '구성']));
  const totalPriceValue = firstValue(raw, ['totalPrice', '총액']);

  return {
    diagnosis: asString(firstValue(raw, ['diagnosis', '진단'])),
    headline: asString(firstValue(raw, ['headline', '헤드라인'])),
    summary: asString(firstValue(raw, ['summary', '요약'])),
    confidence: asNumber(firstValue(raw, ['confidence', '신뢰도'])),
    triage: asString(firstValue(raw, ['triage', '트리아지'])),
    medicalAdvice: {
      recommended: asBoolean(
        firstValue(rawMedicalAdvice ?? {}, ['recommended', '권고', '의료상담권고']) ??
          topLevelMedicalAdvice,
      ),
      reasons: asStringArray(
        firstValue(rawMedicalAdvice ?? {}, ['reasons', '사유', '의료권고사유']) ??
          firstValue(raw, ['medicalAdviceReasons', '의료권고사유']),
      ),
    },
    reflectedSurvey: asSurvey(firstValue(raw, ['reflectedSurvey', '반영된설문'])),
    products,
    totalPrice: asNumber(
      totalPriceValue,
      products.reduce((sum, product) => sum + product.price, 0),
    ),
    analysisSummary: (() => {
      const value = firstValue(raw, ['analysisSummary', '분석요약']);
      return value === undefined ? undefined : asNullableString(value);
    })(),
    careRecommendations: (() => {
      const value = firstValue(raw, ['careRecommendations', '생활수칙']);
      return value === undefined ? undefined : asStringArray(value);
    })(),
    disclaimer: (() => {
      const value = firstValue(raw, ['disclaimer', '고지사항']);
      return value === undefined ? undefined : asNullableString(value);
    })(),
  };
};

export const adaptRecommendationResponse = normalizeRecommendation;
