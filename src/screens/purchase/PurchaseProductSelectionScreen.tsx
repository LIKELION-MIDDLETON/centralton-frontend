import { Pressable, ScrollView, Text, View } from 'react-native';
import type { SkincareDemoController } from '../../hooks/useSkincareDemo';

interface PurchaseProductSelectionScreenProps {
  controller: SkincareDemoController;
}

export function PurchaseProductSelectionScreen({
  controller,
}: PurchaseProductSelectionScreenProps) {
  const { selectedModule, purchaseDuration, selectedPurchaseProductIds } =
    controller;

  if (!selectedModule || !purchaseDuration) {
    return <View className="flex-1 bg-white" />;
  }

  const durationMultiplier = purchaseDuration === '4weeks' ? 2 : 1;
  const selectedProducts = selectedModule.products.filter(product =>
    selectedPurchaseProductIds.includes(product.id),
  );
  const total = selectedProducts.reduce(
    (sum, product) => sum + product.price * durationMultiplier,
    0,
  );
  const durationLabel = purchaseDuration === '4weeks' ? '4주분' : '2주분';

  return (
    <View
      testID="purchase-products-screen"
      className="w-full max-w-[640px] flex-1 self-center bg-white"
    >
      <View className="flex-row items-center justify-between px-5 pb-3 pt-5">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="기간 선택으로 돌아가기"
          onPress={controller.backFromPurchaseProducts}
          testID="purchase-products-back"
          className="min-h-11 min-w-11 items-start justify-center"
        >
          <Text className="text-2xl text-ink">‹</Text>
        </Pressable>
        <Text className="text-sm font-semibold text-ink">제품 선택</Text>
        <Text className="text-xs font-semibold text-aloe">2 / 2</Text>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerClassName="px-5 pb-8 pt-6"
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-[30px] font-light tracking-tight text-ink">
              필요한 제품만{`\n`}골라 담아요.
            </Text>
            <Text className="mt-3 text-sm leading-5 text-muted">
              {selectedModule.name} · {durationLabel}
            </Text>
          </View>
          <View className="rounded-full border border-aloe bg-pistachio px-3 py-2">
            <Text className="text-xs font-semibold text-aloe">
              {selectedPurchaseProductIds.length}/
              {selectedModule.products.length}
            </Text>
          </View>
        </View>

        <Text className="mt-7 text-sm font-semibold text-ink">
          모듈 제품을 모두 선택해도, 몇 개만 선택해도 괜찮아요.
        </Text>
        <View className="mt-3 overflow-hidden rounded-[24px] border border-aloe">
          {selectedModule.products.map((product, index) => {
            const selected = selectedPurchaseProductIds.includes(product.id);
            return (
              <Pressable
                key={product.id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: selected, selected }}
                accessibilityLabel={`${product.name}${
                  selected ? ', 선택됨' : ''
                }`}
                onPress={() => controller.togglePurchaseProduct(product.id)}
                testID={`purchase-product-${product.id}`}
                className={`px-5 py-5 ${
                  index < selectedModule.products.length - 1
                    ? 'border-b border-aloe/20'
                    : ''
                } ${selected ? 'bg-aloe' : 'bg-pistachio'}`}
              >
                <View className="flex-row items-start">
                  <View
                    className={`mt-0.5 h-8 w-8 items-center justify-center rounded-full border ${
                      selected
                        ? 'border-white bg-aloe'
                        : 'border-aloe bg-pistachio'
                    }`}
                  >
                    <Text
                      className={`text-sm font-bold ${
                        selected ? 'text-white' : 'text-aloe'
                      }`}
                    >
                      {selected ? '✓' : '+'}
                    </Text>
                  </View>
                  <View className="ml-4 flex-1">
                    <Text
                      className={`text-xs font-semibold ${
                        selected ? 'text-white' : 'text-aloe'
                      }`}
                    >
                      {product.brand}
                    </Text>
                    <Text
                      className={`mt-1 text-base font-semibold ${
                        selected ? 'text-white' : 'text-aloe'
                      }`}
                    >
                      {product.name}
                    </Text>
                    <Text
                      className={`mt-1 text-sm leading-5 ${
                        selected ? 'text-white' : 'text-aloe'
                      }`}
                    >
                      {product.description}
                    </Text>
                  </View>
                  <Text
                    className={`text-sm font-semibold ${
                      selected ? 'text-white' : 'text-aloe'
                    }`}
                  >
                    {(product.price * durationMultiplier).toLocaleString(
                      'ko-KR',
                    )}
                    원
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <View className="mt-6 rounded-[24px] border border-line bg-cream px-5 py-4">
          <View className="flex-row items-center justify-between">
            <Text className="text-sm font-semibold text-ink">선택한 구성</Text>
            <Text className="text-sm font-semibold text-aloe">
              {selectedProducts.length}개 · {durationLabel}
            </Text>
          </View>
          <View className="mt-3 flex-row items-end justify-between">
            <Text className="text-xs text-muted">데모 예상 합계</Text>
            <Text className="text-2xl font-semibold text-ink">
              {total.toLocaleString('ko-KR')}원
            </Text>
          </View>
        </View>
      </ScrollView>

      <View className="border-t border-line bg-white px-5 pb-2 pt-3">
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: selectedProducts.length === 0 }}
          disabled={selectedProducts.length === 0}
          onPress={controller.addModuleToCart}
          testID="add-selected-products"
          className={`min-h-12 items-center justify-center rounded-full border border-aloe px-6 ${
            selectedProducts.length === 0
              ? 'bg-pistachio opacity-40'
              : 'bg-aloe'
          }`}
        >
          <Text
            className={`text-base font-semibold ${
              selectedProducts.length === 0 ? 'text-aloe' : 'text-white'
            }`}
          >
            장바구니에 담고 루틴 열기
          </Text>
        </Pressable>
        <Text className="mt-2 text-center text-xs leading-4 text-muted">
          결제는 연결되지 않은 데모입니다. 담은 구성은 주간 팩에서 확인할 수
          있어요.
        </Text>
      </View>
    </View>
  );
}
