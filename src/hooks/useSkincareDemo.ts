import { useEffect, useMemo, useState } from 'react';
import {
  demoSkincareService,
  type SkincareService,
} from '../services/skincareService';
import type {
  DashboardData,
  FirewallResult,
  RoutinePeriod,
  ScanStage,
  TabKey,
} from '../types/skincare';

export type AppStage = 'welcome' | 'consent' | 'app';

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
  };
}

export type SkincareDemoController = ReturnType<typeof useSkincareDemo>;
