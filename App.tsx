/**
 * THESIS: 오늘의 행동을 첫 화면에 두고, 점수 중심 피부 앱의 배열을 거부한다.
 * OWN-WORLD: white canvas, cream paper surfaces, Olive yellow-green accents, black pill actions.
 * STORY: 사용자는 오늘 루틴을 이해하고 스캔, Firewall, 팩, SOS로 조정한다.
 * FIRST VIEWPORT: 인사 아래 큰 yellow-green forecast와 완결된 루틴이 바로 이어진다.
 * FORM: native task console; attached DESIGN.md and four-tab product guide are authority.
 * FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, and DESIGN.md
 */

import { LogBox, StatusBar, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabs } from './src/components/navigation/BottomTabs';
import { SosSheet } from './src/components/feedback/SosSheet';
import { Button } from './src/components/ui/Button';
import { useSkincareDemo } from './src/hooks/useSkincareDemo';
import { PackScreen } from './src/screens/pack/PackScreen';
import { ScanScreen } from './src/screens/scan/ScanScreen';
import { SkinScreen } from './src/screens/skin/SkinScreen';
import { TodayScreen } from './src/screens/today/TodayScreen';
import { SkinSurveyScreen } from './src/screens/onboarding/SkinSurveyScreen';
import { ProfileScreen } from './src/screens/profile/ProfileScreen';
import { AuthScreen } from './src/screens/auth/AuthScreen';
import { InitialPhotoScreen } from './src/screens/onboarding/InitialPhotoScreen';
import { KitRecommendationScreen } from './src/screens/onboarding/KitRecommendationScreen';
import { ModuleDetailScreen } from './src/screens/purchase/ModuleDetailScreen';
import { PurchaseDurationScreen } from './src/screens/purchase/PurchaseDurationScreen';
import { PurchaseProductSelectionScreen } from './src/screens/purchase/PurchaseProductSelectionScreen';

if (__DEV__) {
  LogBox.ignoreLogs(['Attempted to import the module']);
}

function ProductApp() {
  const controller = useSkincareDemo();

  if (
    controller.appStage === 'auth' ||
    controller.appStage === 'login' ||
    controller.appStage === 'signup'
  ) {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={['top', 'bottom']}>
        <AuthScreen key={controller.appStage} controller={controller} />
      </SafeAreaView>
    );
  }

  if (controller.appStage === 'survey') {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={['top', 'bottom']}>
        <SkinSurveyScreen controller={controller} />
      </SafeAreaView>
    );
  }

  if (controller.appStage === 'initialPhoto') {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={['top', 'bottom']}>
        <InitialPhotoScreen controller={controller} />
      </SafeAreaView>
    );
  }

  if (controller.appStage === 'profile') {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={['top', 'bottom']}>
        <ProfileScreen controller={controller} />
      </SafeAreaView>
    );
  }

  if (controller.dashboardError) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-white px-6">
        <Text className="text-center text-2xl font-semibold text-ink">
          루틴을 불러오지 못했어요
        </Text>
        <Text className="mt-3 text-center text-sm leading-5 text-muted">
          연결을 확인한 뒤 다시 시도해 주세요.
        </Text>
        <View className="mt-6 w-full max-w-[320px]">
          <Button onPress={controller.retryDashboard}>다시 시도하기</Button>
        </View>
      </SafeAreaView>
    );
  }

  if (!controller.dashboard) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-white">
        <View className="h-14 w-14 items-center justify-center rounded-full bg-aloe">
          <View className="h-3 w-3 rounded-full bg-ink" />
        </View>
        <Text className="mt-5 text-sm font-semibold text-ink">
          추천 키트와 오늘의 루틴을 준비하고 있어요
        </Text>
      </SafeAreaView>
    );
  }

  if (controller.appStage === 'moduleDetail') {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={['top', 'bottom']}>
        <ModuleDetailScreen controller={controller} />
      </SafeAreaView>
    );
  }

  if (controller.appStage === 'purchaseDuration') {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={['top', 'bottom']}>
        <PurchaseDurationScreen controller={controller} />
      </SafeAreaView>
    );
  }

  if (controller.appStage === 'purchaseProducts') {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={['top', 'bottom']}>
        <PurchaseProductSelectionScreen controller={controller} />
      </SafeAreaView>
    );
  }

  if (controller.appStage === 'kitRecommendation') {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={['top', 'bottom']}>
        <KitRecommendationScreen controller={controller} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top', 'bottom']}>
      <View className="flex-1">
        {controller.activeTab === 'today' ? (
          <TodayScreen controller={controller} />
        ) : null}
        {controller.activeTab === 'scan' ? (
          <ScanScreen controller={controller} />
        ) : null}
        {controller.activeTab === 'pack' ? (
          <PackScreen controller={controller} />
        ) : null}
        {controller.activeTab === 'skin' ? (
          <SkinScreen controller={controller} />
        ) : null}
      </View>
      <BottomTabs
        activeTab={controller.activeTab}
        onChange={controller.setActiveTab}
      />
      <SosSheet
        visible={controller.sosOpen}
        onClose={() => controller.setSosOpen(false)}
        onActivate={controller.activateRecovery}
      />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <ProductApp />
    </SafeAreaProvider>
  );
}
