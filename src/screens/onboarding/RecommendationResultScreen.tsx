import { useState } from 'react';
import {
  Image,
  Linking,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Pill } from '../../components/ui/Pill';
import type { SkincareDemoController } from '../../hooks/useSkincareDemo';
import type { RecommendationProduct } from '../../types/recommendation';

interface RecommendationResultScreenProps {
  controller: SkincareDemoController;
}

/**
 * The API can add display metadata without changing the product card. Keep
 * those fields at this UI boundary so the screen remains compatible with the
 * current normalized response while the backend contract settles.
 */
type DisplayProduct = Omit<RecommendationProduct, 'order'> & {
  order?: number | null;
  applicationOrder?: number | null;
  displayOrder?: number | null;
  usageGroup?: string | null;
  category?: string | null;
  slotKey?: string | null;
  dailyPrice?: number | null;
  dailyUsage?: string | null;
  totalCapacity?: string | null;
  salePrice?: number | null;
  recommendationReason?: string | null;
};

const formatPrice = (price: unknown) => {
  const value = typeof price === 'number' && Number.isFinite(price) ? price : null;
  return value === null ? null : `${value.toLocaleString('ko-KR')}원`;
};

const textValue = (value: unknown, fallback: string) =>
  typeof value === 'string' && value.trim() ? value.trim() : fallback;

const asProduct = (product: RecommendationProduct) => product as DisplayProduct;

const getSlot = (product: DisplayProduct) => textValue(product.slot, '제품');

/**
 * `applicationOrder` is authoritative. Display order is only a legacy fallback
 * inside the adapter and never becomes a new usage step in this screen.
 */
const getApplicationOrder = (product: DisplayProduct): number | null => {
  return typeof product.applicationOrder === 'number' &&
    Number.isFinite(product.applicationOrder)
    ? product.applicationOrder
    : null;
};

const normalizedSlot = (product: DisplayProduct) => getSlot(product).trim().toLowerCase();

const isBasicRoutineProduct = (product: DisplayProduct) => {
  const order = getApplicationOrder(product);
  return product.isCoreRoutine === true && order !== null;
};

const getDisplayOrder = (product: DisplayProduct, index: number) => {
  const value = product.displayOrder;
  return typeof value === 'number' && Number.isFinite(value) ? value : index;
};

const usageGroupLabel = (product: DisplayProduct) => {
  switch (product.supplementalGroup) {
    case 'cleanser/remover':
      return '클렌저 · 리무버';
    case 'essence/serum':
      return '에센스 · 세럼';
    case 'sun-care':
      return '선케어';
    case 'mist/special-care':
      return '미스트 · 스페셜 케어';
    default:
      break;
  }
  const group = textValue(product.usageGroup ?? product.category, '').toLowerCase();
  const slot = normalizedSlot(product);
  if (group.includes('clean') || group.includes('remov') || /클렌|리무버/.test(group)) {
    return '클렌저 · 리무버';
  }
  if (group.includes('essence') || group.includes('serum') || /에센스|세럼/.test(group)) {
    return '에센스 · 세럼';
  }
  if (group.includes('treatment') || /에센스|세럼|트리트먼트/.test(group)) {
    return '에센스 · 세럼';
  }
  if (group.includes('protect') || /선케어|선크림|프로텍트/.test(group)) {
    return '선케어';
  }
  if (group.includes('occasional') || /미스트|스페셜|간헐/.test(group)) {
    return '미스트 · 스페셜 케어';
  }
  if (group.includes('sun') || /선케어|선크림/.test(group)) {
    return '선케어';
  }
  if (/클렌|리무버/.test(slot)) return '클렌저 · 리무버';
  if (/에센스|세럼/.test(slot)) return '에센스 · 세럼';
  if (/선케어|선크림|suncare|sunscreen/.test(slot)) return '선케어';
  if (/미스트|mist/.test(slot)) return '미스트 · 스페셜 케어';
  return '기타 추천';
};

const productKey = (product: DisplayProduct, index: number) => {
  const backendId = textValue(product.id, '');
  const goodsNo = textValue(product.goodsNo, '');
  return backendId || goodsNo || `${getSlot(product)}-${index}`;
};

const safeProductUrl = (productUrl: string, goodsNo: string) => {
  if (/^https?:\/\//i.test(productUrl)) return productUrl;
  if (!goodsNo) return '';
  return `https://www.oliveyoung.co.kr/store/goods/getGoodsDetail.do?goodsNo=${encodeURIComponent(goodsNo)}`;
};

const safeImageUrl = (imageUrl: unknown) => {
  if (typeof imageUrl !== 'string') return '';
  const value = imageUrl.trim();
  return /^https:\/\//i.test(value) ? value : '';
};

const suitabilityCopy = (product: DisplayProduct) => {
  const suitability = product.suitability;
  if (!suitability || typeof suitability !== 'object') return null;
  const values = Object.entries(suitability)
    .map(([key, value]) => `${key} ${value ?? '—'}`)
    .join(' · ');
  if (!values) return null;
  return `적합도 ${values}${product.suitabilitySource ? ` · 근거 ${product.suitabilitySource}` : ''}`;
};

const productPriceLines = (product: DisplayProduct) => {
  const dailyPrice = formatPrice(product.dailyPrice);
  const dailyUsage = textValue(product.dailyUsage, '');
  if (dailyPrice || dailyUsage) {
    return [
      dailyPrice ? `1일 예상 ${dailyPrice}` : null,
      dailyUsage ? `사용량 ${dailyUsage}/일` : null,
    ].filter((line): line is string => Boolean(line));
  }

  const salePrice = formatPrice(product.salePrice ?? product.price);
  return [
    salePrice ? `판매가 ${salePrice}` : null,
    product.totalCapacity ? `총 용량 ${product.totalCapacity}` : null,
  ].filter((line): line is string => Boolean(line));
};

interface ProductCardProps {
  product: DisplayProduct;
  index: number;
  basicRoutine: boolean;
}

function ProductCard({ product, index, basicRoutine }: ProductCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const order = getApplicationOrder(product);
  const name = textValue(product.name, '제품명 정보 없음');
  const brand = textValue(product.brand, '브랜드 정보 없음');
  const functionalInfo = textValue(
    product.functionalInfo,
    '제품 상세 정보는 상품 페이지에서 확인해 주세요.',
  );
  const goodsNo = textValue(product.goodsNo, '');
  const productUrl = textValue(product.productUrl, '');
  const detailUrl = safeProductUrl(productUrl, goodsNo);
  const suitability = suitabilityCopy(product);
  const priceLines = productPriceLines(product);
  const imageUrl = safeImageUrl(product.imageUrl);
  const showImage = Boolean(imageUrl) && !imageFailed;

  const card = (
    <View
      className={`p-5 ${basicRoutine ? 'bg-cream' : 'bg-white'}`}
      testID={`${basicRoutine ? 'recommendation-basic' : 'recommendation-auxiliary'}-product-${productKey(product, index)}`}
    >
      <View className="flex-row items-start gap-4">
        <View className="h-24 w-24 shrink-0 overflow-hidden rounded-card border border-line bg-soft">
          {showImage ? (
            <Image
              accessible
              accessibilityLabel={`${name} 상품 이미지`}
              className="h-full w-full"
              onError={() => setImageFailed(true)}
              resizeMode="contain"
              source={{ uri: imageUrl }}
              testID={`product-image-${productKey(product, index)}`}
            />
          ) : (
            <View
              className="h-full w-full items-center justify-center px-2"
              testID={`product-image-fallback-${productKey(product, index)}`}
            >
              <Text className="text-center text-xs font-semibold leading-4 text-muted">
                이미지 준비 중
              </Text>
            </View>
          )}
        </View>
        <View className="flex-1">
          <View className="flex-row items-center gap-2">
            {basicRoutine && order !== null ? (
              <View className="h-8 w-8 items-center justify-center rounded-full border border-aloe bg-aloe">
                <Text className="text-sm font-bold text-white">{order}</Text>
              </View>
            ) : null}
            <Pill label={getSlot(product)} tone={basicRoutine ? 'shade' : 'mint'} />
          </View>
          <Text className="mt-3 text-xs font-semibold text-muted">{brand}</Text>
          <Text className="mt-1 text-lg font-semibold leading-6 text-ink">{name}</Text>
          {priceLines.length ? (
            <View className="mt-3 gap-1">
              {priceLines.map(line => (
                <Text key={line} className="text-xs font-semibold text-ink">
                  {line}
                </Text>
              ))}
            </View>
          ) : null}
        </View>
      </View>

      <Text className="mt-3 text-sm leading-5 text-muted">{functionalInfo}</Text>
      {textValue(product.recommendationReason, '') ? (
        <Text className="mt-3 text-sm leading-5 text-aloe">
          추천 이유 · {textValue(product.recommendationReason, '')}
        </Text>
      ) : null}
      {suitability ? (
        <Text className="mt-3 text-xs leading-4 text-muted">{suitability}</Text>
      ) : null}

      {detailUrl ? (
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`${name} 상품 상세 보기`}
          onPress={() =>
            Linking.openURL(
              detailUrl,
            )
          }
          testID={`product-link-${productKey(product, index)}`}
          className="mt-4 min-h-11 self-start items-center justify-center rounded-full border border-aloe bg-pistachio px-4"
        >
          <Text className="text-xs font-semibold text-aloe">상품 상세 보기</Text>
        </Pressable>
      ) : null}
    </View>
  );

  return <View testID={`recommendation-product-${productKey(product, index)}`}>{card}</View>;
}

function EmptyProducts() {
  return (
    <Card tone="pistachio" className="mt-4">
      <Text className="text-base font-semibold text-ink">추천 제품이 아직 없어요.</Text>
      <Text className="mt-2 text-sm leading-5 text-muted">
        분석 결과를 다시 불러오거나, 잠시 후 다시 시도해 주세요.
      </Text>
    </Card>
  );
}

export function RecommendationResultScreen({
  controller,
}: RecommendationResultScreenProps) {
  const {
    recommendation,
    recommendationLoading,
    recommendationError,
    retryRecommendation,
    confirmRecommendation,
    beginDemoCheckout,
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
          추천 결과를 준비하고 있어요
        </Text>
        <Text className="mt-3 text-center text-sm leading-5 text-muted">
          사진 분석 결과를 안전하게 불러오는 중입니다. 잠시만 기다려 주세요.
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
          추천 결과를 불러오지 못했어요
        </Text>
        <Text className="mt-3 text-center text-sm leading-5 text-muted">
          {recommendationError ?? '네트워크 상태를 확인한 뒤 다시 시도해 주세요.'}
        </Text>
        <View className="mt-6 w-full max-w-[320px]">
          <Button onPress={retryRecommendation} testID="retry-recommendation">
            다시 불러오기
          </Button>
        </View>
      </View>
    );
  }

  const products = recommendation.products.map(asProduct);
  const hasPurchaseOption = recommendation.purchaseOptions.some(
    option => option.totalPrice !== null,
  );
  const basicRoutine = products
    .filter(isBasicRoutineProduct)
    .sort((a, b) => (getApplicationOrder(a) ?? 0) - (getApplicationOrder(b) ?? 0));
  const auxiliaryProducts = products
    .filter(product => !isBasicRoutineProduct(product))
    .sort(
      (a, b) =>
        getDisplayOrder(a, products.indexOf(a)) - getDisplayOrder(b, products.indexOf(b)),
    );
  const lowConfidence = Number(recommendation.confidence) < 0.5;
  const medicalAdvice = recommendation.medicalAdvice ?? {
    recommended: false,
    reasons: [],
  };
  const reasons = Array.isArray(medicalAdvice.reasons)
    ? medicalAdvice.reasons.filter(Boolean)
    : [];

  const auxiliaryGroups = auxiliaryProducts.reduce<Record<string, DisplayProduct[]>>(
    (groups, product) => {
      const label = usageGroupLabel(product);
      groups[label] = groups[label] ? [...groups[label], product] : [product];
      return groups;
    },
    {},
  );

  return (
    <ScrollView
      testID="recommendation-screen"
      className="w-full max-w-[640px] flex-1 self-center bg-white"
      contentContainerClassName="px-5 pb-10 pt-5"
      showsVerticalScrollIndicator={false}
    >
      <View className="flex-row items-center justify-between">
        <Text className="text-base font-bold tracking-tight text-ink">Morrow</Text>
        <Pill label="맞춤 추천 결과" />
      </View>

      {recommendationLoading ? (
        <View
          testID="recommendation-refreshing"
          className="mt-5 rounded-card border border-aloe bg-pistachio px-5 py-4"
        >
          <Text className="text-sm font-semibold text-aloe">최신 추천 결과를 불러오는 중이에요.</Text>
          <Text className="mt-1 text-xs leading-4 text-muted">잠시 후 화면을 다시 확인해 주세요.</Text>
        </View>
      ) : null}

      {recommendationError ? (
        <View
          testID="recommendation-refresh-error"
          className="mt-5 rounded-card border border-aloe bg-pistachio px-5 py-4"
        >
          <Text className="text-sm font-semibold text-ink">최신 추천 결과를 불러오지 못했어요.</Text>
          <Text className="mt-1 text-xs leading-4 text-muted">{recommendationError}</Text>
          <View className="mt-3 self-start">
            <Button onPress={retryRecommendation} variant="outline" testID="retry-recommendation-inline">
              다시 불러오기
            </Button>
          </View>
        </View>
      ) : null}

      {medicalAdvice.recommended ? (
        <Card tone="ink" className="mt-6 p-6">
          <View testID="medical-advice">
            <Pill label="의료 상담 권고" tone="dark" />
            <Text className="mt-5 text-[26px] font-semibold leading-8 text-white">
              제품보다 전문가 상담을 먼저 고려해 주세요.
            </Text>
            <View className="mt-4 gap-2">
              {(reasons.length
                ? reasons
                : ['불편함이 지속되면 전문가에게 상담을 권해요.']
              ).map(reason => (
                <Text key={reason} className="text-sm leading-5 text-white">
                  · {reason}
                </Text>
              ))}
            </View>
          </View>
        </Card>
      ) : null}

      <View className="mt-7 border-b border-line pb-5">
        <Text className="text-xs font-semibold text-aloe">
          {textValue(recommendation.diagnosis, '사진 분석 결과')}
        </Text>
        <Text className="mt-3 text-[30px] font-light leading-9 tracking-tight text-ink">
          {textValue(recommendation.headline, '나에게 맞는 케어를 확인해 보세요')}
        </Text>
        <Text className="mt-3 text-sm leading-5 text-muted">
          {textValue(recommendation.summary, '추천 근거를 제품 정보와 함께 확인할 수 있어요.')}
        </Text>
      </View>

      <View className="mt-6 flex-row items-center justify-between rounded-full border border-aloe bg-pistachio px-4 py-3">
        <Text className="text-sm font-semibold text-aloe">
          {lowConfidence ? '참고용 결과' : '추천 신뢰도'}
        </Text>
        <Text className="text-sm font-semibold text-aloe">
          {Math.round(Math.max(0, Number(recommendation.confidence) || 0) * 100)}%
        </Text>
      </View>

      {lowConfidence ? (
        <Text className="mt-3 text-sm leading-5 text-muted">
          사진 정보가 충분하지 않아 참고용으로만 안내합니다. 진단이나 치료를 대신하지 않아요.
        </Text>
      ) : null}

      <View className="mt-8">
        <Text className="text-[22px] font-semibold tracking-tight text-ink">기본 루틴</Text>
        <Text className="mt-1 text-sm leading-5 text-muted">
          서버가 지정한 바르는 순서가 있는 토너·로션·크림 제품만 표시합니다.
        </Text>
      </View>

      {basicRoutine.length === 0 ? (
        <View testID="recommendation-basic-empty">
          <EmptyProducts />
        </View>
      ) : (
        <View
          testID="recommendation-basic-routine"
          className="mt-4 overflow-hidden rounded-card border border-line bg-cream"
        >
          {basicRoutine.map((product, index) => (
            <View key={`${productKey(product, index)}-${index}`}>
              <ProductCard product={product} index={index} basicRoutine />
              {index < basicRoutine.length - 1 ? (
                <View className="mx-5 border-b border-line" />
              ) : null}
            </View>
          ))}
        </View>
      )}

      {auxiliaryProducts.length ? (
        <View testID="recommendation-auxiliary" className="mt-8">
          <Text className="text-[22px] font-semibold tracking-tight text-ink">
            함께 추천된 제품
          </Text>
          <Text className="mt-1 text-sm leading-5 text-muted">
            기본 루틴과 함께 참고할 제품입니다. 바르는 순서는 제품 안내를 확인해 주세요.
          </Text>
          {Object.entries(auxiliaryGroups).map(([group, groupProducts]) => (
            <View
              key={group}
              className="mt-4 overflow-hidden rounded-card border border-line bg-white"
            >
              <View className="border-b border-line bg-pistachio px-5 py-4">
                <Text className="text-sm font-semibold text-aloe">{group}</Text>
              </View>
              {groupProducts.map((product, index) => (
                <View key={`${productKey(product, index)}-${index}`}>
                  <ProductCard product={product} index={index} basicRoutine={false} />
                  {index < groupProducts.length - 1 ? (
                    <View className="mx-5 border-b border-line" />
                  ) : null}
                </View>
              ))}
            </View>
          ))}
        </View>
      ) : null}

      {recommendation.dailyTotal !== null || recommendation.totalPrice !== null ? (
        <View className="mt-4 rounded-card bg-pistachio px-5 py-4">
          {recommendation.dailyTotal !== null ? (
            <View className="flex-row items-center justify-between">
              <Text className="text-sm font-semibold text-ink">1일 예상 합계</Text>
              <Text className="text-lg font-bold text-ink">
                {formatPrice(recommendation.dailyTotal)}
              </Text>
            </View>
          ) : null}
          {recommendation.dailyTotal === null && recommendation.totalPrice !== null ? (
            <View className="flex-row items-center justify-between">
              <Text className="text-sm font-semibold text-ink">추천 제품 합계</Text>
              <Text className="text-lg font-bold text-ink">
                {formatPrice(recommendation.totalPrice)}
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}

      {recommendation.analysisSummary ? (
        <Card className="mt-6">
          <Text className="text-sm font-semibold text-ink">분석 요약</Text>
          <Text className="mt-2 text-sm leading-5 text-muted">{recommendation.analysisSummary}</Text>
        </Card>
      ) : null}

      {recommendation.careRecommendations?.length ? (
        <Card tone="pistachio" className="mt-4">
          <Text className="text-sm font-semibold text-ink">생활 참고</Text>
          <View className="mt-2 gap-1">
            {recommendation.careRecommendations.map(item => (
              <Text key={item} className="text-sm leading-5 text-muted">· {item}</Text>
            ))}
          </View>
        </Card>
      ) : null}

      {recommendation.disclaimer ? (
        <Text className="mt-5 text-xs leading-4 text-muted">{recommendation.disclaimer}</Text>
      ) : null}

      <View className="mt-7">
        <Button
          onPress={beginDemoCheckout}
          disabled={recommendationLoading || products.length === 0 || !hasPurchaseOption}
          testID="begin-demo-checkout"
        >
          {hasPurchaseOption ? '기간을 선택해 가상 결제하기' : '기간별 금액 준비 중'}
        </Button>
      </View>
      <View className="mt-3">
        <Button
          onPress={confirmRecommendation}
          disabled={recommendationLoading}
          variant="outline"
          testID="confirm-recommendation"
        >
          결제 없이 루틴 시작하기
        </Button>
      </View>
      <Text className="mt-3 text-center text-xs leading-4 text-muted">
        기본 루틴은 서버가 지정한 applicationOrder를 따릅니다. 함께 추천된 제품에는 임의의 사용 순서를 부여하지 않습니다.
      </Text>
  </ScrollView>
  );
}
