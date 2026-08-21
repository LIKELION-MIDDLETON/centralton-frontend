import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { FaceGuide } from '../../components/scan/FaceGuide';
import { Button } from '../../components/ui/Button';
import type { SkincareDemoController } from '../../hooks/useSkincareDemo';

interface InitialPhotoScreenProps {
  controller: SkincareDemoController;
}

export function InitialPhotoScreen({ controller }: InitialPhotoScreenProps) {
  const { initialPhotoStage, photoPickerLoading } = controller;
  const busy =
    initialPhotoStage === 'uploading' ||
    initialPhotoStage === 'waitingForPhotoAnalysis' ||
    initialPhotoStage === 'analyzing' ||
    initialPhotoStage === 'recommending';

  if (busy) {
    return (
      <View
        testID="initial-photo-processing"
        className="w-full max-w-[640px] flex-1 items-center justify-center self-center bg-white px-6"
      >
        <View className="h-20 w-20 items-center justify-center rounded-full bg-aloe">
          <ActivityIndicator size="small" color="#ffffff" />
        </View>
        <Text className="mt-8 text-xs font-semibold text-aloe">
          {initialPhotoStage === 'recommending'
            ? '3 / 3 · 추천 준비'
            : '2 / 3 · 분석'}
        </Text>
        <Text className="mt-3 text-center text-[30px] font-light leading-9 tracking-tight text-ink">
          {initialPhotoStage === 'uploading'
            ? '사진을 업로드하고 있어요'
            : initialPhotoStage === 'waitingForPhotoAnalysis'
              ? '분석 대기 중이에요'
              : initialPhotoStage === 'recommending'
                ? '추천 결과를 정리하고 있어요'
                : '사진을 분석하고 있어요'}
        </Text>
        <View className="mt-8 w-full rounded-[24px] bg-pistachio p-5">
          {[
            ['사진 업로드', '정면 사진 한 장 전송'],
            ['분석 상태', '서버 상태를 확인하는 중'],
            ['추천 결과', '완료 후 제품 묶음으로 안내'],
          ].map(([title, body]) => (
            <View key={title} className="mb-4 last:mb-0">
              <Text className="text-sm font-semibold text-ink">{title}</Text>
              <Text className="mt-1 text-sm text-muted">{body}</Text>
            </View>
          ))}
        </View>
        <Text className="mt-5 text-center text-xs leading-4 text-zinc-500">
          분석 상태는 서버 응답에 맞춰 업데이트됩니다.
        </Text>
        <View className="mt-6 w-full">
          <Button
            variant="outline"
            onPress={controller.cancelInitialPhotoAnalysis}
            testID="cancel-initial-photo-analysis"
          >
            분석 취소
          </Button>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      testID="initial-photo-screen"
      className="w-full max-w-[640px] flex-1 self-center bg-white"
      contentContainerClassName="px-5 pb-10 pt-5"
      showsVerticalScrollIndicator={false}
    >
      <View className="flex-row items-center justify-between">
        <Pressable
          accessibilityRole="button"
          onPress={controller.backFromInitialPhoto}
          testID="initial-photo-back"
          className="min-h-12 justify-center rounded-full border border-aloe bg-pistachio px-4"
        >
          <Text className="text-sm font-semibold text-aloe">‹ 설문 보기</Text>
        </Pressable>
        <Text className="text-xs font-semibold text-aloe">1 / 3 · 촬영</Text>
      </View>

      <Text className="mt-8 text-[36px] font-light leading-[41px] tracking-tight text-ink">
        정면 사진{`\n`}한 장이면 충분해요.
      </Text>
      <Text className="mt-4 text-base leading-6 text-muted">
        필수 설문과 함께 사진 분석을 준비해 추천 근거를 정리합니다.
      </Text>

      <View className="mt-7">
        <FaceGuide active={initialPhotoStage !== 'error'} />
      </View>

      {initialPhotoStage === 'captured' ? (
        <View className="mt-4 rounded-[24px] border border-aloe bg-pistachio p-5">
          <Text className="text-base font-semibold text-ink">
            정면 사진 1장이 준비됐어요.
          </Text>
          <Text className="mt-2 text-sm leading-5 text-muted">
            얼굴 전체가 보이고 조명이 고른 사진을 사용해 주세요.
          </Text>
        </View>
      ) : null}

      {initialPhotoStage === 'error' ? (
        <View className="mt-4 rounded-[24px] border border-ink bg-cream p-5">
          <Text className="text-base font-semibold text-ink">
            사진을 처리하지 못했어요.
          </Text>
          <Text className="mt-2 text-sm leading-5 text-muted">
            {controller.initialPhotoError ??
              '사진을 다시 확인한 뒤 업로드를 재시도해 주세요.'}
          </Text>
        </View>
      ) : null}

      <View className="mt-6 gap-3">
        {initialPhotoStage === 'captured' || initialPhotoStage === 'error' ? (
          <>
            <Button
              onPress={controller.uploadInitialPhoto}
              testID="upload-initial-photo"
            >
              {initialPhotoStage === 'error' && controller.activeAnalysisId
                ? '분석 이어서 확인'
                : initialPhotoStage === 'error'
                  ? '업로드와 분석 다시 시도'
                : '이 사진 업로드하고 분석'}
            </Button>
            <Button
              variant="outline"
              onPress={controller.retakeInitialPhoto}
              testID="retake-initial-photo"
            >
              다시 촬영
            </Button>
          </>
        ) : (
          <>
            <Button
              onPress={() => controller.selectInitialPhoto('camera')}
              disabled={photoPickerLoading}
              testID="capture-initial-photo"
            >
              {photoPickerLoading ? '사진을 준비하는 중…' : '카메라로 정면 사진 촬영'}
            </Button>
            <Button
              variant="outline"
              onPress={() => controller.selectInitialPhoto('library')}
              disabled={photoPickerLoading}
              testID="pick-initial-photo"
            >
              사진 보관함에서 선택
            </Button>
          </>
        )}
      </View>

      <View className="mt-7 flex-row gap-2">
        {['조명은 정면에', '머리카락은 뒤로', '표정은 편안하게'].map(item => (
          <View key={item} className="flex-1 rounded-[18px] bg-cream px-3 py-4">
            <Text className="text-center text-xs font-semibold leading-4 text-ink">
              {item}
            </Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
