export interface OnboardingService {
  uploadFrontPhoto(): Promise<{ uploadId: string }>;
}

const wait = (milliseconds: number) =>
  new Promise<void>(resolve => setTimeout(resolve, milliseconds));

export const demoOnboardingService: OnboardingService = {
  async uploadFrontPhoto() {
    await wait(450);
    return { uploadId: 'demo-front-photo' };
  },
};
