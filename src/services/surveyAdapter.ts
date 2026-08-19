import { surveyQuestions } from '../mocks/survey';
import type { SurveyAnswers, SurveyQuestionId } from '../types/survey';

export interface AiSurveyPayload {
  skin_type?: number;
  concerns?: number[];
  duration?: number;
  areas?: number[];
  irritation?: number;
  diagnosed?: number;
  diagnosed_text?: string;
}

const optionNumber = (questionId: SurveyQuestionId, answerId: string) => {
  const question = surveyQuestions.find(item => item.id === questionId);
  const index = question?.options.findIndex(item => item.id === answerId) ?? -1;
  return index >= 0 ? index + 1 : undefined;
};

const firstNumber = (questionId: SurveyQuestionId, answers: SurveyAnswers) =>
  optionNumber(questionId, answers[questionId][0]);

const numbers = (questionId: SurveyQuestionId, answers: SurveyAnswers) =>
  answers[questionId]
    .map(answerId => optionNumber(questionId, answerId))
    .filter((value): value is number => value !== undefined);

/**
 * Convert UI option ids into the numeric payload expected by AI v5.
 * Screens and auth storage continue to use stable string ids.
 */
export function toAiSurveyPayload(
  answers: SurveyAnswers,
  otherDiagnosis = '',
): AiSurveyPayload {
  const payload: AiSurveyPayload = {
    skin_type: firstNumber('skinType', answers),
    concerns: numbers('concerns', answers),
    duration: firstNumber('duration', answers),
    areas: numbers('areas', answers),
    irritation: firstNumber('reactivity', answers),
    diagnosed: firstNumber('diagnosis', answers),
  };

  const trimmedOtherDiagnosis = otherDiagnosis.trim();
  if (answers.diagnosis.includes('other') && trimmedOtherDiagnosis) {
    payload.diagnosed_text = trimmedOtherDiagnosis;
  }

  return Object.fromEntries(
    Object.entries(payload).filter(([, value]) =>
      Array.isArray(value) ? value.length > 0 : value !== undefined,
    ),
  ) as AiSurveyPayload;
}
