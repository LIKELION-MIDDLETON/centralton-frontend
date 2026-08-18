# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

## Stack

React Native 0.87 with TypeScript, targeting iOS and Android from one codebase.

## Users

매일 여러 화장품의 순서와 조합을 직접 판단하기 어려운 사용자. 피부 상태와 날씨가 바뀔 때 오늘 사용할 제품, 변경 이유, 이상반응 시 중단할 제품을 빠르게 확인하고자 한다.

## Product Purpose

사용자의 안전 정보, 피부 사진에서 추정한 시각 특징, 7일 날씨, 보유 화장품과 사용 피드백을 함께 고려해 오늘의 스킨케어 루틴과 주간 팩을 조정하는 적응형 스킨케어 매니저다. 성공 기준은 사용자가 앱을 열자마자 오늘 무엇을 바를지, 왜 어제와 다른지, 문제가 생기면 무엇을 멈출지 이해하는 것이다.

## Positioning

피부 점수나 단발성 제품 추천이 아니라 `피부·날씨·보유 화장품·이상반응`을 한 루틴에 연결하고, 제품이나 상태가 달라지면 실제 사용 순서를 다시 구성한다.

## Operating Context

- 최초 1회 개인정보 동의 후 피부 타입·고민·기간·부위·민감 반응·진단 이력을 선택형 설문으로 등록한다. 모든 문항은 건너뛸 수 있다.
- 정면·좌 45도·우 45도 사진을 안내에 따라 촬영하고 품질 검사를 거친다.
- 매일 `오늘`에서 아침·저녁 루틴을 확인하고 10초 피드백을 남긴다.
- 보유 제품을 추가하면 Skin Firewall이 안전·중복·병용·순서를 보수적으로 확인한다.
- 자극이 생기면 `SOS`로 의심 제품을 멈추고 회복 루틴으로 전환한다.
- 주 1회 재촬영 결과가 다음 주 추천과 피부 기록에 반영된다.

## Capabilities and Constraints

- 최소 내비게이션은 `오늘·스캔·주간 팩·내 피부` 네 탭이며, SOS는 오늘 화면에 항상 노출한다.
- MVP 데모는 로컬 fixture와 화면 상태로 촬영, 분석, 날씨, Firewall, 루틴 재계산, 주간 팩, 피드백, SOS를 시뮬레이션한다.
- 현재 확인된 서버 API는 health 계열뿐이므로 스킨케어 기능을 실제 서버 연동 완료로 표현하지 않는다.
- 수분·피지·민감도는 스마트폰 직접 측정값이 아닌 추정 위험도로 표시한다.
- 피부질환을 확정 진단·치료·처방하지 않으며, 정보가 부족한 타사 제품의 정확한 상호작용을 단정하지 않는다.
- AR Skin Navigation, 실시간 사용량 인식, 웨어러블 연결과 운영자 기능은 이번 사용자 앱 구현 범위에서 제외한다.

## Brand Commitments

- 사용자가 제공한 `DESIGN.md`의 Shopifi-inspired transactional track을 따른다.
- 흰색 캔버스, `#fbfcfc` 크림 표면, 검정 잉크, `#2cad5d` 주요 Olive green accent, `#f1fbf5` 보조 포인트 배경, pill 버튼, 얇은 display와 실용적인 UI 본문 체계를 유지한다.
- 설문은 이 어휘를 더 강하게 증폭한 기능적 맥시멀리즘을 사용한다. 큰 진행 숫자, 교차하는 black/aloe hero, 고밀도 선택 스택이 문항의 순서와 선택 상태를 명확히 전달한다.
- 마케팅용 cinematic dark track과 앱 조작용 light transactional track을 한 화면에서 섞지 않는다.

## Evidence on Hand

- `DESIGN.md`: 사용자가 제공한 시각 시스템 원문.
- `/Users/seokamoto/Documents/중앙톤/centralton-api/docs/skincare-feature-spec.md`: 사용자 흐름, MVP, 안전 및 표현 원칙.
- 실제 사용자 사진, 임상 결과, 실제 추천 결과, 주문 또는 배송 데이터는 없다. 화면의 분석·제품·날씨·기록은 데모 데이터로 명시한다.

## Product Principles

1. 오늘의 행동이 피부 점수보다 먼저 보인다.
2. 안전 규칙이 추천 점수보다 먼저 적용된다.
3. 사용자는 네 개의 탭만 익히면 전체 흐름을 이해할 수 있다.
4. 바뀐 루틴에는 피부·날씨·이상반응 중 실제 이유를 한 문장으로 설명한다.
5. 데모와 실제 연동, 추정과 측정, 안내와 진단의 경계를 숨기지 않는다.

## Accessibility & Inclusion

터치 대상은 최소 44×44pt를 유지하고, 색만으로 안전 상태를 구분하지 않는다. 작은 보조문구도 읽을 수 있는 대비와 Dynamic Type에 대응 가능한 텍스트 구조를 사용한다.
