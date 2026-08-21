import { normalizeRecommendation } from '../services/recommendationAdapter';

/**
 * Demo-only wire payload.  It is intentionally kept behind the service
 * boundary until the photo/recommendation API is available.
 */
export const demoRecommendationResponse = {
  진단: '건조·민감 경향',
  헤드라인: '가볍게 진정하고 수분을 채우는 루틴',
  요약: '자극을 줄이면서 피부 장벽을 편안하게 보습해 주세요.',
  신뢰도: 0.72,
  트리아지: '미용케어',
  의료상담권고: false,
  의료권고사유: [],
  반영된설문: {
    피부타입: '건성',
    고민: ['건조함/각질', '홍조/붉은기'],
  },
  분석요약: '설문과 데모 분석 결과를 바탕으로 구성한 예시입니다.',
  생활수칙: ['세안 후 물기가 남아 있을 때 첫 제품을 발라 주세요.'],
  고지사항: '이 결과는 실제 진단이나 치료를 대신하지 않습니다.',
  총액: 54800,
  총액_일일: 4000,
  purchaseOptions: [
    { durationDays: 14, label: '2주', totalPrice: 56000 },
    { durationDays: 28, label: '4주', totalPrice: 112000 },
  ],
  구성: [
    {
      순서: 1,
      applicationOrder: 1,
      슬롯: '토너',
      goods_no: 'A000000182686',
      brand: '에스트라',
      name: '테라크네365 하이드로 액티브 토너',
      가격: 22000,
      적합도: { 보습: 88, 저자극: 82 },
      적합도출처: '실측',
      고시: '수분 공급과 편안한 피부결 정돈',
      무향: true,
      코메도: 0,
    },
    {
      순서: 2,
      applicationOrder: 2,
      슬롯: '로션',
      goods_no: 'A000000154321',
      brand: '라운드랩',
      name: '자작나무 수분 로션',
      가격: 16800,
      적합도: { 보습: 84, 진정: 79 },
      적합도출처: '예측',
      고시: '수분 보충과 장벽 케어',
      무향: true,
      코메도: 1,
    },
    {
      순서: 3,
      applicationOrder: 3,
      슬롯: '크림',
      goods_no: 'A000000176543',
      brand: '일리윤',
      name: '세라마이드 아토 집중 크림',
      가격: 16000,
      적합도: { 보습: 91, 저자극: 86 },
      적합도출처: '실측',
      고시: '세라마이드 기반 보습막 형성',
      무향: true,
      코메도: 1,
    },
  ],
} as const;

export const demoRecommendation = normalizeRecommendation(demoRecommendationResponse);

/**
 * Contract fixture for the maximum-size recommendation bundle. The first
 * three products are the basic routine; the remaining products are grouped as
 * accompanying recommendations and deliberately have no application order.
 */
export const demoSevenProductRecommendationResponse = {
  ...demoRecommendationResponse,
  구성: [
    ...demoRecommendationResponse.구성,
    {
      displayOrder: 4,
      slot: '클렌저',
      goodsNo: 'AUX-CLEANSER',
      brand: '테스트브랜드',
      name: '부드러운 클렌저',
      price: 12000,
      usageGroup: '함께 추천된 제품',
    },
    {
      displayOrder: 5,
      slot: '에센스/세럼',
      goodsNo: 'AUX-SERUM',
      brand: '테스트브랜드',
      name: '수분 세럼',
      price: 18000,
      usageGroup: '함께 추천된 제품',
    },
    {
      displayOrder: 6,
      slot: '선케어',
      goodsNo: 'AUX-SUN',
      brand: '테스트브랜드',
      name: '데일리 선케어',
      price: 15000,
      usageGroup: '함께 추천된 제품',
    },
    {
      displayOrder: 7,
      slot: '미스트/스페셜 케어',
      goodsNo: 'AUX-MIST',
      brand: '테스트브랜드',
      name: '진정 미스트',
      price: 11000,
      usageGroup: '함께 추천된 제품',
    },
  ],
} as const;

export const demoSevenProductRecommendation = normalizeRecommendation(
  demoSevenProductRecommendationResponse,
);

export const demoMedicalRecommendationResponse = {
  diagnosis: '확인이 필요한 피부 상태',
  headline: '제품보다 전문가 상담을 먼저 권해요',
  summary: '지속되는 불편함은 피부과 상담으로 정확히 확인해 주세요.',
  confidence: 0.81,
  triage: '의료상담',
  medicalAdvice: {
    recommended: true,
    reasons: ['지속되는 증상', '설문상 진단 이력'],
  },
  products: [demoRecommendationResponse.구성[0]],
  totalPrice: 22000,
} as const;

export const demoLowConfidenceRecommendationResponse = {
  diagnosis: '추가 확인이 필요한 상태',
  headline: '참고용으로 확인해 주세요',
  summary: '사진 분석 계약이 연결되면 더 정확한 결과를 제공할 수 있어요.',
  confidence: 0.42,
  triage: '참고',
  medicalAdvice: { recommended: false, reasons: [] },
  products: [],
  totalPrice: 0,
} as const;

export const demoOptionalFieldsMissingResponse = {
  diagnosis: '수분 부족 경향',
  headline: '기본 보습부터 시작해 보세요',
  summary: '가벼운 제품부터 순서대로 사용해 주세요.',
  confidence: 0.6,
  triage: '미용케어',
  medicalAdvice: { recommended: false, reasons: [] },
  products: [],
  totalPrice: 0,
} as const;
