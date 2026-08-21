import { surveyQuestions } from '../mocks/survey';
import type { SurveyAnswers, SurveyQuestionId } from '../types/survey';

export interface BackendSurveyPayload {
  skinType: string;
  concerns: string[];
  duration: string;
  areas: string[];
  irritation: string;
  diagnosed: string;
  otherDiagnosis: string | null;
}

const backendValues: Record<SurveyQuestionId, Record<string, string>> = {
  skinType: {
    dry: 'DRY',
    oily: 'OILY',
    combination: 'COMBINATION',
    'dehydrated-oily': 'DEHYDRATED_OILY',
    sensitive: 'SENSITIVE',
    unknown: 'UNKNOWN',
  },
  concerns: {
    acne: 'ACNE',
    pores: 'PORES_BLACKHEADS',
    redness: 'REDNESS',
    dryness: 'DRYNESS_FLAKING',
    pigmentation: 'PIGMENTATION',
    aging: 'WRINKLES_ELASTICITY',
    itching: 'ITCHING_STINGING',
    none: 'NONE',
  },
  duration: {
    none: 'NOT_APPLICABLE',
    week: 'UP_TO_ONE_WEEK',
    month: 'ONE_TO_FOUR_WEEKS',
    quarter: 'ONE_TO_THREE_MONTHS',
    long: 'OVER_THREE_MONTHS',
  },
  areas: {
    forehead: 'FOREHEAD',
    nose: 'NOSE',
    cheeks: 'CHEEKS',
    chin: 'CHIN',
    eyes: 'EYE_AREA',
    full: 'WHOLE_FACE',
    none: 'NONE',
  },
  reactivity: {
    never: 'NEVER',
    sometimes: 'SOMETIMES',
    often: 'OFTEN',
  },
  diagnosis: {
    none: 'NONE',
    atopic: 'ATOPIC_DERMATITIS',
    'severe-acne': 'SEVERE_ACNE',
    seborrheic: 'SEBORRHEIC_DERMATITIS',
    psoriasis: 'PSORIASIS',
    other: 'OTHER',
  },
};

const backendValue = (questionId: SurveyQuestionId, answerId: string) => {
  const value = backendValues[questionId][answerId];
  if (!value) throw new Error(`Unknown survey answer: ${questionId}/${answerId}`);
  return value;
};

export function toBackendSurveyPayload(
  answers: SurveyAnswers,
  otherDiagnosis = '',
): BackendSurveyPayload {
  const diagnosis = backendValue('diagnosis', answers.diagnosis[0]);
  const other = otherDiagnosis.trim();
  return {
    skinType: backendValue('skinType', answers.skinType[0]),
    concerns: answers.concerns.map(answer => backendValue('concerns', answer)),
    duration: backendValue('duration', answers.duration[0]),
    areas: answers.areas.map(answer => backendValue('areas', answer)),
    irritation: backendValue('reactivity', answers.reactivity[0]),
    diagnosed: diagnosis,
    otherDiagnosis: diagnosis === 'OTHER' ? other || null : null,
  };
}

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
