import { Pressable, ScrollView, Text, View } from 'react-native';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Pill } from '../../components/ui/Pill';
import { ProfileShortcut } from '../../components/profile/ProfileShortcut';
import type { SkincareDemoController } from '../../hooks/useSkincareDemo';

interface TodayScreenProps {
  controller: SkincareDemoController;
}

const formatPrice = (price: number) => `${price.toLocaleString('ko-KR')}원`;

export function TodayScreen({ controller }: TodayScreenProps) {
  const {
    recommendation,
    currentUser,
    completedProducts,
    toggleProduct,
    setSosOpen,
    feedback,
    setFeedback,
  } = controller;

  if (!recommendation) {
    return (
      <View className="flex-1 items-center justify-center bg-white px-6">
        <Text className="text-center text-2xl font-light tracking-tight text-ink">
          아직 추천 결과가 없어요
        </Text>
        <Text className="mt-3 text-center text-sm leading-5 text-muted">
          사진 분석이 끝나면 오늘 사용할 제품 순서가 여기에 표시됩니다.
        </Text>
      </View>
    );
  }

  const products = [...recommendation.products].sort(
    (a, b) => a.order - b.order,
  );
  const completedCount = products.filter(product =>
    completedProducts.includes(product.goodsNo),
  ).length;
  const lowConfidence = recommendation.confidence < 0.5;

  return (
    <ScrollView
      testID="today-screen"
      className="w-full max-w-[640px] flex-1 self-center bg-white"
      contentContainerClassName="px-5 pb-8 pt-5"
      showsVerticalScrollIndicator={false}
    >
      <View className="flex-row items-start justify-between">
        <View className="flex-1 pr-3">
          <Text className="text-sm font-medium text-muted">오늘의 추천</Text>
          <Text className="mt-1 text-[30px] font-light tracking-tight text-ink">
            {currentUser?.name ?? '회원'}님, 오늘도 차분하게.
          </Text>
        </View>
        <ProfileShortcut
          onPress={controller.openProfile}
          testID="open-profile-app"
          initials={currentUser?.initials}
        />
      </View>

      {recommendation.medicalAdvice.recommended ? (
        <Card tone="ink" className="mt-6 p-6">
          <Pill label="의료 상담 권고" tone="dark" />
          <Text className="mt-5 text-2xl font-semibold leading-8 text-white">
            제품보다 상담 안내를 먼저 확인해 주세요.
          </Text>
          <Text className="mt-3 text-sm leading-5 text-white">
            {recommendation.medicalAdvice.reasons[0] ??
              '증상이 지속되면 전문가에게 상담을 권해요.'}
          </Text>
        </Card>
      ) : null}

      <Card tone="aloe" className="mt-6 overflow-hidden p-6">
        <View className="flex-row items-center justify-between">
          <Pill label={lowConfidence ? '참고용 결과' : '오늘의 포커스'} tone="dark" />
          <Text className="text-sm font-semibold text-white">
            {Math.round(recommendation.confidence * 100)}% 신뢰도
          </Text>
        </View>
        <Text className="mt-8 text-[32px] font-light leading-9 tracking-tight text-white">
          {recommendation.headline}
        </Text>
        <Text className="mt-4 text-sm leading-5 text-white">
          {recommendation.summary}
        </Text>
      </Card>

      {lowConfidence ? (
        <View className="mt-4 rounded-card border border-aloe bg-pistachio px-5 py-4">
          <Text className="text-sm leading-5 text-aloe">
            사진 정보가 충분하지 않아 참고용으로만 표시합니다. 다음 촬영에서 더
            나은 결과를 확인할 수 있어요.
          </Text>
        </View>
      ) : null}

      <View className="mb-4 mt-8 flex-row items-end justify-between">
        <View>
          <Text className="text-[22px] font-semibold tracking-tight text-ink">
            오늘 바르는 순서
          </Text>
          <Text className="mt-1 text-sm text-muted">
            {completedCount}/{products.length} 단계 완료
          </Text>
        </View>
        <Pill label="추천 제품" tone="shade" />
      </View>

      {products.length === 0 ? (
        <Card tone="pistachio">
          <Text className="text-base font-semibold text-ink">
            오늘 표시할 제품이 없어요.
          </Text>
          <Text className="mt-2 text-sm leading-5 text-muted">
            추천 결과를 다시 확인해 주세요.
          </Text>
        </Card>
      ) : (
        <View className="overflow-hidden rounded-card border border-line bg-cream">
          {products.map((product, index) => {
            const completed = completedProducts.includes(product.goodsNo);
            return (
              <Pressable
                key={product.goodsNo || `${product.slot}-${index}`}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: completed }}
                accessibilityLabel={`${product.name} 사용 완료`}
                onPress={() => toggleProduct(product.goodsNo)}
                testID={`today-product-${product.goodsNo}`}
                className={`flex-row px-5 py-5 ${
                  index < products.length - 1 ? 'border-b border-line' : ''
                } ${completed ? 'bg-pistachio' : 'bg-cream'}`}
              >
                <View
                  className={`h-8 w-8 items-center justify-center rounded-full border ${
                    completed
                      ? 'border-aloe bg-aloe'
                      : 'border-aloe bg-pistachio'
                  }`}
                >
                  <Text
                    className={`text-sm font-semibold ${
                      completed ? 'text-white' : 'text-aloe'
                    }`}
                  >
                    {completed ? '✓' : product.order}
                  </Text>
                </View>
                <View className="ml-4 flex-1">
                  <Text className="text-xs font-semibold text-muted">
                    {product.slot}
                  </Text>
                  <Text
                    className={`mt-1 text-base font-semibold text-ink ${
                      completed ? 'opacity-50' : ''
                    }`}
                  >
                    {product.brand} · {product.name}
                  </Text>
                  <Text className="mt-1 text-sm leading-5 text-muted">
                    {product.functionalInfo}
                  </Text>
                  <Text className="mt-2 text-xs font-semibold text-ink">
                    {formatPrice(product.price)}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      )}

      {recommendation.analysisSummary ? (
        <Card className="mt-6">
          <Text className="text-sm font-semibold text-ink">왜 이렇게 추천했나요?</Text>
          <Text className="mt-2 text-sm leading-5 text-muted">
            {recommendation.analysisSummary}
          </Text>
        </Card>
      ) : null}

      <Text className="mb-3 mt-8 text-[22px] font-semibold tracking-tight text-ink">
        10초 체크
      </Text>
      <View className="flex-row gap-2">
        {['편안해요', '조금 건조해요', '자극 있어요'].map(item => (
          <Pressable
            key={item}
            accessibilityRole="button"
            accessibilityState={{ selected: feedback === item }}
            onPress={() => {
              setFeedback(item);
              if (item === '자극 있어요') setSosOpen(true);
            }}
            className={`min-h-12 flex-1 items-center justify-center rounded-full border px-2 ${
              feedback === item
                ? 'border-aloe bg-aloe'
                : 'border-aloe bg-pistachio'
            }`}
          >
            <Text
              className={`text-center text-xs font-semibold ${
                feedback === item ? 'text-white' : 'text-aloe'
              }`}
            >
              {item}
            </Text>
          </Pressable>
        ))}
      </View>

      <View className="mt-8 rounded-card border border-ink bg-cream p-5">
        <View className="flex-row items-center justify-between">
          <View className="flex-1 pr-5">
            <Text className="text-lg font-semibold text-ink">
              피부가 불편하게 느껴지나요?
            </Text>
            <Text className="mt-2 text-sm leading-5 text-muted">
              사용을 멈추고 상태를 기록하거나 상담 안내를 확인할 수 있어요.
            </Text>
          </View>
          <View className="w-24">
            <Button
              variant="outline"
              onPress={() => setSosOpen(true)}
              testID="open-sos"
            >
              SOS
            </Button>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
