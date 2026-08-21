import { useEffect, useMemo, useRef, useState } from 'react';
import {
  runtimeSkincareService,
  type SkincareService,
} from '../services/skincareService';
import { surveyQuestions } from '../mocks/survey';
import {
  defaultAuthService,
  isAuthCancelledError,
  AuthError,
  type AuthService,
} from '../services/authService';
import {
  toAiSurveyPayload,
  toBackendSurveyPayload,
} from '../services/surveyAdapter';
import {
  runtimeOnboardingService,
  type OnboardingService,
} from '../services/onboardingService';
import { validateProfileSetup } from '../services/profileValidation';
import { runtimeConfig } from '../config/runtime';
import type { RecommendationResult } from '../types/recommendation';
import type { ScanStage, TabKey } from '../types/skincare';
import type {
  SurveyAnswers,
  SurveyOption,
  SurveyQuestion,
} from '../types/survey';
import type { InitialPhotoStage } from '../types/onboarding';
import type {
  PhotoAnalysisFile,
  PhotoAnalysisResponse,
} from '../types/photoAnalysis';
import type { UserProfile } from '../types/profile';
import type {
  ProfileField,
  ProfileFieldErrors,
  ProfileSetupInput,
} from '../types/profile';
import {
  runtimePendingAnalysisStore,
  type PendingAnalysisStore,
} from '../storage/pendingAnalysisStore';
import { photoPickerService } from '../services/photoPickerService';
import type { PhotoPickerService, PhotoPickerSource } from '../types/photoPicker';

export type AppStage =
  | 'auth'
  | 'login'
  | 'signup'
  | 'profileSetup'
  | 'survey'
  | 'initialPhoto'
  | 'recommendation'
  | 'checkout'
  | 'paymentComplete'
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

const createEmptyProfileSetupInput = (): ProfileSetupInput => ({
  nickname: '',
  postalCode: '',
  addressLine1: '',
  addressLine2: '',
});

export function useSkincareDemo(
  service: SkincareService = runtimeSkincareService,
  authService: AuthService = defaultAuthService,
  onboardingService: OnboardingService = runtimeOnboardingService,
  pendingAnalysisStore: PendingAnalysisStore = runtimePendingAnalysisStore,
  picker: PhotoPickerService = photoPickerService,
) {
  const [appStage, setAppStage] = useState<AppStage>('auth');
  const sessionGeneration = useRef(0);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [authBootstrapLoading, setAuthBootstrapLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [profileSetupInput, setProfileSetupInput] = useState<ProfileSetupInput>(
    createEmptyProfileSetupInput,
  );
  const [profileSetupErrors, setProfileSetupErrors] =
    useState<ProfileFieldErrors>({});
  const [profileSetupError, setProfileSetupError] = useState<string | null>(null);
  const [profileSetupLoading, setProfileSetupLoading] = useState(false);
  const [recommendation, setRecommendation] =
    useState<RecommendationResult | null>(null);
  const [recommendationLoading, setRecommendationLoading] = useState(false);
  const [recommendationError, setRecommendationError] = useState<string | null>(
    null,
  );
  const [selectedPurchaseDurationDays, setSelectedPurchaseDurationDays] =
    useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>('today');
  const [completedProducts, setCompletedProducts] = useState<string[]>([]);
  const [scanStage, setScanStage] = useState<ScanStage>('idle');
  const [captureIndex, setCaptureIndex] = useState(0);
  const [actionError, setActionError] = useState<string | null>(null);
  const [sosOpen, setSosOpen] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [surveyIndex, setSurveyIndex] = useState(0);
  const [surveyAnswers, setSurveyAnswers] = useState<SurveyAnswers>(
    createEmptySurveyAnswers,
  );
  const [surveyOtherDiagnosis, setSurveyOtherDiagnosis] = useState('');
  const [surveySaving, setSurveySaving] = useState(false);
  const [surveyError, setSurveyError] = useState<string | null>(null);
  const [initialPhotoStage, setInitialPhotoStage] =
    useState<InitialPhotoStage>('ready');
  const [initialPhotoFile, setInitialPhotoFile] =
    useState<PhotoAnalysisFile | null>(null);
  const [initialPhotoError, setInitialPhotoError] = useState<string | null>(null);
  const [photoAnalysisStatus, setPhotoAnalysisStatus] =
    useState<PhotoAnalysisResponse['status'] | null>(null);
  const [activeAnalysisId, setActiveAnalysisId] = useState<string | null>(null);
  const [photoPickerLoading, setPhotoPickerLoading] = useState(false);
  const photoAnalysisAbort = useRef<AbortController | null>(null);

  const surveySummaryItems = useMemo(
    () =>
      surveyQuestions.flatMap(question =>
        surveyAnswers[question.id].map(answerId => {
          const option = question.options.find(item => item.id === answerId);
          return {
            key: `${question.id}:${answerId}`,
            label:
              option?.requiresText && surveyOtherDiagnosis.trim()
                ? surveyOtherDiagnosis.trim()
                : option?.label ?? answerId,
          };
        }),
      ),
    [surveyAnswers, surveyOtherDiagnosis],
  );
  const surveyPayload = useMemo(
    () => toAiSurveyPayload(surveyAnswers, surveyOtherDiagnosis),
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

  const stageForStatus = (status: string): AppStage => {
    if (status === 'profileSetup' || status === 'PROFILE_REQUIRED') {
      return 'profileSetup';
    }
    if (status === 'survey' || status === 'SURVEY' || status === 'SURVEY_REQUIRED') {
      return 'survey';
    }
    if (status === 'photo' || status === 'PHOTO' || status === 'PHOTO_REQUIRED') {
      return 'initialPhoto';
    }
    if (
      status === 'recommendation' ||
      status === 'RECOMMENDATION' ||
      status === 'RECOMMENDATION_PENDING'
    ) {
      return 'recommendation';
    }
    return 'app';
  };

  const applySession = async (
    session: Awaited<ReturnType<AuthService['restoreSession']>>,
    generation: number,
  ) => {
    if (!session || generation !== sessionGeneration.current) return;
    setCurrentUser(session.user);
    setAuthError(null);
    setProfileSetupInput(createEmptyProfileSetupInput());
    setProfileSetupErrors({});
    setProfileSetupError(null);
    setSurveyIndex(0);
    setSurveyAnswers(createEmptySurveyAnswers());
    setSurveyOtherDiagnosis('');
    setSurveySaving(false);
    setSurveyError(null);
    setInitialPhotoStage('ready');
    setInitialPhotoFile(null);
    setInitialPhotoError(null);
    setPhotoAnalysisStatus(null);
    setActiveAnalysisId(null);
    setRecommendation(null);
    setSelectedPurchaseDurationDays(null);
    setRecommendationError(null);
    const nextStage = stageForStatus(session.onboardingStatus);
    pendingAnalysisStore.setScope?.(session.user.email);
    const pendingAnalysisId = await pendingAnalysisStore.read().catch(() => null);
    if (pendingAnalysisId && nextStage === 'initialPhoto') {
      setActiveAnalysisId(pendingAnalysisId);
      setInitialPhotoStage('error');
      setInitialPhotoError(
        '이전에 시작한 사진 분석이 남아 있어요. 분석을 이어서 확인해 주세요.',
      );
    } else if (pendingAnalysisId && nextStage !== 'initialPhoto') {
      await pendingAnalysisStore.clear().catch(() => undefined);
    }
    if (nextStage === 'app' || nextStage === 'recommendation') {
      await loadRecommendation(generation);
    }
    if (generation === sessionGeneration.current) {
      setAppStage(nextStage);
      if (nextStage === 'initialPhoto' && pendingAnalysisId && service.resumePhotoAnalysis) {
        resumeInitialPhotoAnalysis(pendingAnalysisId).catch(() => undefined);
      }
    }
  };

  useEffect(() => {
    let active = true;
    const generation = sessionGeneration.current;
    authService
      .restoreSession()
      .then(session => {
        if (!active || generation !== sessionGeneration.current) return;
        return applySession(session, generation);
      })
      .catch(() => {
        if (active && generation === sessionGeneration.current) {
          setAuthError('세션을 복원하지 못했어요. Google로 다시 시작해 주세요.');
        }
      })
      .finally(() => {
        if (active && generation === sessionGeneration.current) {
          setAuthBootstrapLoading(false);
        }
      });
    return () => {
      active = false;
    };
    // authService identifies the session boundary; including the inline helper
    // would start a second bootstrap request on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authService]);

  async function loadRecommendation(generation: number, recommendationId?: string | null) {
    setRecommendationLoading(true);
    setRecommendationError(null);
    try {
      const result = recommendationId && service.getRecommendationById
        ? await service.getRecommendationById(recommendationId)
        : await service.getRecommendation();
      if (generation !== sessionGeneration.current) return null;
      setRecommendation(result);
      return result;
    } catch {
      if (generation === sessionGeneration.current) {
        setRecommendationError('추천 결과를 불러오지 못했어요. 다시 시도해 주세요.');
      }
      return null;
    } finally {
      if (generation === sessionGeneration.current) {
        setRecommendationLoading(false);
      }
    }
  }

  const signInWithGoogle = async (termsAccepted?: boolean) => {
    const generation = sessionGeneration.current;
    setAuthLoading(true);
    setAuthError(null);
    try {
      const session = await authService.signInWithGoogle(termsAccepted);
      if (generation !== sessionGeneration.current) return;
      await applySession(session, generation);
    } catch (error) {
      if (isAuthCancelledError(error)) return;
      if (generation === sessionGeneration.current) {
        setAuthError(
          error instanceof Error
            ? error.message
            : 'Google 로그인을 완료하지 못했어요. 잠시 후 다시 시도해 주세요.',
        );
      }
    } finally {
      if (generation === sessionGeneration.current) setAuthLoading(false);
    }
  };

  const signInWithMockGoogle = async (termsAccepted?: boolean) => {
    const generation = sessionGeneration.current;
    setAuthLoading(true);
    setAuthError(null);
    try {
      const session = await authService.signInWithMockGoogle(termsAccepted);
      if (generation !== sessionGeneration.current) return;
      await applySession(session, generation);
    } catch (error) {
      if (generation === sessionGeneration.current) {
        setAuthError(
          error instanceof Error
            ? error.message
            : '테스트 계정을 시작하지 못했어요. 설정을 확인해 주세요.',
        );
      }
    } finally {
      if (generation === sessionGeneration.current) setAuthLoading(false);
    }
  };

  const updateProfileSetupField = (
    field: ProfileField,
    value: string,
  ) => {
    setProfileSetupInput(current => ({ ...current, [field]: value }));
    setProfileSetupErrors(current => ({ ...current, [field]: undefined }));
    setProfileSetupError(null);
  };

  const submitProfileSetup = async () => {
    if (profileSetupLoading) return false;
    const input = {
      nickname: profileSetupInput.nickname.trim(),
      postalCode: profileSetupInput.postalCode.trim(),
      addressLine1: profileSetupInput.addressLine1.trim(),
      addressLine2: profileSetupInput.addressLine2.trim(),
    };
    const clientErrors = validateProfileSetup(input);
    if (Object.keys(clientErrors).length > 0) {
      setProfileSetupErrors(clientErrors);
      setProfileSetupError('입력한 정보를 확인해 주세요.');
      return false;
    }

    const generation = sessionGeneration.current;
    setProfileSetupLoading(true);
    setProfileSetupErrors({});
    setProfileSetupError(null);
    try {
      const result = await authService.updateProfile(input);
      if (generation !== sessionGeneration.current) return false;
      setCurrentUser(result.user);
      setSurveyIndex(0);
      setSurveyAnswers(createEmptySurveyAnswers());
      setSurveyOtherDiagnosis('');
      setSurveySaving(false);
      setSurveyError(null);
      setInitialPhotoStage('ready');
      setInitialPhotoFile(null);
      setInitialPhotoError(null);
      setPhotoAnalysisStatus(null);
      setActiveAnalysisId(null);
      setAppStage(stageForStatus(result.onboardingStatus));
      return true;
    } catch (error) {
      if (generation !== sessionGeneration.current) return false;
      const fieldErrors = error instanceof AuthError ? error.fieldErrors : undefined;
      setProfileSetupErrors(fieldErrors ?? {});
      setProfileSetupError(
        error instanceof Error
          ? error.message
          : '프로필을 저장하지 못했어요. 입력을 확인해 주세요.',
      );
      return false;
    } finally {
      if (generation === sessionGeneration.current) setProfileSetupLoading(false);
    }
  };

  const isSurveyQuestionValid = (question: SurveyQuestion) => {
    const selected = surveyAnswers[question.id];
    if (selected.length === 0) return false;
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
      if (option.exclusive) return { ...current, [question.id]: [option.id] };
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
    if (!currentSurveyValid) return;
    setSurveyIndex(current => Math.min(current + 1, surveyQuestions.length - 1));
  };

  const completeSurvey = async () => {
    if (!surveyQuestions.every(isSurveyQuestionValid)) return;
    if (surveySaving) return;
    const generation = sessionGeneration.current;
    setSurveySaving(true);
    setSurveyError(null);
    try {
      if (onboardingService.saveSurvey) {
        await onboardingService.saveSurvey(
          toBackendSurveyPayload(surveyAnswers, surveyOtherDiagnosis),
        );
      }
      if (generation !== sessionGeneration.current) return;
      setInitialPhotoStage('ready');
      setAppStage('initialPhoto');
    } catch (error) {
      if (generation === sessionGeneration.current) {
        setSurveyError(
          error instanceof Error
            ? error.message
            : '피부 프로필을 저장하지 못했어요. 다시 시도해 주세요.',
        );
      }
    } finally {
      if (generation === sessionGeneration.current) setSurveySaving(false);
    }
  };

  const captureInitialPhoto = (photo?: PhotoAnalysisFile) => {
    photoAnalysisAbort.current?.abort();
    photoAnalysisAbort.current = null;
    setInitialPhotoFile(photo ?? null);
    setInitialPhotoError(null);
    setPhotoAnalysisStatus(null);
    setInitialPhotoStage('captured');
  };

  const selectInitialPhoto = async (source: PhotoPickerSource) => {
    if (photoPickerLoading) return;
    setPhotoPickerLoading(true);
    setInitialPhotoError(null);
    try {
      const photo = source === 'camera' ? await picker.capture() : await picker.pick();
      captureInitialPhoto(photo);
    } catch (error) {
      const code = error && typeof error === 'object' && 'code' in error
        ? String((error as { code?: unknown }).code)
        : '';
      if (code !== 'PHOTO_PICKER_CANCELLED') {
        setInitialPhotoStage('error');
        setInitialPhotoError(
          error instanceof Error
            ? error.message
            : '사진을 준비하지 못했어요. 카메라 또는 사진 보관함에서 다시 시도해 주세요.',
        );
      }
    } finally {
      setPhotoPickerLoading(false);
    }
  };

  const retakeInitialPhoto = () => {
    photoAnalysisAbort.current?.abort();
    photoAnalysisAbort.current = null;
    setInitialPhotoFile(null);
    pendingAnalysisStore.clear().catch(() => undefined);
    setActiveAnalysisId(null);
    setInitialPhotoError(null);
    setPhotoAnalysisStatus(null);
    setInitialPhotoStage('ready');
  };

  const backFromInitialPhoto = () => {
    if (
      initialPhotoStage === 'uploading' ||
      initialPhotoStage === 'waitingForPhotoAnalysis' ||
      initialPhotoStage === 'analyzing' ||
      initialPhotoStage === 'recommending'
    ) {
      return;
    }
    setSurveyIndex(surveyQuestions.length - 1);
    setAppStage('survey');
  };

  const uploadInitialPhoto = async () => {
    if (initialPhotoStage !== 'captured' && initialPhotoStage !== 'error') return;
    if (initialPhotoStage === 'error' && activeAnalysisId && service.resumePhotoAnalysis) {
      await resumeInitialPhotoAnalysis();
      return;
    }
    const generation = sessionGeneration.current;
    const abortController = new AbortController();
    photoAnalysisAbort.current?.abort();
    photoAnalysisAbort.current = abortController;
    setInitialPhotoStage('uploading');
    setInitialPhotoError(null);
    setRecommendationError(null);
    try {
      if (service.startPhotoAnalysis) {
        const completion = await service.startPhotoAnalysis(
          initialPhotoFile ?? { uri: '', type: 'image/jpeg' },
          {
            onAnalysisCreated: analysis => {
              if (generation === sessionGeneration.current) {
                setActiveAnalysisId(analysis.id);
                pendingAnalysisStore.write(analysis.id).catch(() => undefined);
              }
            },
            onStatus: analysis => {
              if (generation !== sessionGeneration.current) return;
              setPhotoAnalysisStatus(analysis.status);
              if (analysis.status === 'WAITING_FOR_PHOTO_ANALYSIS') {
                setInitialPhotoStage('waitingForPhotoAnalysis');
              } else if (analysis.status === 'ANALYZING') {
                setInitialPhotoStage('analyzing');
              } else if (analysis.status === 'RECOMMENDING') {
                setInitialPhotoStage('recommending');
              }
            },
            signal: abortController.signal,
          },
        );
        if (generation !== sessionGeneration.current) return;
        const result = await loadRecommendation(generation, completion.recommendationId);
        if (generation !== sessionGeneration.current) return;
        if (!result) {
          setInitialPhotoStage('error');
          setInitialPhotoError('추천 결과를 불러오지 못했어요. 다시 시도해 주세요.');
          return;
        }
        setInitialPhotoStage('recommending');
        await pendingAnalysisStore.clear().catch(() => undefined);
        setActiveAnalysisId(null);
        setAppStage('recommendation');
        return;
      }

      // Explicit demo/test boundary. It does not claim an upload or AI call.
      if (!onboardingService.uploadFrontPhoto) {
        throw new Error('사진 업로드 서비스를 사용할 수 없어요. 다시 시도해 주세요.');
      }
      await onboardingService.uploadFrontPhoto();
      if (generation !== sessionGeneration.current) return;
      setInitialPhotoStage('analyzing');
      await service.analyzePhoto();
      if (generation !== sessionGeneration.current) return;
      const result = await loadRecommendation(generation);
      if (generation !== sessionGeneration.current) return;
      if (!result) {
        setInitialPhotoStage('error');
        setInitialPhotoError('추천 결과를 불러오지 못했어요. 다시 시도해 주세요.');
        return;
      }
      await pendingAnalysisStore.clear().catch(() => undefined);
      setActiveAnalysisId(null);
      setAppStage('recommendation');
    } catch (error) {
      if (generation === sessionGeneration.current) {
        if (
          error &&
          typeof error === 'object' &&
          (error as { code?: unknown }).code === 'ANALYSIS_FAILED'
        ) {
          pendingAnalysisStore.clear().catch(() => undefined);
          setActiveAnalysisId(null);
        }
        setInitialPhotoStage('error');
        setInitialPhotoError(
          error instanceof Error
            ? error.message
            : '사진을 처리하지 못했어요. 다시 시도해 주세요.',
        );
      }
    } finally {
      if (photoAnalysisAbort.current === abortController) {
        photoAnalysisAbort.current = null;
      }
    }
  };

  const retryRecommendation = () => {
    const generation = sessionGeneration.current;
    loadRecommendation(generation);
  };

  const resumeInitialPhotoAnalysis = async (analysisIdOverride?: string) => {
    const analysisId = analysisIdOverride ?? activeAnalysisId;
    if (!analysisId || !service.resumePhotoAnalysis) return false;
    const generation = sessionGeneration.current;
    const abortController = new AbortController();
    photoAnalysisAbort.current?.abort();
    photoAnalysisAbort.current = abortController;
    setInitialPhotoError(null);
    setInitialPhotoStage('analyzing');
    try {
      const completion = await service.resumePhotoAnalysis(analysisId, {
        onStatus: analysis => {
          if (generation !== sessionGeneration.current) return;
          setPhotoAnalysisStatus(analysis.status);
          if (analysis.status === 'WAITING_FOR_PHOTO_ANALYSIS') {
            setInitialPhotoStage('waitingForPhotoAnalysis');
          } else if (analysis.status === 'ANALYZING') {
            setInitialPhotoStage('analyzing');
          } else if (analysis.status === 'RECOMMENDING') {
            setInitialPhotoStage('recommending');
          }
        },
        signal: abortController.signal,
      });
      if (generation !== sessionGeneration.current) return false;
      const result = await loadRecommendation(generation, completion.recommendationId);
      if (!result) {
        setInitialPhotoStage('error');
        setInitialPhotoError('추천 결과를 불러오지 못했어요. 다시 시도해 주세요.');
        return false;
      }
      setInitialPhotoStage('recommending');
      await pendingAnalysisStore.clear().catch(() => undefined);
      setActiveAnalysisId(null);
      setAppStage('recommendation');
      return true;
    } catch (error) {
      if (generation !== sessionGeneration.current) return false;
      if (
        error &&
        typeof error === 'object' &&
        (error as { code?: unknown }).code === 'ANALYSIS_FAILED'
      ) {
        pendingAnalysisStore.clear().catch(() => undefined);
        setActiveAnalysisId(null);
      }
      setInitialPhotoStage('error');
      setInitialPhotoError(
        error instanceof Error
          ? error.message
          : '분석을 이어가지 못했어요. 다시 시도해 주세요.',
      );
      return false;
    } finally {
      if (photoAnalysisAbort.current === abortController) {
        photoAnalysisAbort.current = null;
      }
    }
  };

  const cancelInitialPhotoAnalysis = () => {
    if (!photoAnalysisAbort.current) return;
    sessionGeneration.current += 1;
    photoAnalysisAbort.current.abort();
    photoAnalysisAbort.current = null;
    setInitialPhotoStage('error');
    setInitialPhotoError('사진 분석을 취소했어요. 원하면 다시 시도할 수 있어요.');
  };

  const confirmRecommendation = () => {
    if (recommendation) setAppStage('app');
  };

  const beginDemoCheckout = () => {
    const firstAvailable = recommendation?.purchaseOptions.find(
      option => option.totalPrice !== null,
    );
    if (recommendation?.products.length && firstAvailable) {
      setSelectedPurchaseDurationDays(firstAvailable.durationDays);
      setAppStage('checkout');
    }
  };

  const selectPurchaseDurationDays = (durationDays: number) => {
    const available = recommendation?.purchaseOptions.some(
      option => option.durationDays === durationDays && option.totalPrice !== null,
    );
    if (available) setSelectedPurchaseDurationDays(durationDays);
  };

  const cancelDemoCheckout = () => {
    if (recommendation) setAppStage('recommendation');
  };

  const completeDemoPayment = () => {
    const selected = recommendation?.purchaseOptions.find(
      option => option.durationDays === selectedPurchaseDurationDays,
    );
    if (recommendation?.products.length && selected && selected.totalPrice !== null) {
      setAppStage('paymentComplete');
    }
  };

  const finishDemoPayment = () => {
    if (recommendation) setAppStage('app');
  };

  const toggleProduct = (goodsNo: string) => {
    setCompletedProducts(current =>
      current.includes(goodsNo)
        ? current.filter(item => item !== goodsNo)
        : [...current, goodsNo],
    );
  };

  const beginScan = () => setScanStage('qcIssue');
  const retryScan = () => {
    setCaptureIndex(0);
    setActionError(null);
    setScanStage('capturing');
  };

  const goBackScan = () => {
    setActionError(null);
    if (scanStage === 'qcIssue') return setScanStage('idle');
    if (scanStage === 'capturing') {
      if (captureIndex > 0) return setCaptureIndex(current => current - 1);
      return setScanStage('qcIssue');
    }
    if (scanStage === 'result' || scanStage === 'error') {
      setCaptureIndex(0);
      setScanStage('capturing');
    }
  };

  const capture = async () => {
    setActionError(null);
    setScanStage('analyzing');
    const generation = sessionGeneration.current;
    try {
      await service.analyzePhoto();
      if (generation !== sessionGeneration.current) return;
      setScanStage('result');
    } catch {
      if (generation !== sessionGeneration.current) return;
      setActionError('사진 분석을 이어가지 못했어요. 다시 시도해 주세요.');
      setScanStage('error');
    }
  };

  const submitSafetyReport = () => {
    setFeedback('문의 준비됨');
    setSosOpen(false);
  };

  const openProfile = () => {
    if (appStage === 'app' && currentUser) setAppStage('profile');
  };

  const closeProfile = () => setAppStage('app');

  const logout = async () => {
    sessionGeneration.current += 1;
    photoAnalysisAbort.current?.abort();
    photoAnalysisAbort.current = null;
    const generation = sessionGeneration.current;
    setAuthLoading(true);
    try {
      await authService.logout();
    } finally {
      if (generation !== sessionGeneration.current) return;
      setAuthBootstrapLoading(false);
      setAuthLoading(false);
      setAppStage('auth');
      setCurrentUser(null);
      setAuthError(null);
      setProfileSetupInput(createEmptyProfileSetupInput());
      setProfileSetupErrors({});
      setProfileSetupError(null);
      setProfileSetupLoading(false);
      setRecommendation(null);
      setSelectedPurchaseDurationDays(null);
      setRecommendationLoading(false);
      setRecommendationError(null);
      setActiveTab('today');
      setCompletedProducts([]);
      setScanStage('idle');
      setCaptureIndex(0);
      setActionError(null);
      setSosOpen(false);
      setFeedback(null);
      setSurveyIndex(0);
      setSurveyAnswers(createEmptySurveyAnswers());
      setSurveyOtherDiagnosis('');
      setSurveySaving(false);
      setSurveyError(null);
      setInitialPhotoStage('ready');
      setInitialPhotoFile(null);
      setInitialPhotoError(null);
      setPhotoAnalysisStatus(null);
      setActiveAnalysisId(null);
      setPhotoPickerLoading(false);
      await pendingAnalysisStore.clear().catch(() => undefined);
      pendingAnalysisStore.setScope?.(null);
    }
  };

  return {
    appStage,
    currentUser,
    authBootstrapLoading,
    authLoading,
    authError,
    openLogin,
    openSignup,
    backToAuth,
    signInWithGoogle,
    signInWithMockGoogle,
    mockGoogleAuthEnabled: __DEV__ && runtimeConfig.enableMockGoogleAuth,
    openProfile,
    closeProfile,
    profileSetupInput,
    profileSetupErrors,
    profileSetupError,
    profileSetupLoading,
    updateProfileSetupField,
    submitProfileSetup,
    logout,
    recommendation,
    recommendationLoading,
    recommendationError,
    retryRecommendation,
    confirmRecommendation,
    beginDemoCheckout,
    cancelDemoCheckout,
    completeDemoPayment,
    finishDemoPayment,
    selectedPurchaseDurationDays,
    selectPurchaseDurationDays,
    activeTab,
    setActiveTab,
    completedProducts,
    toggleProduct,
    scanStage,
    captureIndex,
    beginScan,
    retryScan,
    goBackScan,
    capture,
    actionError,
    sosOpen,
    setSosOpen,
    submitSafetyReport,
    feedback,
    setFeedback,
    surveyIndex,
    surveyAnswers,
    surveyOtherDiagnosis,
    setSurveyOtherDiagnosis,
    surveySummaryItems,
    surveyPayload,
    surveySaving,
    surveyError,
    currentSurveyValid,
    toggleSurveyAnswer,
    previousSurveyQuestion,
    nextSurveyQuestion,
    completeSurvey,
    initialPhotoStage,
    initialPhotoFile,
    photoPickerLoading,
    initialPhotoError,
    photoAnalysisStatus,
    activeAnalysisId,
    resumeInitialPhotoAnalysis,
    cancelInitialPhotoAnalysis,
    captureInitialPhoto,
    selectInitialPhoto,
    retakeInitialPhoto,
    backFromInitialPhoto,
    uploadInitialPhoto,
  };
}

export type SkincareDemoController = ReturnType<typeof useSkincareDemo>;
