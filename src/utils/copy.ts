export const formatChange = (change: number) =>
  change > 0 ? `+${change}` : `${change}`;

export const captureLabels = ['정면', '왼쪽 45°', '오른쪽 45°'] as const;
