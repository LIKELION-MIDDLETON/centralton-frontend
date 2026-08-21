import { useEffect, useRef, type ElementRef } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { BrandWordmark } from '../../components/brand/BrandWordmark';
import type { SkincareDemoController } from '../../hooks/useSkincareDemo';
import { surveyQuestions } from '../../mocks/survey';

interface SkinSurveyScreenProps {
  controller: SkincareDemoController;
}

export function SkinSurveyScreen({ controller }: SkinSurveyScreenProps) {
  const {
    surveyIndex,
    surveyAnswers,
    currentSurveyValid,
    surveyOtherDiagnosis,
    setSurveyOtherDiagnosis,
    toggleSurveyAnswer,
    previousSurveyQuestion,
    nextSurveyQuestion,
    completeSurvey,
    surveySaving,
    surveyError,
  } = controller;
  const chatRef = useRef<ElementRef<typeof ScrollView>>(null);
  const question = surveyQuestions[surveyIndex];
  const selectedAnswers = surveyAnswers[question.id];
  const selectedTextOption = question.options.find(
    option => option.requiresText && selectedAnswers.includes(option.id),
  );
  const finalQuestion = surveyIndex === surveyQuestions.length - 1;

  useEffect(() => {
    requestAnimationFrame(() =>
      chatRef.current?.scrollToEnd({ animated: true }),
    );
  }, [surveyIndex, selectedAnswers.length]);

  const answerLabels = (index: number) => {
    const item = surveyQuestions[index];
    const answers = surveyAnswers[item.id];
    return answers
      .map(
        answerId => item.options.find(option => option.id === answerId)?.label,
      )
      .filter(Boolean)
      .join(' · ');
  };

  return (
    <View
      testID="survey-screen"
      className="w-full max-w-[640px] flex-1 self-center bg-white"
    >
      <View className="flex-row items-center justify-between px-5 pb-3 pt-5">
        <BrandWordmark />
        <View className="rounded-full border border-aloe bg-aloe px-3 py-2">
          <Text className="text-xs font-semibold text-white">
            피부 프로필 · {surveyIndex + 1}/{surveyQuestions.length}
          </Text>
        </View>
      </View>

      <ScrollView
        ref={chatRef}
        className="flex-1"
        contentContainerClassName="px-5 pb-6 pt-4"
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-5 max-w-[86%] self-start rounded-[24px] rounded-tl-md bg-ink px-5 py-4">
          <Text className="text-xs font-semibold text-olive">PACKLY 상담</Text>
          <Text className="mt-2 text-base leading-6 text-white">
            가입을 위해 피부 프로필을 차근차근 확인할게요. 아래 드로어에서 답을
            골라주세요.
          </Text>
        </View>

        {surveyQuestions.slice(0, surveyIndex).map((item, index) => (
          <View key={item.id} className="mb-5">
            <View className="max-w-[88%] self-start rounded-[22px] rounded-tl-md bg-cream px-5 py-4">
              <Text className="text-xs font-semibold text-muted">
                질문 {index + 1}
              </Text>
              <Text className="mt-1 text-sm leading-5 text-ink">
                {item.prompt}
              </Text>
            </View>
            <View className="mt-2 max-w-[82%] self-end rounded-[22px] rounded-tr-md bg-pistachio px-5 py-4">
              <Text className="text-sm font-semibold leading-5 text-aloe">
                {answerLabels(index)}
              </Text>
            </View>
          </View>
        ))}

        <View className="max-w-[92%] self-start rounded-[26px] rounded-tl-md bg-aloe px-5 py-5">
          <View className="flex-row items-center justify-between">
            <Text className="text-xs font-semibold text-white">
              질문 {surveyIndex + 1} · 필수
            </Text>
            <Text className="text-xs font-semibold text-white">
              {question.mode === 'single' ? '하나 선택' : '복수 선택'}
            </Text>
          </View>
          <Text className="mt-3 text-[25px] font-light leading-8 tracking-tight text-white">
            {question.prompt}
          </Text>
          <Text className="mt-3 text-sm leading-5 text-white">
            아래 선택지에서 답을 골라주세요.
          </Text>
        </View>

        {selectedAnswers.length > 0 ? (
          <View className="mt-2 max-w-[82%] self-end rounded-[22px] rounded-tr-md border border-aloe bg-pistachio px-5 py-4">
            <Text className="text-xs font-semibold text-aloe">현재 선택</Text>
            <Text className="mt-1 text-sm font-semibold leading-5 text-aloe">
              {answerLabels(surveyIndex)}
            </Text>
          </View>
        ) : null}
      </ScrollView>

      <View
        testID="survey-answer-drawer"
        className="shrink-0 rounded-t-[30px] border-t border-line bg-cream px-5 pb-3 pt-3"
      >
        <View className="mb-3 h-1 w-10 self-center rounded-full bg-line" />
        <View className="flex-row items-center justify-between">
          <Text className="text-base font-semibold text-ink">답변 선택</Text>
          <Text className="text-xs font-medium text-muted">
            {selectedAnswers.length > 0
              ? `${selectedAnswers.length}개 선택됨`
              : '아직 선택하지 않았어요'}
          </Text>
        </View>

        <ScrollView
          className="mt-3 max-h-[185px]"
          contentContainerClassName="flex-row flex-wrap gap-2 pb-2"
          nestedScrollEnabled
          showsVerticalScrollIndicator={false}
        >
          {question.options.map((option, index) => {
            const selected = selectedAnswers.includes(option.id);
            return (
              <Pressable
                key={option.id}
                accessibilityRole={
                  question.mode === 'single' ? 'radio' : 'checkbox'
                }
                accessibilityState={{ checked: selected, selected }}
                accessibilityLabel={`${option.label}${
                  selected ? ', 선택됨' : ''
                }`}
                onPress={() => toggleSurveyAnswer(question, option)}
                testID={`survey-option-${question.id}-${option.id}`}
                className={`min-h-11 max-w-full rounded-full border px-4 py-2.5 ${
                  selected ? 'border-aloe bg-aloe' : 'border-aloe bg-pistachio'
                }`}
              >
                <Text
                  className={`text-sm font-semibold ${
                    selected ? 'text-white' : 'text-aloe'
                  }`}
                >
                  {index + 1}. {option.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {selectedTextOption ? (
          <View className="mt-2 rounded-[20px] bg-pistachio px-4 py-3">
            <Text className="text-xs font-semibold text-aloe">
              {selectedTextOption.inputLabel ?? '직접 입력'}
            </Text>
            <TextInput
              accessibilityLabel="기타 피부 질환 입력"
              testID="survey-other-diagnosis"
              value={surveyOtherDiagnosis}
              onChangeText={setSurveyOtherDiagnosis}
              placeholder={
                selectedTextOption.inputPlaceholder ?? '내용을 입력해 주세요'
              }
              placeholderTextColor="#5f5d55"
              className="mt-2 min-h-11 rounded-full border border-aloe bg-white px-4 text-base text-ink"
            />
          </View>
        ) : null}

        <View className="mt-3 flex-row gap-3">
          <Pressable
            accessibilityRole="button"
            onPress={previousSurveyQuestion}
            testID="survey-back"
            className="min-h-12 flex-1 items-center justify-center rounded-full border border-aloe bg-pistachio px-4"
          >
            <Text className="text-sm font-semibold text-aloe">
              {surveyIndex === 0 ? '가입 중단' : '이전 문항'}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: !currentSurveyValid || surveySaving }}
            disabled={!currentSurveyValid || surveySaving}
            onPress={finalQuestion ? completeSurvey : nextSurveyQuestion}
            testID={finalQuestion ? 'survey-complete' : 'survey-next'}
            className={`min-h-12 flex-[1.5] items-center justify-center rounded-full border border-aloe px-4 ${
              currentSurveyValid ? 'bg-aloe' : 'bg-pistachio opacity-40'
            }`}
          >
            <Text
              className={`text-sm font-semibold ${
                currentSurveyValid ? 'text-white' : 'text-aloe'
              }`}
            >
              {finalQuestion
                ? surveySaving
                  ? '프로필 저장 중…'
                  : '설문 완료하고 촬영하기'
                : '다음 문항'}
            </Text>
          </Pressable>
        </View>
        {surveyError ? (
          <Text accessibilityLiveRegion="polite" className="mt-3 text-center text-sm font-semibold text-ink">
            {surveyError}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
