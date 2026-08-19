export interface RuntimeConfig {
  apiBaseUrl: string;
  googleWebClientId: string;
  googleIosClientId: string;
  googleIosReversedClientId: string;
  enableMockGoogleAuth: boolean;
  devAuthHeaderValue: string;
}

type RuntimeConfigOverrides = Partial<RuntimeConfig>;

declare const process: {
  env: Record<string, string | undefined>;
};

declare global {
  // The native host can inject environment-specific values before the bundle
  // loads. No OAuth client ID or backend URL is committed to the repository.
  var __CENTRALTON_CONFIG__: RuntimeConfigOverrides | undefined;
}

const injectedConfig = globalThis.__CENTRALTON_CONFIG__ ?? {};

const environmentConfig: RuntimeConfigOverrides = {
  apiBaseUrl: process.env.CENTRALTON_API_BASE_URL,
  googleWebClientId: process.env.CENTRALTON_GOOGLE_WEB_CLIENT_ID,
  googleIosClientId: process.env.CENTRALTON_GOOGLE_IOS_CLIENT_ID,
  googleIosReversedClientId:
    process.env.CENTRALTON_GOOGLE_IOS_REVERSED_CLIENT_ID,
  enableMockGoogleAuth:
    process.env.CENTRALTON_ENABLE_MOCK_GOOGLE_AUTH === 'true',
  devAuthHeaderValue: process.env.CENTRALTON_DEV_AUTH_HEADER_VALUE,
};

export const runtimeConfig: RuntimeConfig = {
  apiBaseUrl: injectedConfig.apiBaseUrl ?? environmentConfig.apiBaseUrl ?? '',
  googleWebClientId:
    injectedConfig.googleWebClientId ?? environmentConfig.googleWebClientId ?? '',
  googleIosClientId:
    injectedConfig.googleIosClientId ?? environmentConfig.googleIosClientId ?? '',
  googleIosReversedClientId:
    injectedConfig.googleIosReversedClientId ??
    environmentConfig.googleIosReversedClientId ??
    '',
  enableMockGoogleAuth:
    injectedConfig.enableMockGoogleAuth ??
    environmentConfig.enableMockGoogleAuth ??
    false,
  devAuthHeaderValue:
    injectedConfig.devAuthHeaderValue ??
    environmentConfig.devAuthHeaderValue ??
    '',
};

export function getRuntimeConfig(
  overrides: RuntimeConfigOverrides = {},
): RuntimeConfig {
  return { ...runtimeConfig, ...overrides };
}
