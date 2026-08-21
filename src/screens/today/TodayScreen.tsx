import { Pressable, ScrollView, Text, View } from 'react-native';
import { Card } from '../../components/ui/Card';
import { Pill } from '../../components/ui/Pill';
import { ProfileShortcut } from '../../components/profile/ProfileShortcut';
import type { SkincareDemoController } from '../../hooks/useSkincareDemo';

interface TodayScreenProps {
  controller: SkincareDemoController;
}

const formatPrice = (price: number | null | undefined) =>
  typeof price === 'number' && Number.isFinite(price)
    ? `${price.toLocaleString('ko-KR')}원`
    : null;
const productPriceLabel = (product: {
  dailyPrice: number | null;
  dailyUsage: string | null;
  salePrice: number | null;
  totalCapacity: string | null;
  price: number | null;
}) => {
  if (product.dailyPrice !== null || product.dailyUsage) {
    return [
      product.dailyPrice !== null ? `1일 예상 ${formatPrice(product.dailyPrice)}` : null,
      product.dailyUsage ? `사용량 ${product.dailyUsage}/일` : null,
    ].filter(Boolean).join(' · ');
  }
  return [
    product.salePrice !== null || product.price !== null
      ? `판매가 ${formatPrice(product.salePrice ?? product.price)}`
      : null,
    product.totalCapacity ? `총 용량 ${product.totalCapacity}` : null,
  ].filter(Boolean).join(' · ') || null;
};
const productIdFor = (product: { id?: string | null; goodsNo: string; slot: string; name: string }, index: number) =>
  product.id || product.goodsNo || `${product.slot || product.name || 'product'}-${index}`;

export function TodayScreen({ controller }: TodayScreenProps) {
  const {
    recommendation,
    currentUser,
    completedProducts,
    toggleProduct,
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
    (a, b) => a.displayOrder - b.displayOrder,
  );
  const basicRoutine = products
    .filter(product => product.isCoreRoutine && product.applicationOrder !== null)
    .sort((a, b) => (a.applicationOrder ?? Infinity) - (b.applicationOrder ?? Infinity));
  const recommendedTogether = products.filter(
    product => !(product.isCoreRoutine && product.applicationOrder !== null),
  );
  const completedCount = basicRoutine.filter((product, index) =>
    completedProducts.includes(productIdFor(product, index)),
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

      <View className="mt-7 border-b border-line pb-5">
        <View className="flex-row items-center justify-between">
          <Pill label={lowConfidence ? '참고용 결과' : '오늘의 포커스'} tone="shade" />
          <Text className="text-sm font-semibold text-aloe">
            {Math.round(recommendation.confidence * 100)}% 신뢰도
          </Text>
        </View>
        <Text className="mt-5 text-[30px] font-light leading-9 tracking-tight text-ink">
          {recommendation.headline}
        </Text>
        <Text className="mt-3 text-sm leading-5 text-muted">
          {recommendation.summary}
        </Text>
      </View>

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
            기본 루틴
          </Text>
          <Text className="mt-1 text-sm text-muted">
            {completedCount}/{basicRoutine.length} 단계 완료
          </Text>
        </View>
        <Pill label="토너 · 로션 · 크림" tone="shade" />
      </View>

      {basicRoutine.length === 0 ? (
        <Card tone="pistachio">
          <Text className="text-base font-semibold text-ink">
            기본 루틴 제품이 아직 없어요.
          </Text>
          <Text className="mt-2 text-sm leading-5 text-muted">
            서버 추천 결과에 applicationOrder가 있는 제품이 표시됩니다.
          </Text>
        </Card>
      ) : (
        <View className="overflow-hidden rounded-card border border-line bg-cream">
          {basicRoutine.map((product, index) => {
            const productId = productIdFor(product, index);
            const completed = completedProducts.includes(productId);
            return (
              <Pressable
                key={productId}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: completed }}
                accessibilityLabel={`${product.name} 사용 완료`}
                onPress={() => toggleProduct(productId)}
                testID={`today-product-${productId}`}
                className={`flex-row px-5 py-5 ${
                  index < basicRoutine.length - 1 ? 'border-b border-line' : ''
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
                    {completed ? '✓' : product.applicationOrder}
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
                  {product.recommendationReason?.trim() ? (
                    <Text className="mt-2 text-sm leading-5 text-aloe">
                      추천 이유 · {product.recommendationReason.trim()}
                    </Text>
                  ) : null}
                  {productPriceLabel(product) ? (
                    <Text className="mt-2 text-xs font-semibold text-ink">
                      {productPriceLabel(product)}
                    </Text>
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      )}

      {recommendedTogether.length > 0 ? (
        <View className="mt-8">
          <View className="mb-3 flex-row items-end justify-between">
            <View>
              <Text className="text-[22px] font-semibold tracking-tight text-ink">
                함께 추천된 제품
              </Text>
              <Text className="mt-1 text-sm text-muted">
                별도 도포 순서를 정하지 않은 보조 제품 묶음
              </Text>
            </View>
            <Pill label={`${recommendedTogether.length}개`} tone="shade" />
          </View>
          <View className="overflow-hidden rounded-card border border-line bg-cream">
            {recommendedTogether.map((product, index) => (
              <View
                key={`${product.goodsNo || product.name || product.slot}-${index}`}
                className={`p-5 ${index < recommendedTogether.length - 1 ? 'border-b border-line' : ''}`}
              >
                <View className="flex-row items-center justify-between">
                  <Pill label={product.slot || '추천 제품'} tone="shade" />
                  <Text className="text-xs font-semibold text-muted">
                    함께 추천
                  </Text>
                </View>
                <Text className="mt-3 text-base font-semibold text-ink">
                  {product.brand} · {product.name}
                </Text>
                {product.functionalInfo ? (
                  <Text className="mt-2 text-sm leading-5 text-muted">
                    {product.functionalInfo}
                  </Text>
                ) : null}
                {product.recommendationReason?.trim() ? (
                  <Text className="mt-2 text-sm leading-5 text-aloe">
                    추천 이유 · {product.recommendationReason.trim()}
                  </Text>
                ) : null}
                {productPriceLabel(product) ? (
                  <Text className="mt-2 text-xs font-semibold text-ink">
                    {productPriceLabel(product)}
                  </Text>
                ) : null}
              </View>
            ))}
          </View>
        </View>
      ) : null}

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

    </ScrollView>
  );
}
