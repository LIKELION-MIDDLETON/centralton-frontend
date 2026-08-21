import type {
  RecommendationProduct,
  RecommendationProductSection,
  RecommendationResult,
  RecommendationSlotKey,
  RecommendationSupplementalGroup,
  ReflectedSurvey,
} from '../types/recommendation';
import { MAX_RECOMMENDED_PRODUCTS } from '../types/recommendation';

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
  typeof value === 'string'
    ? value
    : value === undefined || value === null
      ? fallback
      : String(value);

const asNullableString = (value: unknown) =>
  value === undefined || value === null ? null : asString(value);

const asNumber = (value: unknown, fallback = 0) => {
  if (value === undefined || value === null || value === '') {
    return fallback;
  }
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const asNullableNumber = (value: unknown): number | null => {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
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

const normalizedSlotValue = (value: string) =>
  value.trim().toLowerCase().replace(/[\s_\-/·∙ㆍ]+/g, '');

/**
 * Convert backend slot labels to a small stable vocabulary for grouping.
 * The original label remains on `product.slot` for display and unknown values
 * never make the adapter throw.
 */
export const slotKeyFor = (slot: string): RecommendationSlotKey => {
  const value = normalizedSlotValue(slot);

  if (value.includes('토너') || value.includes('toner') || value.includes('skin/toner')) {
    return 'toner';
  }
  if (
    value.includes('로션') ||
    value.includes('lotion') ||
    value.includes('워터밀크') ||
    value.includes('watermilk') ||
    value.includes('에멀전') ||
    value.includes('emulsion')
  ) {
    return 'lotion';
  }
  if (value.includes('크림') || value.includes('cream')) {
    return 'cream';
  }
  if (value.includes('클렌저') || value.includes('클렌징') || value.includes('cleanser')) {
    return 'cleanser';
  }
  if (value.includes('리무버') || value.includes('remover')) {
    return 'remover';
  }
  if (value.includes('에센스') || value.includes('essence')) {
    return 'essence';
  }
  if (value.includes('세럼') || value.includes('serum') || value.includes('앰플') || value.includes('ampoule')) {
    return 'serum';
  }
  if (value.includes('선케어') || value.includes('선크림') || value.includes('suncare') || value.includes('sunscreen')) {
    return 'sunCare';
  }
  if (value.includes('미스트') || value.includes('mist')) {
    return 'mist';
  }
  if (value.includes('스페셜') || value.includes('specialcare') || value.includes('special')) {
    return 'specialCare';
  }

  return 'unknown';
};

const supplementalGroupFor = (
  slotKey: RecommendationSlotKey,
): RecommendationSupplementalGroup | null => {
  switch (slotKey) {
    case 'cleanser':
    case 'remover':
      return 'cleanser/remover';
    case 'essence':
    case 'serum':
      return 'essence/serum';
    case 'sunCare':
      return 'sun-care';
    case 'mist':
    case 'specialCare':
      return 'mist/special-care';
    case 'unknown':
      return 'other';
    default:
      return null;
  }
};

const sectionFor = (isCoreRoutine: boolean): RecommendationProductSection =>
  isCoreRoutine ? 'basicRoutine' : 'recommendedTogether';

const adaptProduct = (raw: UnknownRecord, index: number): RecommendationProduct => {
  const slot = asString(firstValue(raw, ['slot', '슬롯']));
  const slotKey = slotKeyFor(slot);
  const explicitApplicationOrder = firstValue(raw, [
    'applicationOrder',
    'application_order',
    '사용순서',
  ]);
  // `order`/`순서` is a display position in the recommendation bundle. Only an
  // explicit applicationOrder or the legacy first-three display positions can
  // create a basic routine step.
  const legacyDisplayOrder = firstValue(raw, ['order', '순서']);
  const displayOrder = asNumber(
    firstValue(raw, ['displayOrder', 'display_order', 'cardOrder', '카드순서', '표시순서']),
    asNumber(legacyDisplayOrder, index + 1),
  );
  const applicationOrder =
    explicitApplicationOrder === undefined
      ? displayOrder >= 1 && displayOrder <= 3
        ? displayOrder
        : null
      : asNullableNumber(explicitApplicationOrder);
  // A non-null server applicationOrder is authoritative, including when the
  // slot label is diagnosis-specific. Legacy payloads without that field may
  // use the first three canonical display slots as a compatibility fallback;
  // an explicit null is never rewritten.
  const isCoreRoutine =
    applicationOrder !== null && applicationOrder >= 1 && applicationOrder <= 3;

  return {
    applicationOrder,
    displayOrder,
    slot,
    slotKey,
    usageGroup: asNullableString(firstValue(raw, ['usageGroup', 'usage_group', '사용그룹'])),
    isCoreRoutine,
    section: sectionFor(isCoreRoutine),
    supplementalGroup: supplementalGroupFor(slotKey),
    id: asNullableString(firstValue(raw, ['id', 'productId', 'product_id'])),
    productUrl: asNullableString(firstValue(raw, ['productUrl', 'product_url', 'url'])),
    imageUrl: asNullableString(
      firstValue(raw, ['imageUrl', 'image_url', 'thumbnailUrl', 'thumbnail_url']),
    ),
    goodsNo: asString(firstValue(raw, ['goodsNo', 'goods_no'])),
    brand: asString(firstValue(raw, ['brand', '브랜드'])),
    name: asString(firstValue(raw, ['name', '제품명'])),
    price: (() => {
      const salePrice = asNullableNumber(firstValue(raw, ['salePrice', '판매가']));
      const legacyPrice = asNullableNumber(firstValue(raw, ['price', '가격']));
      return salePrice ?? legacyPrice;
    })(),
    dailyPrice: asNullableNumber(firstValue(raw, ['dailyPrice', '일일가격'])),
    dailyUsage: asNullableString(
      firstValue(raw, ['dailyUsage', 'dailyVolume', 'daily_usage', '일일용량']),
    ),
    totalCapacity: asNullableString(
      firstValue(raw, ['totalCapacity', 'totalVolume', 'total_capacity', '전체용량']),
    ),
    salePrice: asNullableNumber(firstValue(raw, ['salePrice', '판매가'])),
    recommendationReason: asNullableString(
      firstValue(raw, ['recommendationReason', '추천이유']),
    ),
    suitability: asSuitability(firstValue(raw, ['suitability', '적합도'])),
    suitabilitySource: asNullableString(firstValue(raw, ['suitabilitySource', '적합도출처'])),
    functionalInfo: asString(firstValue(raw, ['functionalInfo', '고시'])),
    unscented: asBoolean(firstValue(raw, ['unscented', '무향'])),
    comedogenicScore: asNullableNumber(firstValue(raw, ['comedogenicScore', '코메도'])),
    // Kept only while existing screens migrate away from the old single-order
    // field. It is never used by the adapter to infer applicationOrder.
    order: displayOrder,
  };
};

const adaptProducts = (value: unknown) => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter(isRecord)
    .map((item, index) => adaptProduct(item, index))
    .map((product, index) => ({ product, index }))
    .sort(
      (left, right) =>
        left.product.displayOrder - right.product.displayOrder || left.index - right.index,
    )
    .slice(0, MAX_RECOMMENDED_PRODUCTS)
    .map(({ product }) => product);
};

const adaptPurchaseOptions = (value: unknown) => {
  if (!Array.isArray(value)) return [];

  const seen = new Set<number>();
  return value
    .filter(isRecord)
    .map(item => ({
      durationDays: asNumber(firstValue(item, ['durationDays', 'duration_days', '기간일수'])),
      label: asString(firstValue(item, ['label', '라벨'])),
      totalPrice: asNullableNumber(firstValue(item, ['totalPrice', 'total_price', '총액'])),
    }))
    .filter(option => {
      if (![14, 28].includes(option.durationDays) || seen.has(option.durationDays)) return false;
      seen.add(option.durationDays);
      return true;
    })
    .sort((left, right) => left.durationDays - right.durationDays)
    .map(option => ({ ...option, label: option.label || `${option.durationDays}일` }));
};

/**
 * Convert the Korean-keyed AI payload (or the equivalent Spring fixture) into
 * the stable frontend contract. This boundary never fabricates an application
 * sequence for auxiliary products and safely accepts zero through seven items.
 */
export const normalizeRecommendation = (payload: unknown): RecommendationResult => {
  const raw = isRecord(payload) ? payload : {};
  const rawMedicalAdviceValue = firstValue(raw, ['medicalAdvice', '의료상담']);
  const rawMedicalAdvice = isRecord(rawMedicalAdviceValue) ? rawMedicalAdviceValue : undefined;
  const topLevelMedicalAdvice =
    firstValue(raw, ['medicalAdviceRecommended', '의료상담권고']) ??
    (typeof rawMedicalAdviceValue === 'boolean' ? rawMedicalAdviceValue : undefined);
  const products = adaptProducts(firstValue(raw, ['products', '구성']));
  const totalPriceValue = firstValue(raw, ['totalPrice', '총액']);
  const dailyTotalValue = firstValue(raw, ['dailyTotal', 'totalPriceDaily', '총액_일일']);
  const fallbackTotalPrice = products.reduce(
    (sum, product) => sum + (product.salePrice ?? product.price ?? 0),
    0,
  );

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
    totalPrice:
      totalPriceValue === null
        ? null
        : totalPriceValue === undefined
          ? fallbackTotalPrice
          : asNullableNumber(totalPriceValue),
    dailyTotal: asNullableNumber(dailyTotalValue),
    purchaseOptions: adaptPurchaseOptions(
      firstValue(raw, ['purchaseOptions', 'purchase_options', '구매옵션']),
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
