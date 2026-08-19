import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Pill } from '../../components/ui/Pill';
import type { SkincareDemoController } from '../../hooks/useSkincareDemo';

interface RecommendationResultScreenProps {
  controller: SkincareDemoController;
}

const formatPrice = (price: number) => `${price.toLocaleString('ko-KR')}원`;

export function RecommendationResultScreen({
  controller,
}: RecommendationResultScreenProps) {
  const {
    recommendation,
    recommendationLoading,
    recommendationError,
    retryRecommendation,
    confirmRecommendation,
  } = controller;

  if (recommendationLoading && !recommendation) {
    return (
      <View
        testID="recommendation-loading"
        className="flex-1 items-center justify-center bg-white px-6"
      >
        <View className="h-20 w-20 items-center justify-center rounded-full bg-aloe">
          <View className="h-3 w-3 rounded-full bg-white" />
        </View>
        <Text className="mt-7 text-center text-[28px] font-light tracking-tight text-ink">
          추천 세트를 정리하고 있어요
        </Text>
        <Text className="mt-3 text-center text-sm leading-5 text-muted">
          사진 분석 API가 연결되기 전까지는 데모 결과로 안내합니다.
        </Text>
      </View>
    );
  }

  if (!recommendation) {
    return (
      <View
        testID="recommendation-error"
        className="flex-1 items-center justify-center bg-white px-6"
      >
        <Text className="text-center text-[28px] font-light tracking-tight text-ink">
          추천 결과를 준비하지 못했어요
        </Text>
        <Text className="mt-3 text-center text-sm leading-5 text-muted">
          {recommendationError ?? '잠시 후 다시 시도해 주세요.'}
        </Text>
        <View className="mt-6 w-full max-w-[320px]">
          <Button onPress={retryRecommendation} testID="retry-recommendation">
            다시 시도하기
          </Button>
        </View>
      </View>
    );
  }

  const lowConfidence = recommendation.confidence < 0.5;
  const sortedProducts = [...recommendation.products].sort(
    (a, b) => a.order - b.order,
  );

  return (
    <ScrollView
      testID="recommendation-screen"
      className="w-full max-w-[640px] flex-1 self-center bg-white"
      contentContainerClassName="px-5 pb-10 pt-5"
      showsVerticalScrollIndicator={false}
    >
      <View className="flex-row items-center justify-between">
        <Text className="text-base font-bold tracking-tight text-ink">
          Morrow
        </Text>
        <Pill label="추천 결과 · 데모" />
      </View>

      {recommendation.medicalAdvice.recommended ? (
        <Card tone="ink" className="mt-6 p-6" >
          <Pill label="의료 상담 권고" tone="dark" />
          <Text className="mt-5 text-[26px] font-semibold leading-8 text-white">
            제품보다 전문가 상담을 먼저 고려해 주세요.
          </Text>
          <View className="mt-4 gap-2">
            {recommendation.medicalAdvice.reasons.map(reason => (
              <Text key={reason} className="text-sm leading-5 text-white">
                • {reason}
              </Text>
            ))}
          </View>
        </Card>
      ) : null}

      <View className="relative mt-6 pb-3 pr-2">
        <View
          className="absolute bottom-0 left-3 right-0 top-3 border border-aloe bg-pistachio"
          style={styles.frameOffset}
        />
        <View
          className="overflow-hidden bg-aloe p-6"
          style={styles.frameMain}
        >
          <Text className="text-xs font-semibold text-white">
            {recommendation.diagnosis}
          </Text>
          <Text className="mt-5 text-[32px] font-light leading-9 tracking-tight text-white">
            {recommendation.headline}
          </Text>
          <Text className="mt-4 text-sm leading-5 text-white">
            {recommendation.summary}
          </Text>
        </View>
      </View>

      <View className="mt-6 flex-row items-center justify-between rounded-full border border-aloe bg-pistachio px-4 py-3">
        <Text className="text-sm font-semibold text-aloe">
          {lowConfidence ? '참고용 결과' : '추천 신뢰도'}
        </Text>
        <Text className="text-sm font-semibold text-aloe">
          {Math.round(recommendation.confidence * 100)}%
        </Text>
      </View>

      {lowConfidence ? (
        <Text className="mt-3 text-sm leading-5 text-muted">
          사진 정보가 충분하지 않아 참고용으로만 안내합니다. 진단이나 치료를
          대신하지 않아요.
        </Text>
      ) : null}

      <Text className="mb-3 mt-8 text-[22px] font-semibold tracking-tight text-ink">
        추천 제품 순서
      </Text>
      {sortedProducts.length === 0 ? (
        <Card tone="pistachio">
          <Text className="text-base font-semibold text-ink">
            현재 조건에 맞는 제품을 찾지 못했어요.
          </Text>
          <Text className="mt-2 text-sm leading-5 text-muted">
            다음 분석에서 후보를 다시 확인할 수 있어요.
          </Text>
        </Card>
      ) : (
        <View className="overflow-hidden rounded-card border border-line bg-cream">
          {sortedProducts.map((product, index) => (
            <View
              key={product.goodsNo || `${product.slot}-${index}`}
              className={`p-5 ${index < sortedProducts.length - 1 ? 'border-b border-line' : ''}`}
              testID={`recommendation-product-${product.goodsNo}`}
            >
              <View className="flex-row items-center justify-between">
                <Pill label={`${product.order}. ${product.slot}`} tone="shade" />
                <Text className="text-sm font-semibold text-ink">
                  {formatPrice(product.price)}
                </Text>
              </View>
              <Text className="mt-3 text-xs font-semibold text-muted">
                {product.brand}
              </Text>
              <Text className="mt-1 text-lg font-semibold text-ink">
                {product.name}
              </Text>
              <Text className="mt-2 text-sm leading-5 text-muted">
                {product.functionalInfo}
              </Text>
              <Text className="mt-3 text-xs leading-4 text-muted">
                적합도{' '}
                {Object.entries(product.suitability)
                  .map(([key, value]) => `${key} ${value ?? '—'}`)
                  .join(' · ') || '정보 없음'}{' '}
                · 근거 {product.suitabilitySource ?? '정보 없음'}
              </Text>
              {product.goodsNo ? (
                <Pressable
                  accessibilityRole="link"
                  accessibilityLabel={`${product.name} 상품 상세 보기`}
                  onPress={() =>
                    Linking.openURL(
                      `https://www.oliveyoung.co.kr/store/goods/getGoodsDetail.do?goodsNo=${product.goodsNo}`,
                    )
                  }
                  testID={`product-link-${product.goodsNo}`}
                  className="mt-4 min-h-11 self-start items-center justify-center rounded-full border border-aloe bg-pistachio px-4"
                >
                  <Text className="text-xs font-semibold text-aloe">
                    상품 상세 보기 ›
                  </Text>
                </Pressable>
              ) : null}
            </View>
          ))}
        </View>
      )}

      <View className="mt-4 flex-row items-center justify-between rounded-card bg-pistachio px-5 py-4">
        <Text className="text-sm font-semibold text-ink">추천 세트 합계</Text>
        <Text className="text-lg font-bold text-ink">
          {formatPrice(recommendation.totalPrice)}
        </Text>
      </View>

      {recommendation.analysisSummary ? (
        <Card className="mt-6">
          <Text className="text-sm font-semibold text-ink">분석 요약</Text>
          <Text className="mt-2 text-sm leading-5 text-muted">
            {recommendation.analysisSummary}
          </Text>
        </Card>
      ) : null}

      {recommendation.careRecommendations?.length ? (
        <Card tone="pistachio" className="mt-4">
          <Text className="text-sm font-semibold text-ink">생활 참고</Text>
          <View className="mt-2 gap-1">
            {recommendation.careRecommendations.map(item => (
              <Text key={item} className="text-sm leading-5 text-muted">
                • {item}
              </Text>
            ))}
          </View>
        </Card>
      ) : null}

      {recommendation.disclaimer ? (
        <Text className="mt-5 text-xs leading-4 text-muted">
          {recommendation.disclaimer}
        </Text>
      ) : null}

      <View className="mt-7">
        <Button
          onPress={confirmRecommendation}
          disabled={recommendationLoading}
          testID="confirm-recommendation"
        >
          이 추천으로 시작하기
        </Button>
      </View>
      <Text className="mt-3 text-center text-xs leading-4 text-muted">
        제품 순서는 토너·패드 → 로션·워터·밀크 → 크림 기준의 바르는 순서입니다.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  frameOffset: {
    borderTopLeftRadius: 55,
    borderTopRightRadius: 90,
    borderBottomRightRadius: 45,
    borderBottomLeftRadius: 78,
  },
  frameMain: {
    borderTopLeftRadius: 82,
    borderTopRightRadius: 44,
    borderBottomRightRadius: 86,
    borderBottomLeftRadius: 38,
  },
});
