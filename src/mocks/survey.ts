import type { SurveyAnswers, SurveyQuestion } from '../types/survey';

export const surveyQuestions: SurveyQuestion[] = [
  {
    id: 'skinType',
    prompt: '피부 타입은 어떻게 되나요?',
    mode: 'single',
    options: [
      { id: 'dry', label: '건성' },
      { id: 'oily', label: '지성' },
      { id: 'combination', label: '복합성(T존 지성/볼 건성)' },
      { id: 'dehydrated-oily', label: '수부지(속건조 지성)' },
      { id: 'sensitive', label: '민감성' },
      { id: 'unknown', label: '잘 모르겠음' },
    ],
  },
  {
    id: 'concerns',
    prompt: '가장 신경 쓰이는 고민은 무엇인가요?',
    mode: 'multiple',
    options: [
      { id: 'acne', label: '여드름/뾰루지' },
      { id: 'pores', label: '블랙헤드/모공' },
      { id: 'redness', label: '홍조/붉은기' },
      { id: 'dryness', label: '건조함/각질' },
      { id: 'pigmentation', label: '색소침착/기미' },
      { id: 'aging', label: '주름/탄력저하' },
      { id: 'itching', label: '가려움/따가움' },
      { id: 'none', label: '특별한 고민 없음', exclusive: true },
    ],
  },
  {
    id: 'duration',
    prompt: '위 고민은 얼마나 지속되었나요?',
    mode: 'single',
    options: [
      { id: 'none', label: '해당 없음' },
      { id: 'week', label: '1주 이내' },
      { id: 'month', label: '1~4주' },
      { id: 'quarter', label: '1~3개월' },
      { id: 'long', label: '3개월 이상' },
    ],
  },
  {
    id: 'areas',
    prompt: '주로 어느 부위에 나타나나요?',
    mode: 'multiple',
    options: [
      { id: 'forehead', label: '이마' },
      { id: 'nose', label: '코(T존)' },
      { id: 'cheeks', label: '볼' },
      { id: 'chin', label: '턱' },
      { id: 'eyes', label: '눈가' },
      { id: 'full', label: '얼굴 전체', exclusive: true },
      { id: 'none', label: '해당 없음', exclusive: true },
    ],
  },
  {
    id: 'reactivity',
    prompt: '새로운 화장품을 사용하면 트러블(자극/뾰루지 등)이 잘 생기나요?',
    mode: 'single',
    options: [
      { id: 'never', label: '전혀 그렇지 않다' },
      { id: 'sometimes', label: '가끔 그렇다' },
      { id: 'often', label: '자주 그렇다' },
    ],
  },
  {
    id: 'diagnosis',
    prompt: '피부 질환으로 진단받은 적이 있나요?',
    mode: 'single',
    options: [
      { id: 'none', label: '없음' },
      { id: 'atopic', label: '아토피피부염' },
      { id: 'severe-acne', label: '여드름(중증)' },
      { id: 'seborrheic', label: '지루성피부염' },
      { id: 'psoriasis', label: '건선' },
      {
        id: 'other',
        label: '기타(직접 입력)',
        requiresText: true,
        inputLabel: '기타 진단명',
        inputPlaceholder: '진단받은 질환을 입력해 주세요',
      },
    ],
  },
];

export const demoSurveyAnswers: SurveyAnswers = {
  skinType: ['dry'],
  concerns: ['pores', 'dryness', 'pigmentation'],
  duration: ['long'],
  areas: ['chin', 'cheeks'],
  reactivity: ['sometimes'],
  diagnosis: ['atopic'],
};
