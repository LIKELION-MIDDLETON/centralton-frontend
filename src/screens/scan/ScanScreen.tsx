import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Pill } from '../../components/ui/Pill';
import { SectionTitle } from '../../components/ui/SectionTitle';
import { FaceGuide } from '../../components/scan/FaceGuide';
import type { SkincareDemoController } from '../../hooks/useSkincareDemo';
import { captureLabels } from '../../utils/copy';

interface ScanScreenProps {
  controller: SkincareDemoController;
}

export function ScanScreen({ controller }: ScanScreenProps) {
  const {
    scanStage,
    captureIndex,
    beginScan,
    retryScan,
    goBackScan,
    capture,
    actionError,
  } = controller;

  return (
    <ScrollView
      testID="scan-screen"
      className="w-full max-w-[640px] flex-1 self-center bg-white"
      contentContainerClassName="px-5 pb-8 pt-5"
      showsVerticalScrollIndicator={false}
    >
      {scanStage !== 'idle' && scanStage !== 'analyzing' ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="이전 단계"
          onPress={goBackScan}
          testID="scan-back"
          className="mb-4 min-h-12 min-w-20 items-center justify-center self-start rounded-full border border-aloe bg-pistachio px-4"
        >
          <Text className="text-sm font-semibold text-aloe">이전 단계</Text>
        </Pressable>
      ) : null}

      <Text className="text-sm font-medium text-muted">사진 기록</Text>
      <Text className="mt-1 text-[34px] font-light tracking-tight text-ink">
        스캔
      </Text>

      {actionError ? (
        <View className="mt-4 rounded-card border border-ink bg-cream px-5 py-4">
          <Text className="text-sm font-semibold leading-5 text-ink">
            {actionError}
          </Text>
        </View>
      ) : null}

      {scanStage === 'idle' ? (
        <>
          <Card tone="aloe" className="mt-6 p-6">
            <Pill label="사진 분석 연결 대기" tone="dark" />
            <Text className="mt-8 text-[32px] font-light leading-9 tracking-tight text-white">
              같은 자리, 같은 빛에서{`\n`}사진 기록을 남겨요.
            </Text>
            <Text className="mt-4 text-sm leading-5 text-white">
              사진 촬영과 분석 대기 상태를 먼저 제공하고, 실제 AI 응답이 연결되면
              결과를 저장합니다.
            </Text>
          </Card>
          <View className="mt-5">
            <Button onPress={beginScan} testID="begin-scan">
              촬영 준비하기
            </Button>
          </View>
          <Text className="mt-3 text-center text-xs leading-4 text-muted">
            현재 데모에서는 카메라와 사진 분석 API를 호출하지 않습니다.
          </Text>
          <SectionTitle
            title="사진 기록 안내"
            description="촬영 상태만 기록하며 피부 지표를 임의로 만들지 않습니다."
          />
          <Card tone="pistachio">
            <View className="gap-3">
              {['정면을 바라보기', '조명을 얼굴 앞에 두기', '얼굴을 가리지 않기'].map(
                item => (
                  <View key={item} className="flex-row items-center">
                    <View className="mr-3 h-2 w-2 rounded-full bg-aloe" />
                    <Text className="text-sm font-semibold text-ink">{item}</Text>
                  </View>
                ),
              )}
            </View>
          </Card>
        </>
      ) : null}

      {scanStage === 'qcIssue' ? (
        <View className="mt-6">
          <FaceGuide active={false} />
          <Card className="mt-4">
            <Pill label="다시 확인해 주세요" tone="shade" />
            <Text className="mt-5 text-2xl font-semibold text-ink">
              얼굴이 화면 중앙에 오도록 맞춰 주세요.
            </Text>
            <Text className="mt-3 text-sm leading-5 text-muted">
              조명을 정면에 두고 안경이나 머리카락이 얼굴을 가리지 않는지 확인해요.
            </Text>
          </Card>
          <View className="mt-5">
            <Button onPress={retryScan} testID="retry-scan">
              촬영 다시 준비하기
            </Button>
          </View>
        </View>
      ) : null}

      {scanStage === 'capturing' ? (
        <View className="mt-6">
          <View className="mb-4 flex-row gap-2">
            {captureLabels.map((label, index) => (
              <View
                key={label}
                className={`flex-1 rounded-full border px-2 py-2 ${
                  index <= captureIndex
                    ? 'border-aloe bg-aloe'
                    : 'border-aloe bg-pistachio'
                }`}
              >
                <Text
                  className={`text-center text-xs font-semibold ${
                    index <= captureIndex ? 'text-white' : 'text-aloe'
                  }`}
                >
                  {label}
                </Text>
              </View>
            ))}
          </View>
          <FaceGuide />
          <Text className="mt-5 text-center text-2xl font-semibold text-ink">
            {captureLabels[captureIndex]}
          </Text>
          <Text className="mt-2 text-center text-sm leading-5 text-muted">
            얼굴을 천천히 움직이지 말고 안내된 각도에서 잠시 멈춰 주세요.
          </Text>
          <View className="mt-6">
            <Button onPress={capture} testID="capture-photo">
              {captureIndex === 2 ? '마지막 사진 촬영' : `${captureLabels[captureIndex]} 촬영`}
            </Button>
          </View>
        </View>
      ) : null}

      {scanStage === 'analyzing' ? (
        <View className="min-h-[560px] items-center justify-center">
          <View className="h-20 w-20 items-center justify-center rounded-full bg-aloe">
            <ActivityIndicator size="small" color="#ffffff" />
          </View>
          <Text className="mt-7 text-[28px] font-light tracking-tight text-ink">
            사진 분석을 준비하고 있어요
          </Text>
          <Text className="mt-3 max-w-[300px] text-center text-sm leading-5 text-muted">
            실제 AI 응답이 연결되면 이 단계에서 분석 상태와 결과를 제공합니다.
          </Text>
          <Pill label="ANALYSIS PENDING" tone="shade" />
        </View>
      ) : null}

      {scanStage === 'result' ? (
        <Card tone="pistachio" className="mt-6 p-6">
          <Pill label="사진 기록 완료" tone="shade" />
          <Text className="mt-6 text-[28px] font-light leading-9 tracking-tight text-ink">
            사진을 안전하게 기록했어요.
          </Text>
          <Text className="mt-3 text-sm leading-5 text-muted">
            AI 결과가 연결되기 전까지는 피부 점수나 변화를 임의로 표시하지 않습니다.
          </Text>
        </Card>
      ) : null}

      {scanStage === 'error' ? (
        <Card className="mt-6">
          <Pill label="분석 대기 오류" tone="shade" />
          <Text className="mt-5 text-2xl font-semibold text-ink">
            사진 분석을 완료하지 못했어요.
          </Text>
          <Text className="mt-3 text-sm leading-5 text-muted">
            네트워크나 분석 서버가 연결되면 다시 시도할 수 있어요.
          </Text>
          <View className="mt-5">
            <Button onPress={retryScan} testID="retry-scan-error">
              다시 시도하기
            </Button>
          </View>
        </Card>
      ) : null}
    </ScrollView>
  );
}
