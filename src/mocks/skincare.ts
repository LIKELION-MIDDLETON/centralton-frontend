import type { DashboardData, FirewallResult } from '../types/skincare';

export const demoDashboard: DashboardData = {
  userName: '서윤',
  dateLabel: '8월 17일 · 월요일',
  reason:
    '어제보다 습도가 18% 낮아져 보습 단계를 하나 늘리고, 장벽 제품을 충분히 사용합니다.',
  morning: [
    {
      id: 'am-cleanser',
      order: 1,
      category: '세안',
      product: '라운드랩 약산성 클렌저',
      instruction: '미온수로 30초, 볼은 가볍게',
    },
    {
      id: 'am-serum',
      order: 2,
      category: '진정',
      product: '토리든 밸런스 세럼',
      instruction: '양 볼과 이마에 한 방울씩',
      wait: '60초 기다리기',
      new: true,
    },
    {
      id: 'am-cream',
      order: 3,
      category: '보습',
      product: '에스트라 장벽 크림',
      instruction: '완두콩 한 알 크기로 얇게',
    },
    {
      id: 'am-sun',
      order: 4,
      category: 'UV',
      product: '라운드랩 자작나무 선크림',
      instruction: '얼굴과 목에 두 손가락 길이',
    },
  ],
  evening: [
    {
      id: 'pm-cleanser',
      order: 1,
      category: '세안',
      product: '라운드랩 약산성 클렌저',
      instruction: '미온수로 40초, 문지르지 않기',
    },
    {
      id: 'pm-aha',
      order: 2,
      category: '각질 케어',
      product: 'AHA 리파이닝 토너',
      instruction: '화장솜 없이 이마와 코에만 얇게',
      wait: '60초 기다리기',
    },
    {
      id: 'pm-cream',
      order: 3,
      category: '장벽',
      product: '에스트라 장벽 크림',
      instruction: '건조한 부위에 한 번 더 덧바르기',
    },
  ],
  recovery: [
    {
      id: 'recovery-cleanser',
      order: 1,
      category: '세안',
      product: '라운드랩 약산성 클렌저',
      instruction: '미온수로 짧게, 문지르지 않기',
    },
    {
      id: 'recovery-ampoule',
      order: 2,
      category: '진정',
      product: '센텔라 회복 앰플',
      instruction: '붉어진 볼부터 두 방울씩',
      wait: '90초 기다리기',
    },
    {
      id: 'recovery-cream',
      order: 3,
      category: '장벽',
      product: '에스트라 장벽 크림',
      instruction: '건조한 부위에 한 번 더 덧바르기',
    },
  ],
  forecast: [
    { day: '오늘', weather: '맑음', temperature: 28, uv: 7, risk: 'uv' },
    { day: '화', weather: '구름', temperature: 27, uv: 5, risk: 'calm' },
    { day: '수', weather: '비', temperature: 24, uv: 2, risk: 'calm' },
    { day: '목', weather: '맑음', temperature: 29, uv: 8, risk: 'uv' },
    { day: '금', weather: '건조', temperature: 30, uv: 7, risk: 'dry' },
  ],
  metrics: [
    {
      key: 'redness',
      label: '홍조',
      value: 38,
      change: -8,
      confidence: 92,
      kind: 'visual',
    },
    {
      key: 'texture',
      label: '피부결',
      value: 72,
      change: 5,
      confidence: 89,
      kind: 'visual',
    },
    {
      key: 'pores',
      label: '모공',
      value: 44,
      change: -2,
      confidence: 86,
      kind: 'visual',
    },
    {
      key: 'dryness',
      label: '건조 위험',
      value: 68,
      change: 12,
      confidence: 78,
      kind: 'estimated',
    },
  ],
  modules: [
    {
      id: 'core-clean',
      name: '약산성 클렌저',
      role: '코어',
      count: 7,
      owned: true,
      summary:
        '세안 뒤 당김을 줄이고 매일의 루틴을 안정시키는 기본 모듈이에요.',
      howToUse: '아침·저녁 미온수와 함께 30초간 부드럽게 사용해요.',
      expectedEffect:
        '세안 후 건조한 느낌을 덜고 다음 보습 단계가 편안하게 올라가요.',
      products: [
        {
          id: 'core-clean-product',
          name: '약산성 클렌저',
          brand: '라운드랩',
          description: '피부 장벽을 고려한 순한 세안 젤 타입',
          price: 8900,
        },
      ],
    },
    {
      id: 'core-cream',
      name: '장벽 보습 크림',
      role: '코어',
      count: 7,
      summary: '건조함과 각질 고민을 매일 관리하는 보습 중심 모듈이에요.',
      howToUse: '세안과 세럼 뒤, 건조한 볼부터 완두콩 한 알 크기로 펴 발라요.',
      expectedEffect:
        '수분이 빠르게 날아가는 느낌을 줄이고 편안한 보습감을 기대해요.',
      products: [
        {
          id: 'core-cream-product',
          name: '장벽 보습 크림',
          brand: '에스트라',
          description: '건조한 부위를 위한 크림 텍스처 보습제',
          price: 18900,
        },
        {
          id: 'core-cream-mask',
          name: '수분 장벽 마스크',
          brand: '마녀공장',
          description: '주 2회 사용하는 집중 보습 마스크',
          price: 12900,
        },
      ],
    },
    {
      id: 'adapt-calm',
      name: '센텔라 진정 앰플',
      role: '적응',
      count: 4,
      summary: '붉어짐이 신경 쓰이는 날에만 꺼내 쓰는 진정 모듈이에요.',
      howToUse:
        '저녁 세안 뒤 붉어진 볼부터 두 방울씩 눌러 바르고 90초 기다려요.',
      expectedEffect:
        '예민하게 느껴지는 날 피부를 편안하게 다독이는 데 도움을 줘요.',
      products: [
        {
          id: 'adapt-calm-product',
          name: '센텔라 진정 앰플',
          brand: '토리든',
          description: '붉어진 부위에 가볍게 레이어링하는 앰플',
          price: 16900,
        },
        {
          id: 'adapt-calm-gel',
          name: '시카 수딩 젤',
          brand: '셀퓨전씨',
          description: '열감이 올라온 날 얇게 바르는 수딩 젤',
          price: 11900,
        },
      ],
    },
    {
      id: 'adapt-uv',
      name: 'UV 쉴드',
      role: '적응',
      count: 5,
      summary: '자외선 지수가 높은 날 아침 루틴에 더하는 보호 모듈이에요.',
      howToUse: '아침 보습 뒤 얼굴과 목에 두 손가락 길이만큼 펴 발라요.',
      expectedEffect:
        '낮 동안 자외선 노출로 인한 부담을 줄이는 데 도움을 줘요.',
      products: [
        {
          id: 'adapt-uv-product',
          name: '자작나무 선크림',
          brand: '라운드랩',
          description: '백탁이 적고 촉촉하게 마무리되는 자외선 차단제',
          price: 14900,
        },
        {
          id: 'adapt-uv-stick',
          name: 'UV 리터치 스틱',
          brand: '아비브',
          description: '외출 중 덧바르기 좋은 휴대용 스틱',
          price: 17900,
        },
      ],
    },
    {
      id: 'rescue',
      name: 'SOS 회복 밤',
      role: '비상',
      count: 2,
      summary:
        '자극이 느껴질 때 기능성 단계를 멈추고 회복에 집중하는 모듈이에요.',
      howToUse: '의심 제품을 멈춘 뒤 밤 단계에서 붉어진 부위에 얇게 덧발라요.',
      expectedEffect:
        '자극이 있는 날 피부를 더 건드리지 않고 보호막을 보완해요.',
      products: [
        {
          id: 'rescue-product',
          name: 'SOS 회복 밤',
          brand: '닥터지',
          description: '건조하고 자극받은 부위에 쓰는 밀도 높은 밤',
          price: 15900,
        },
      ],
    },
  ],
};

export const demoFirewallResult: FirewallResult = {
  productName: '레티놀 0.3% 리뉴 세럼',
  status: 'caution',
  summary: '오늘 저녁에는 함께 사용하지 않는 편이 안전해요.',
  detail:
    '최근 붉어짐 피드백과 이번 주 건조 위험을 고려해 각질 케어 토너와 같은 날 사용하지 않도록 조정합니다.',
  pausedProduct: 'AHA 리파이닝 토너',
  replacement: '센텔라 진정 앰플',
  adjustedEvening: [
    {
      id: 'pm-cleanser',
      order: 1,
      category: '세안',
      product: '라운드랩 약산성 클렌저',
      instruction: '미온수로 40초, 문지르지 않기',
    },
    {
      id: 'pm-ampoule',
      order: 2,
      category: '진정',
      product: '센텔라 진정 앰플',
      instruction: '붉어진 볼부터 가볍게 눌러 바르기',
      wait: '90초 기다리기',
      new: true,
    },
    {
      id: 'pm-cream',
      order: 3,
      category: '장벽',
      product: '에스트라 장벽 크림',
      instruction: '건조한 부위에 한 번 더 덧바르기',
    },
  ],
};
