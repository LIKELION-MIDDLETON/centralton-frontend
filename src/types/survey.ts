export type SurveyQuestionId =
  | 'skinType'
  | 'concerns'
  | 'duration'
  | 'areas'
  | 'reactivity'
  | 'diagnosis';

export interface SurveyOption {
  id: string;
  label: string;
  exclusive?: boolean;
  requiresText?: boolean;
  inputLabel?: string;
  inputPlaceholder?: string;
}

export interface SurveyQuestion {
  id: SurveyQuestionId;
  prompt: string;
  mode: 'single' | 'multiple';
  options: SurveyOption[];
}

export type SurveyAnswers = Record<SurveyQuestionId, string[]>;
