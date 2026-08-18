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
import type { SkincareDemoController } from '../../hooks/useSkincareDemo';
import { captureLabels, formatChange } from '../../utils/copy';

interface ScanScreenProps {
  controller: SkincareDemoController;
}

function FaceGuide({ active = true }: { active?: boolean }) {
  return (
    <View className="h-72 items-center justify-center overflow-hidden rounded-[28px] bg-ink">
      <View className="absolute left-5 top-5 h-10 w-10 border-l-2 border-t-2 border-aloe" />
      <View className="absolute right-5 top-5 h-10 w-10 border-r-2 border-t-2 border-aloe" />
      <View className="absolute bottom-5 left-5 h-10 w-10 border-b-2 border-l-2 border-aloe" />
      <View className="absolute bottom-5 right-5 h-10 w-10 border-b-2 border-r-2 border-aloe" />
      <View
        className={`h-48 w-36 rounded-[70px] border-2 ${
          active ? 'border-aloe' : 'border-zinc-600'
        }`}
      />
      <View className="absolute top-[128px] h-px w-48 bg-white/20" />
      <Text className="absolute bottom-7 text-xs font-medium text-zinc-300">
        얼굴을 선 안에 맞춰주세요
      </Text>
    </View>
  );
}

export function ScanScreen({ controller }: ScanScreenProps) {
  const {
    dashboard,
    scanStage,
    captureIndex,
    beginScan,
    retryScan,
    goBackScan,
    capture,
    checkProduct,
    firewallResult,
    actionError,
    applyFirewall,
  } = controller;

  if (!dashboard) {
    return <View className="flex-1 bg-white" />;
  }

  return (
    <ScrollView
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
      <Text className="text-sm font-medium text-muted">주 1회 피부 체크</Text>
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
            <Pill label="3분이면 충분해요" tone="dark" />
            <Text className="mt-8 text-[32px] font-light leading-9 tracking-tight text-white">
              같은 자리, 같은 빛에서{`\n`}이번 주 피부를 남겨요.
            </Text>
            <Text className="mt-4 text-sm leading-5 text-white/80">
              정면과 양쪽 45도를 안내에 맞춰 촬영해요. 흔들림과 조명은 촬영 전에
              확인합니다.
            </Text>
          </Card>
          <View className="mt-4">
            <FaceGuide />
          </View>
          <View className="mt-5">
            <Button onPress={beginScan} testID="begin-scan">
              촬영 준비하기
            </Button>
          </View>
          <Text className="mt-3 text-center text-xs leading-4 text-zinc-500">
            데모에서는 실제 카메라나 사진 업로드 없이 촬영 흐름만
            시뮬레이션합니다.
          </Text>

          <SectionTitle
            title="내 화장품"
            description="가지고 있는 제품도 함께 확인해요."
          />
          <Card>
            <View className="flex-row items-center justify-between">
              <View className="flex-1 pr-4">
                <Text className="text-base font-semibold text-ink">
                  등록된 제품 4개
                </Text>
                <Text className="mt-1 text-sm text-muted">
                  세안 1 · 보습 2 · 기능성 1
                </Text>
              </View>
              <Pill label="모두 확인됨" />
            </View>
          </Card>
        </>
      ) : null}

      {scanStage === 'qcIssue' ? (
        <View className="mt-6">
          <FaceGuide active={false} />
          <Card tone="white" className="mt-4 border-ink">
            <Pill label="다시 확인해 주세요" tone="dark" />
            <Text className="mt-5 text-2xl font-semibold text-ink">
              얼굴 왼쪽이 조금 어두워요.
            </Text>
            <Text className="mt-3 text-sm leading-5 text-muted">
              창이나 조명이 얼굴 정면에 오도록 한 걸음만 움직여 주세요. 안경과
              머리카락이 볼을 가리지 않는지도 확인해요.
            </Text>
          </Card>
          <View className="mt-5">
            <Button onPress={retryScan} testID="retry-scan">
              조명 맞추고 다시 보기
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
            {captureIndex === 0
              ? '카메라를 눈높이에 두고 정면을 바라보세요.'
              : '고개가 아니라 얼굴 전체를 천천히 돌려주세요.'}
          </Text>
          <View className="mt-6">
            <Button onPress={capture} testID="capture-photo">
              {captureIndex === 2
                ? '마지막 사진 촬영'
                : `${captureLabels[captureIndex]} 촬영`}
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
            이번 주 변화를 읽고 있어요
          </Text>
          <Text className="mt-3 max-w-[300px] text-center text-sm leading-5 text-muted">
            피부 특징과 7일 날씨, 지난 피드백을 한 루틴으로 정리합니다.
          </Text>
          <Pill label="DEMO ANALYSIS" tone="shade" />
        </View>
      ) : null}

      {scanStage === 'result' ? (
        <>
          <Card tone="aloe" className="mt-6 p-6">
            <Pill label="분석 완료 · 데모 결과" tone="dark" />
            <Text className="mt-7 text-[32px] font-light leading-9 tracking-tight text-white">
              피부결은 편안해졌고,{`\n`}건조 위험은 높아졌어요.
            </Text>
            <Text className="mt-4 text-sm leading-5 text-white/80">
              {dashboard.reason}
            </Text>
          </Card>

          <SectionTitle
            title="이번 주 피부 변화"
            description="수치는 시각 특징 기반 추정 결과예요."
          />
          <View className="flex-row flex-wrap gap-3">
            {dashboard.metrics.map(metric => (
              <View
                key={metric.key}
                className="w-[48%] rounded-card bg-cream p-4"
              >
                <Text className="text-xs font-medium text-muted">
                  {metric.label}
                </Text>
                <View className="mt-3 flex-row items-end justify-between">
                  <Text className="text-[30px] font-light text-ink">
                    {metric.value}
                  </Text>
                  <Text className="pb-1 text-xs font-semibold text-ink">
                    {formatChange(metric.change)}
                  </Text>
                </View>
                <Text className="mt-2 text-[11px] text-zinc-500">
                  신뢰도 {metric.confidence}% ·{' '}
                  {metric.kind === 'estimated' ? '추정 위험도' : '시각 특징'}
                </Text>
              </View>
            ))}
          </View>

          <SectionTitle
            title="Skin Forecast"
            description="목요일 UV와 금요일 건조 변화에 먼저 대비해요."
          />
          <Card>
            <View className="flex-row">
              {dashboard.forecast.map(day => (
                <View key={day.day} className="flex-1 items-center">
                  <Text className="text-xs font-semibold text-muted">
                    {day.day}
                  </Text>
                  <View
                    className={`mt-3 h-2 w-2 rounded-full ${
                      day.risk === 'calm' ? 'bg-zinc-300' : 'bg-ink'
                    }`}
                  />
                  <Text className="mt-2 text-sm font-semibold text-ink">
                    {day.temperature}°
                  </Text>
                  <Text className="mt-1 text-xs text-muted">UV {day.uv}</Text>
                </View>
              ))}
            </View>
          </Card>

          <SectionTitle title="보유 제품도 함께 확인할까요?" />
          <Card tone="pistachio">
            <Text className="text-lg font-semibold text-ink">
              레티놀 0.3% 리뉴 세럼
            </Text>
            <Text className="mt-2 text-sm leading-5 text-muted">
              바코드로 새 제품을 등록했다고 가정하고 이번 주 루틴과의 조합을
              확인합니다.
            </Text>
            <View className="mt-5">
              <Button
                variant="primary"
                onPress={checkProduct}
                testID="check-product"
              >
                Skin Firewall로 확인
              </Button>
            </View>
          </Card>
        </>
      ) : null}

      {scanStage === 'firewall' && firewallResult ? (
        <>
          <Card tone="pistachio" className="mt-6 p-6">
            <Pill label="SKIN FIREWALL" tone="dark" />
            <Text className="mt-7 text-[31px] font-light leading-9 tracking-tight text-ink">
              {firewallResult.summary}
            </Text>
            <Text className="mt-4 text-sm leading-5 text-muted">
              {firewallResult.detail}
            </Text>
          </Card>

          <SectionTitle
            title="바뀌는 저녁 루틴"
            description="적용 전 내용을 먼저 확인하세요."
          />
          <View className="overflow-hidden rounded-card border border-line bg-cream">
            <View className="border-b border-line p-5">
              <Text className="text-xs font-semibold text-muted">
                오늘 쉬어가는 제품
              </Text>
              <Text className="mt-2 text-lg font-semibold text-ink">
                {firewallResult.pausedProduct}
              </Text>
              <Text className="mt-1 text-sm text-muted">
                각질 케어 · 오늘 저녁 일시 중단
              </Text>
            </View>
            <View className="p-5">
              <Text className="text-xs font-semibold text-muted">
                대신 사용하는 제품
              </Text>
              <Text className="mt-2 text-lg font-semibold text-ink">
                {firewallResult.replacement}
              </Text>
              <Text className="mt-1 text-sm text-muted">
                진정 · 세안 다음 두 번째 단계
              </Text>
            </View>
          </View>
          <View className="mt-6">
            <Button onPress={applyFirewall} testID="apply-firewall">
              이 구성으로 저녁 루틴 바꾸기
            </Button>
          </View>
          <Text className="mt-3 text-center text-xs leading-4 text-zinc-500">
            제품 정보가 불완전하면 정확한 상호작용을 단정하지 않고 보수적으로
            안내합니다.
          </Text>
        </>
      ) : null}
    </ScrollView>
  );
}
