import { toAiSurveyPayload } from '../src/services/surveyAdapter';

test('설문 UI 문자열을 AI v5 숫자 payload로 변환한다', () => {
  expect(
    toAiSurveyPayload({
      skinType: ['dry'],
      concerns: ['pores', 'dryness'],
      duration: ['long'],
      areas: ['chin', 'cheeks'],
      reactivity: ['sometimes'],
      diagnosis: ['other'],
    }, '접촉성 피부염'),
  ).toEqual({
    skin_type: 1,
    concerns: [2, 4],
    duration: 5,
    areas: [4, 3],
    irritation: 2,
    diagnosed: 6,
    diagnosed_text: '접촉성 피부염',
  });
});
