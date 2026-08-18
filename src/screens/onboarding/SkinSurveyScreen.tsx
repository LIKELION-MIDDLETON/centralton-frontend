import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SurveyOptionRow } from '../../components/survey/SurveyOptionRow';
import { Button } from '../../components/ui/Button';
import type { SkincareDemoController } from '../../hooks/useSkincareDemo';
import { surveyQuestions } from '../../mocks/survey';

interface SkinSurveyScreenProps {
  controller: SkincareDemoController;
}

export function SkinSurveyScreen({ controller }: SkinSurveyScreenProps) {
  const {
    surveyIndex,
    surveyAnswers,
    surveyOtherDiagnosis,
    setSurveyOtherDiagnosis,
    toggleSurveyAnswer,
    previousSurveyQuestion,
    skipSurveyQuestion,
    nextSurveyQuestion,
    completeSurvey,
  } = controller;
  const question = surveyQuestions[surveyIndex];
  const selectedAnswers = surveyAnswers[question.id];
  const selectedTextOption = question.options.find(
    option => option.requiresText && selectedAnswers.includes(option.id),
  );
  const textInputIncomplete = Boolean(
    selectedTextOption && !surveyOtherDiagnosis.trim(),
  );
  const finalQuestion = surveyIndex === surveyQuestions.length - 1;
  const darkHero = surveyIndex % 2 === 0;

  return (
    <View className="w-full max-w-[640px] flex-1 self-center bg-white">
      <ScrollView
        key={question.id}
        className="flex-1 bg-white"
        contentContainerClassName="pb-6"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View
          className={`mx-5 mt-5 overflow-hidden rounded-[32px] p-6 ${
            darkHero ? 'bg-ink' : 'bg-aloe'
          }`}
        >
          <View className="flex-row items-start justify-between">
            <View className="flex-row items-end">
              <Text
                className={`text-[68px] font-light leading-[72px] tracking-[-2px] ${
                  darkHero ? 'text-olive' : 'text-ink'
                }`}
              >
                {String(surveyIndex + 1).padStart(2, '0')}
              </Text>
              <Text
                className={`mb-2 ml-2 text-base font-semibold ${
                  darkHero ? 'text-white' : 'text-ink'
                }`}
              >
                / {String(surveyQuestions.length).padStart(2, '0')}
              </Text>
            </View>
            <View
              className={`rounded-full px-3 py-2 ${
                darkHero ? 'bg-white/10' : 'bg-cream/80'
              }`}
            >
              <Text
                className={`text-xs font-semibold ${
                  darkHero ? 'text-white' : 'text-ink'
                }`}
              >
                {question.mode === 'single' ? '하나 선택' : '복수 선택'} ·
                선택사항
              </Text>
            </View>
          </View>

          <Text
            className={`mt-8 text-[34px] font-light leading-10 tracking-tight ${
              darkHero ? 'text-white' : 'text-ink'
            }`}
          >
            {question.prompt}
          </Text>

          <View className="mt-8 flex-row gap-2">
            {surveyQuestions.map((item, index) => (
              <View
                key={item.id}
                className={`h-2 flex-1 rounded-full ${
                  index <= surveyIndex
                    ? darkHero
                      ? 'bg-olive'
                      : 'bg-ink'
                    : darkHero
                    ? 'bg-white/20'
                    : 'bg-white/60'
                }`}
              />
            ))}
          </View>
        </View>

        <View className="px-5">
          <View className="my-5 flex-row items-center justify-between">
            <Text className="text-sm font-semibold text-ink">
              {selectedAnswers.length > 0
                ? `${selectedAnswers.length}개 선택됨`
                : '아직 선택하지 않았어요'}
            </Text>
            <Text className="text-xs font-medium text-muted">
              데모 답변이 미리 선택되어 있어요
            </Text>
          </View>

          <View className="overflow-hidden rounded-[24px] border border-line">
            {question.options.map((option, index) => (
              <SurveyOptionRow
                key={option.id}
                index={index}
                label={option.label}
                selected={selectedAnswers.includes(option.id)}
                mode={question.mode}
                onPress={() => toggleSurveyAnswer(question, option)}
                testID={`survey-option-${question.id}-${option.id}`}
              />
            ))}
          </View>

          {selectedTextOption ? (
            <View className="mt-4 rounded-[24px] bg-pistachio p-5">
              <Text className="text-sm font-semibold text-ink">
                {selectedTextOption.inputLabel ?? '직접 입력'}
              </Text>
              <TextInput
                accessibilityLabel="기타 피부 질환 입력"
                value={surveyOtherDiagnosis}
                onChangeText={setSurveyOtherDiagnosis}
                placeholder={
                  selectedTextOption.inputPlaceholder ?? '내용을 입력해 주세요'
                }
                placeholderTextColor="#77756c"
                className="mt-3 min-h-12 rounded-2xl border border-line bg-white px-4 text-base text-ink"
              />
              <Text className="mt-2 text-xs leading-4 text-muted">
                직접 입력하거나 아래에서 이 문항을 건너뛰어 주세요.
              </Text>
            </View>
          ) : null}

          {question.id === 'diagnosis' ? (
            <View className="mt-4 rounded-[20px] bg-ink px-5 py-4">
              <Text className="text-sm font-semibold leading-5 text-white">
                이 문항은 한 가지만 선택할 수 있어요. 여러 질환이 있다면 현재
                가장 관리가 필요한 항목을 골라주세요.
              </Text>
            </View>
          ) : null}

          <Text className="mt-5 text-center text-xs leading-4 text-zinc-500">
            답변은 데모 루틴 개인화에만 사용되며 실제 서버로 전송되지 않습니다.
          </Text>
        </View>
      </ScrollView>

      <View className="border-t border-line bg-white px-5 pb-2 pt-3">
        <View className="flex-row gap-3">
          <View className="flex-1">
            <Button
              variant="outline"
              onPress={previousSurveyQuestion}
              testID="survey-back"
            >
              {surveyIndex === 0 ? '동의 화면' : '이전 문항'}
            </Button>
          </View>
          <View className="flex-[1.5]">
            <Button
              onPress={finalQuestion ? completeSurvey : nextSurveyQuestion}
              testID={finalQuestion ? 'survey-complete' : 'survey-next'}
              disabled={finalQuestion && textInputIncomplete}
            >
              {finalQuestion ? '이 답변으로 시작하기' : '다음 문항'}
            </Button>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={skipSurveyQuestion}
          testID="survey-skip"
          className="mt-1 min-h-12 items-center justify-center"
        >
          <Text className="text-sm font-semibold text-muted">
            이 문항 건너뛰기
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
