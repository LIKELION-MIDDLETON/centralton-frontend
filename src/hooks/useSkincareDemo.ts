import { useEffect, useMemo, useState } from 'react';
import {
  demoSkincareService,
  type SkincareService,
} from '../services/skincareService';
import { demoSurveyAnswers, surveyQuestions } from '../mocks/survey';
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

export type AppStage = 'welcome' | 'consent' | 'survey' | 'app';

export function useSkincareDemo(
  service: SkincareService = demoSkincareService,
) {
  const [appStage, setAppStage] = useState<AppStage>('welcome');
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
  const [surveyAnswers, setSurveyAnswers] = useState<SurveyAnswers>(() => ({
    skinType: [...demoSurveyAnswers.skinType],
    concerns: [...demoSurveyAnswers.concerns],
    duration: [...demoSurveyAnswers.duration],
    areas: [...demoSurveyAnswers.areas],
    reactivity: [...demoSurveyAnswers.reactivity],
    diagnosis: [...demoSurveyAnswers.diagnosis],
  }));
  const [surveyOtherDiagnosis, setSurveyOtherDiagnosis] = useState('');

  useEffect(() => {
    let active = true;
    service
      .getDashboard()
      .then(data => {
        if (active) {
          setDashboard(data);
          setDashboardError(false);
        }
      })
      .catch(() => {
        if (active) {
          setDashboardError(true);
        }
      });
    return () => {
      active = false;
    };
  }, [service]);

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
      setAppStage('consent');
      return;
    }
    setSurveyIndex(current => current - 1);
  };

  const nextSurveyQuestion = () => {
    setSurveyIndex(current =>
      Math.min(current + 1, surveyQuestions.length - 1),
    );
  };

  const skipSurveyQuestion = () => {
    const question = surveyQuestions[surveyIndex];
    setSurveyAnswers(current => ({ ...current, [question.id]: [] }));
    if (question.id === 'diagnosis') {
      setSurveyOtherDiagnosis('');
    }
    if (surveyIndex === surveyQuestions.length - 1) {
      setAppStage('app');
      return;
    }
    nextSurveyQuestion();
  };

  const completeSurvey = () => setAppStage('app');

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
    try {
      await service.analyzeDemoScan();
      setScanStage('result');
    } catch {
      setActionError(
        '분석을 이어가지 못했어요. 마지막 사진부터 다시 시도해 주세요.',
      );
      setScanStage('capturing');
    }
  };

  const checkProduct = async () => {
    setActionError(null);
    try {
      const result = await service.checkProduct();
      setFirewallResult(result);
      setScanStage('firewall');
    } catch {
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

  return {
    appStage,
    setAppStage,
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
    toggleSurveyAnswer,
    previousSurveyQuestion,
    nextSurveyQuestion,
    skipSurveyQuestion,
    completeSurvey,
  };
}

export type SkincareDemoController = ReturnType<typeof useSkincareDemo>;
