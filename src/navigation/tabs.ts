import type { TabKey } from '../types/skincare';

export const tabs: ReadonlyArray<{ key: TabKey; label: string }> = [
  { key: 'today', label: '오늘' },
  { key: 'scan', label: '스캔' },
  { key: 'pack', label: '주간 팩' },
  { key: 'skin', label: '내 피부' },
];
