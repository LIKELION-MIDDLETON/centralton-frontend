import { useMemo, useRef, useState } from 'react';
import {
  demoSkincareService,
  type SkincareService,
} from '../services/skincareService';
import { demoSurveyAnswers, surveyQuestions } from '../mocks/survey';
import { demoAuthService, type AuthService } from '../services/authService';
import {
  demoOnboardingService,
  type OnboardingService,
} from '../services/onboardingService';
import type {
  DashboardData,
  FirewallResult,
  RoutinePeriod,
  ScanStage,
  TabKey,
} from '../types/skincare';
import type {
  SurveyAnswers,
  SurveyOption,
  SurveyQuestion,
} from '../types/survey';
import type { LoginInput, OnboardingStatus, SignupInput } from '../types/auth';
import type { InitialPhotoStage } from '../types/onboarding';
import type { UserProfile } from '../types/profile';
import type {
  CartSummary,
  ModuleDetailSource,
  PurchaseDuration,
} from '../types/purchase';

export type AppStage =
  | 'auth'
  | 'login'
  | 'signup'
  | 'survey'
  | 'initialPhoto'
  | 'kitRecommendation'
  | 'moduleDetail'
  | 'purchaseDuration'
  | 'purchaseProducts'
  | 'app'
  | 'profile';

const createEmptySurveyAnswers = (): SurveyAnswers => ({
  skinType: [],
  concerns: [],
  duration: [],
  areas: [],
  reactivity: [],
  diagnosis: [],
});

const createDemoSurveyAnswers = (): SurveyAnswers => ({
  skinType: [...demoSurveyAnswers.skinType],
  concerns: [...demoSurveyAnswers.concerns],
  duration: [...demoSurveyAnswers.duration],
  areas: [...demoSurveyAnswers.areas],
  reactivity: [...demoSurveyAnswers.reactivity],
  diagnosis: [...demoSurveyAnswers.diagnosis],
});

export function useSkincareDemo(
  service: SkincareService = demoSkincareService,
  authService: AuthService = demoAuthService,
  onboardingService: OnboardingService = demoOnboardingService,
) {
  const [appStage, setAppStage] = useState<AppStage>('auth');
  const sessionGeneration = useRef(0);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [dashboardError, setDashboardError] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>('today');
  const [period, setPeriod] = useState<RoutinePeriod>('morning');
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [scanStage, setScanStage] = useState<ScanStage>('idle');
  const [captureIndex, setCaptureIndex] = useState(0);
  const [firewallResult, setFirewallResult] = useState<FirewallResult | null>(
    null,
  );
  const [routineAdjusted, setRoutineAdjusted] = useState(false);
  const [recoveryActive, setRecoveryActive] = useState(false);
  const [sosOpen, setSosOpen] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [excludeOwned, setExcludeOwned] = useState(true);
  const [packPrepared, setPackPrepared] = useState(false);
  const [surveyIndex, setSurveyIndex] = useState(0);
  const [surveyAnswers, setSurveyAnswers] = useState<SurveyAnswers>(
    createEmptySurveyAnswers,
  );
  const [surveyOtherDiagnosis, setSurveyOtherDiagnosis] = useState('');
  const [initialPhotoStage, setInitialPhotoStage] =
    useState<InitialPhotoStage>('ready');
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);
  const [moduleDetailSource, setModuleDetailSource] =
    useState<ModuleDetailSource>('app');
  const [purchaseDuration, setPurchaseDuration] =
    useState<PurchaseDuration | null>(null);
  const [selectedPurchaseProductIds, setSelectedPurchaseProductIds] = useState<
    string[]
  >([]);
  const [cartSummary, setCartSummary] = useState<CartSummary | null>(null);

  const routine = useMemo(() => {
    if (!dashboard) {
      return [];
    }
    if (period === 'morning') {
      return dashboard.morning;
    }
    return recoveryActive ? dashboard.recovery : dashboard.evening;
  }, [dashboard, period, recoveryActive]);

  const surveySummaryItems = useMemo(
    () =>
      surveyQuestions.flatMap(question =>
        surveyAnswers[question.id].map(answerId => {
          const option = question.options.find(item => item.id === answerId);
          if (option?.requiresText) {
            return {
              key: `${question.id}:${answerId}`,
              label: surveyOtherDiagnosis.trim() || option.label,
            };
          }
          return {
            key: `${question.id}:${answerId}`,
            label: option?.label ?? answerId,
          };
        }),
      ),
    [surveyAnswers, surveyOtherDiagnosis],
  );

  const openLogin = () => {
    setAuthError(null);
    setAppStage('login');
  };

  const openSignup = () => {
    setAuthError(null);
    setAppStage('signup');
  };

  const backToAuth = () => {
    setAuthError(null);
    setAppStage('auth');
  };

  const stageForStatus = (status: OnboardingStatus): AppStage => {
    if (status === 'survey') {
      return 'survey';
    }
    if (status === 'photo') {
      return 'initialPhoto';
    }
    if (status === 'recommendation') {
      return 'kitRecommendation';
    }
    return 'app';
  };

  const login = async (input: LoginInput) => {
    const generation = sessionGeneration.current;
    setAuthLoading(true);
    setAuthError(null);
    try {
      const session = await authService.login(input);
      if (generation !== sessionGeneration.current) {
        return;
      }
      const nextStage = stageForStatus(session.onboardingStatus);
      const needsDashboard =
        nextStage === 'app' || nextStage === 'kitRecommendation';
      const nextDashboard = needsDashboard
        ? await service.getDashboard()
        : null;
      if (generation !== sessionGeneration.current) {
        return;
      }
      setCurrentUser(session.user);
      setSurveyAnswers(
        session.onboardingStatus === 'complete'
          ? createDemoSurveyAnswers()
          : createEmptySurveyAnswers(),
      );
      setDashboard(nextDashboard);
      setDashboardError(false);
      setAppStage(nextStage);
    } catch {
      if (generation === sessionGeneration.current) {
        setAuthError('로그인하지 못했어요. 입력 정보를 확인해 주세요.');
      }
    } finally {
      if (generation === sessionGeneration.current) {
        setAuthLoading(false);
      }
    }
  };

  const signup = async (input: SignupInput) => {
    const generation = sessionGeneration.current;
    setAuthLoading(true);
    setAuthError(null);
    try {
      const session = await authService.signup(input);
      if (generation !== sessionGeneration.current) {
        return;
      }
      setCurrentUser(session.user);
      setSurveyIndex(0);
      setSurveyAnswers(createEmptySurveyAnswers());
      setSurveyOtherDiagnosis('');
      setInitialPhotoStage('ready');
      setAppStage('survey');
    } catch {
      if (generation === sessionGeneration.current) {
        setAuthError('계정을 만들지 못했어요. 잠시 후 다시 시도해 주세요.');
      }
    } finally {
      if (generation === sessionGeneration.current) {
        setAuthLoading(false);
      }
    }
  };

  const isSurveyQuestionValid = (question: SurveyQuestion) => {
    const selected = surveyAnswers[question.id];
    if (selected.length === 0) {
      return false;
    }
    const textOptionSelected = question.options.some(
      option => option.requiresText && selected.includes(option.id),
    );
    return !textOptionSelected || Boolean(surveyOtherDiagnosis.trim());
  };

  const currentSurveyValid = isSurveyQuestionValid(
    surveyQuestions[surveyIndex],
  );

  const toggleSurveyAnswer = (
    question: SurveyQuestion,
    option: SurveyOption,
  ) => {
    setSurveyAnswers(current => {
      const selected = current[question.id];
      if (question.mode === 'single') {
        return { ...current, [question.id]: [option.id] };
      }
      if (selected.includes(option.id)) {
        return {
          ...current,
          [question.id]: selected.filter(id => id !== option.id),
        };
      }
      if (option.exclusive) {
        return { ...current, [question.id]: [option.id] };
      }
      const exclusiveIds = question.options
        .filter(item => item.exclusive)
        .map(item => item.id);
      return {
        ...current,
        [question.id]: [
          ...selected.filter(id => !exclusiveIds.includes(id)),
          option.id,
        ],
      };
    });
    if (question.id === 'diagnosis' && option.id !== 'other') {
      setSurveyOtherDiagnosis('');
    }
  };

  const previousSurveyQuestion = () => {
    if (surveyIndex === 0) {
      logout();
      return;
    }
    setSurveyIndex(current => current - 1);
  };

  const nextSurveyQuestion = () => {
    if (!currentSurveyValid) {
      return;
    }
    setSurveyIndex(current =>
      Math.min(current + 1, surveyQuestions.length - 1),
    );
  };

  const completeSurvey = () => {
    if (!surveyQuestions.every(isSurveyQuestionValid)) {
      return;
    }
    setInitialPhotoStage('ready');
    setAppStage('initialPhoto');
  };

  const captureInitialPhoto = () => setInitialPhotoStage('captured');
  const retakeInitialPhoto = () => setInitialPhotoStage('ready');

  const backFromInitialPhoto = () => {
    if (
      initialPhotoStage === 'uploading' ||
      initialPhotoStage === 'analyzing'
    ) {
      return;
    }
    setSurveyIndex(surveyQuestions.length - 1);
    setAppStage('survey');
  };

  const uploadInitialPhoto = async () => {
    if (initialPhotoStage !== 'captured' && initialPhotoStage !== 'error') {
      return;
    }
    const generation = sessionGeneration.current;
    setInitialPhotoStage('uploading');
    try {
      await onboardingService.uploadFrontPhoto();
      if (generation !== sessionGeneration.current) {
        return;
      }
      setInitialPhotoStage('analyzing');
      const [, nextDashboard] = await Promise.all([
        service.analyzeDemoScan(),
        service.getDashboard(),
      ]);
      if (generation !== sessionGeneration.current) {
        return;
      }
      setDashboard(nextDashboard);
      setDashboardError(false);
      setAppStage('kitRecommendation');
    } catch {
      if (generation === sessionGeneration.current) {
        setInitialPhotoStage('error');
      }
    }
  };

  const selectedModule = useMemo(
    () =>
      dashboard?.modules.find(module => module.id === selectedModuleId) ?? null,
    [dashboard, selectedModuleId],
  );

  const openModuleDetail = (moduleId: string) => {
    if (!dashboard?.modules.some(module => module.id === moduleId)) {
      return;
    }
    setSelectedModuleId(moduleId);
    setModuleDetailSource(
      appStage === 'kitRecommendation' ? 'kitRecommendation' : 'app',
    );
    setAppStage('moduleDetail');
  };

  const closeModuleDetail = () => {
    setAppStage(
      moduleDetailSource === 'kitRecommendation' ? 'kitRecommendation' : 'app',
    );
  };

  const openPurchaseDuration = () => {
    if (!selectedModule) {
      return;
    }
    setPurchaseDuration(null);
    setSelectedPurchaseProductIds(
      selectedModule.products.map(product => product.id),
    );
    setAppStage('purchaseDuration');
  };

  const backFromPurchaseDuration = () => setAppStage('moduleDetail');

  const selectPurchaseDuration = (duration: PurchaseDuration) => {
    setPurchaseDuration(duration);
    setAppStage('purchaseProducts');
  };

  const backFromPurchaseProducts = () => setAppStage('purchaseDuration');

  const togglePurchaseProduct = (productId: string) => {
    setSelectedPurchaseProductIds(current =>
      current.includes(productId)
        ? current.filter(id => id !== productId)
        : [...current, productId],
    );
  };

  const addModuleToCart = () => {
    if (
      !selectedModule ||
      !purchaseDuration ||
      selectedPurchaseProductIds.length === 0
    ) {
      return;
    }
    setCartSummary({
      moduleId: selectedModule.id,
      duration: purchaseDuration,
      productIds: selectedPurchaseProductIds,
    });
    setPackPrepared(true);
    setActiveTab('today');
    setAppStage('app');
  };

  const retryDashboard = async () => {
    setDashboardError(false);
    try {
      setDashboard(await service.getDashboard());
    } catch {
      setDashboardError(true);
    }
  };

  const toggleStep = (id: string) => {
    setCompletedSteps(current =>
      current.includes(id)
        ? current.filter(stepId => stepId !== id)
        : [...current, id],
    );
  };

  const beginScan = () => setScanStage('qcIssue');
  const retryScan = () => {
    setCaptureIndex(0);
    setScanStage('capturing');
  };

  const goBackScan = () => {
    setActionError(null);
    if (scanStage === 'qcIssue') {
      setScanStage('idle');
      return;
    }
    if (scanStage === 'capturing') {
      if (captureIndex > 0) {
        setCaptureIndex(current => current - 1);
      } else {
        setScanStage('qcIssue');
      }
      return;
    }
    if (scanStage === 'result') {
      setCaptureIndex(2);
      setScanStage('capturing');
      return;
    }
    if (scanStage === 'firewall') {
      setScanStage('result');
    }
  };

  const capture = async () => {
    if (captureIndex < 2) {
      setCaptureIndex(current => current + 1);
      return;
    }
    setActionError(null);
    setScanStage('analyzing');
    const generation = sessionGeneration.current;
    try {
      await service.analyzeDemoScan();
      if (generation !== sessionGeneration.current) {
        return;
      }
      setScanStage('result');
    } catch {
      if (generation !== sessionGeneration.current) {
        return;
      }
      setActionError(
        '분석을 이어가지 못했어요. 마지막 사진부터 다시 시도해 주세요.',
      );
      setScanStage('capturing');
    }
  };

  const checkProduct = async () => {
    setActionError(null);
    const generation = sessionGeneration.current;
    try {
      const result = await service.checkProduct();
      if (generation !== sessionGeneration.current) {
        return;
      }
      setFirewallResult(result);
      setScanStage('firewall');
    } catch {
      if (generation !== sessionGeneration.current) {
        return;
      }
      setActionError(
        '제품 확인을 완료하지 못했어요. 잠시 후 다시 눌러 주세요.',
      );
    }
  };

  const applyFirewall = () => {
    if (!firewallResult) {
      return;
    }
    setDashboard(current =>
      current
        ? { ...current, evening: firewallResult.adjustedEvening }
        : current,
    );
    setRoutineAdjusted(true);
    setPeriod('evening');
    setActiveTab('today');
  };

  const activateRecovery = () => {
    setRecoveryActive(true);
    setPeriod('evening');
    setSosOpen(false);
    setActiveTab('today');
  };

  const openProfile = () => {
    if (appStage === 'app' && currentUser) {
      setAppStage('profile');
    }
  };

  const closeProfile = () => setAppStage('app');

  const logout = () => {
    sessionGeneration.current += 1;
    setAppStage('auth');
    setCurrentUser(null);
    setAuthLoading(false);
    setAuthError(null);
    setDashboard(null);
    setActiveTab('today');
    setPeriod('morning');
    setCompletedSteps([]);
    setScanStage('idle');
    setCaptureIndex(0);
    setFirewallResult(null);
    setRoutineAdjusted(false);
    setRecoveryActive(false);
    setSosOpen(false);
    setFeedback(null);
    setExcludeOwned(true);
    setPackPrepared(false);
    setSurveyIndex(0);
    setSurveyAnswers(createEmptySurveyAnswers());
    setSurveyOtherDiagnosis('');
    setInitialPhotoStage('ready');
    setSelectedModuleId(null);
    setModuleDetailSource('app');
    setPurchaseDuration(null);
    setSelectedPurchaseProductIds([]);
    setCartSummary(null);
    setActionError(null);
    setDashboardError(false);
  };

  return {
    appStage,
    currentUser,
    authLoading,
    authError,
    openLogin,
    openSignup,
    backToAuth,
    login,
    signup,
    openProfile,
    closeProfile,
    logout,
    dashboard,
    dashboardError,
    retryDashboard,
    activeTab,
    setActiveTab,
    period,
    setPeriod,
    routine,
    completedSteps,
    toggleStep,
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
    routineAdjusted,
    recoveryActive,
    sosOpen,
    setSosOpen,
    activateRecovery,
    feedback,
    setFeedback,
    excludeOwned,
    setExcludeOwned,
    packPrepared,
    setPackPrepared,
    surveyIndex,
    surveyAnswers,
    surveyOtherDiagnosis,
    setSurveyOtherDiagnosis,
    surveySummaryItems,
    currentSurveyValid,
    toggleSurveyAnswer,
    previousSurveyQuestion,
    nextSurveyQuestion,
    completeSurvey,
    initialPhotoStage,
    captureInitialPhoto,
    retakeInitialPhoto,
    backFromInitialPhoto,
    uploadInitialPhoto,
    selectedModule,
    selectedModuleId,
    moduleDetailSource,
    openModuleDetail,
    closeModuleDetail,
    purchaseDuration,
    selectPurchaseDuration,
    backFromPurchaseDuration,
    selectedPurchaseProductIds,
    togglePurchaseProduct,
    backFromPurchaseProducts,
    addModuleToCart,
    openPurchaseDuration,
    cartSummary,
  };
}

export type SkincareDemoController = ReturnType<typeof useSkincareDemo>;
