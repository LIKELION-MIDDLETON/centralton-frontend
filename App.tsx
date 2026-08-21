import { LogBox, StatusBar, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabs } from './src/components/navigation/BottomTabs';
import { useSkincareDemo } from './src/hooks/useSkincareDemo';
import { ScanScreen } from './src/screens/scan/ScanScreen';
import { SkinScreen } from './src/screens/skin/SkinScreen';
import { TodayScreen } from './src/screens/today/TodayScreen';
import { SkinSurveyScreen } from './src/screens/onboarding/SkinSurveyScreen';
import { ProfileScreen } from './src/screens/profile/ProfileScreen';
import { ProfileSetupScreen } from './src/screens/profile/ProfileSetupScreen';
import { AuthScreen } from './src/screens/auth/AuthScreen';
import { InitialPhotoScreen } from './src/screens/onboarding/InitialPhotoScreen';
import { RecommendationResultScreen } from './src/screens/onboarding/RecommendationResultScreen';
import { DemoCheckoutScreen } from './src/screens/payment/DemoCheckoutScreen';
import { DemoPaymentCompleteScreen } from './src/screens/payment/DemoPaymentCompleteScreen';

if (__DEV__) {
  LogBox.ignoreLogs([
    'Attempted to import the module',
    'RCTScrollViewComponentView implements focusItemsInRect',
  ]);
}

function ProductApp() {
  const controller = useSkincareDemo();

  if (controller.authBootstrapLoading) {
    return (
      <SafeAreaView
        testID="auth-bootstrap-loading"
        className="flex-1 items-center justify-center bg-white px-6"
        edges={['top', 'bottom']}
      >
        <View className="h-16 w-16 items-center justify-center rounded-full bg-aloe">
          <View className="h-3 w-3 rounded-full bg-white" />
        </View>
      </SafeAreaView>
    );
  }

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

  if (controller.appStage === 'profileSetup') {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={['top', 'bottom']}>
        <ProfileSetupScreen controller={controller} />
      </SafeAreaView>
    );
  }

  if (controller.appStage === 'recommendation') {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={['top', 'bottom']}>
        <RecommendationResultScreen controller={controller} />
      </SafeAreaView>
    );
  }

  if (controller.appStage === 'checkout') {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={['top', 'bottom']}>
        <DemoCheckoutScreen controller={controller} />
      </SafeAreaView>
    );
  }

  if (controller.appStage === 'paymentComplete') {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={['top', 'bottom']}>
        <DemoPaymentCompleteScreen controller={controller} />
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
        {controller.activeTab === 'skin' ? (
          <SkinScreen controller={controller} />
        ) : null}
      </View>
      <BottomTabs
        activeTab={controller.activeTab}
        onChange={controller.setActiveTab}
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
