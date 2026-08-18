import { demoDashboard, demoFirewallResult } from '../mocks/skincare';
import type { DashboardData, FirewallResult } from '../types/skincare';

export interface SkincareService {
  getDashboard(): Promise<DashboardData>;
  analyzeDemoScan(): Promise<DashboardData['metrics']>;
  checkProduct(): Promise<FirewallResult>;
}

const wait = (milliseconds: number) =>
  new Promise<void>(resolve => setTimeout(resolve, milliseconds));

export const demoSkincareService: SkincareService = {
  async getDashboard() {
    return demoDashboard;
  },
  async analyzeDemoScan() {
    await wait(900);
    return demoDashboard.metrics;
  },
  async checkProduct() {
    await wait(350);
    return demoFirewallResult;
  },
};
