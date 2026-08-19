export interface RuntimeConfig {
  apiBaseUrl: string;
  googleWebClientId: string;
  googleIosClientId: string;
  googleIosReversedClientId: string;
  enableMockGoogleAuth: boolean;
  devAuthHeaderValue: string;
}

type RuntimeConfigOverrides = Partial<RuntimeConfig>;

declare global {
  // The native host can inject environment-specific values before the bundle
  // loads. No OAuth client ID or backend URL is committed to the repository.
  var __CENTRALTON_CONFIG__: RuntimeConfigOverrides | undefined;
}

const injectedConfig = globalThis.__CENTRALTON_CONFIG__ ?? {};

export const runtimeConfig: RuntimeConfig = {
  apiBaseUrl: injectedConfig.apiBaseUrl ?? '',
  googleWebClientId: injectedConfig.googleWebClientId ?? '',
  googleIosClientId: injectedConfig.googleIosClientId ?? '',
  googleIosReversedClientId: injectedConfig.googleIosReversedClientId ?? '',
  enableMockGoogleAuth: injectedConfig.enableMockGoogleAuth ?? false,
  devAuthHeaderValue: injectedConfig.devAuthHeaderValue ?? '',
};

export function getRuntimeConfig(
  overrides: RuntimeConfigOverrides = {},
): RuntimeConfig {
  return { ...runtimeConfig, ...overrides };
}
