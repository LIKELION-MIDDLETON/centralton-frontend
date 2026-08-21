export interface PendingAnalysisStore {
  read(): Promise<string | null>;
  write(analysisId: string): Promise<void>;
  clear(): Promise<void>;
  /** Switch the isolated keychain namespace before reading or writing. */
  setScope?(scope: string | null): void;
}

const SERVICE_PREFIX = 'com.centralton.analysis.pending-id';

const scopeHash = (scope: string) => {
  let hash = 0;
  for (let index = 0; index < scope.length; index += 1) {
    hash = (hash * 31 + scope.charCodeAt(index)) % 4294967291;
  }
  return hash.toString(16);
};

type KeychainModule = {
  getGenericPassword(options?: Record<string, unknown>): Promise<
    false | { username: string; password: string }
  >;
  setGenericPassword(
    username: string,
    password: string,
    options?: Record<string, unknown>,
  ): Promise<unknown>;
  resetGenericPassword(options?: Record<string, unknown>): Promise<boolean>;
};

declare const require: ((moduleName: string) => unknown) | undefined;

const keychain = (): KeychainModule => {
  if (typeof require !== 'function') {
    throw new Error('Secure analysis storage is unavailable.');
  }
  return require('react-native-keychain') as KeychainModule;
};

export class KeychainPendingAnalysisStore implements PendingAnalysisStore {
  private scope = 'anonymous';

  setScope(scope: string | null): void {
    this.scope = scope?.trim().toLowerCase() || 'anonymous';
  }

  private serviceName(): string {
    return `${SERVICE_PREFIX}.${scopeHash(this.scope)}`;
  }

  async read(): Promise<string | null> {
    const credentials = await keychain().getGenericPassword({ service: this.serviceName() });
    return credentials && credentials.password.trim() ? credentials.password.trim() : null;
  }

  async write(analysisId: string): Promise<void> {
    if (!analysisId.trim()) return;
    await keychain().setGenericPassword('centralton-analysis', analysisId.trim(), {
      service: this.serviceName(),
    });
  }

  async clear(): Promise<void> {
    await keychain().resetGenericPassword({ service: this.serviceName() });
  }
}

export class MemoryPendingAnalysisStore implements PendingAnalysisStore {
  private scope = 'anonymous';
  private readonly values = new Map<string, string>();

  setScope(scope: string | null): void {
    this.scope = scope?.trim().toLowerCase() || 'anonymous';
  }

  async read() {
    return this.values.get(this.scope) ?? null;
  }

  async write(analysisId: string) {
    this.values.set(this.scope, analysisId);
  }

  async clear() {
    this.values.delete(this.scope);
  }
}

export const runtimePendingAnalysisStore = new KeychainPendingAnalysisStore();
