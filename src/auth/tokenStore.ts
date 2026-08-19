export interface StoredRefreshToken {
  refreshToken: string;
  refreshExpiresAt?: string;
}

export interface TokenStore {
  read(): Promise<StoredRefreshToken | null>;
  write(value: StoredRefreshToken): Promise<void>;
  clear(): Promise<void>;
}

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

const SERVICE_NAME = 'com.centralton.auth.refresh-token';

declare const require: ((moduleName: string) => unknown) | undefined;

function getKeychain(): KeychainModule {
  try {
    if (typeof require !== 'function') throw new Error('Keychain is unavailable');
    return require('react-native-keychain') as KeychainModule;
  } catch {
    // Keep this failure local to the secure-store boundary. The production
    // app should install react-native-keychain; no token falls back to disk.
    throw new AuthError(
      'AUTH_CONFIG_MISSING',
      'Secure token storage is unavailable. Install react-native-keychain.',
    );
  }
}

export class KeychainTokenStore implements TokenStore {
  async read(): Promise<StoredRefreshToken | null> {
    const keychain = getKeychain();
    const credentials = await keychain.getGenericPassword({ service: SERVICE_NAME });
    if (!credentials) return null;

    try {
      const parsed = JSON.parse(credentials.password) as Partial<StoredRefreshToken>;
      if (typeof parsed.refreshToken !== 'string' || !parsed.refreshToken) {
        await this.clear();
        return null;
      }
      return {
        refreshToken: parsed.refreshToken,
        ...(typeof parsed.refreshExpiresAt === 'string'
          ? { refreshExpiresAt: parsed.refreshExpiresAt }
          : {}),
      };
    } catch {
      await this.clear();
      return null;
    }
  }

  async write(value: StoredRefreshToken): Promise<void> {
    if (!value.refreshToken) {
      throw new AuthError('AUTH_INVALID_RESPONSE', 'A refresh token is required.');
    }
    const keychain = getKeychain();
    await keychain.setGenericPassword(
      'centralton',
      JSON.stringify(value),
      { service: SERVICE_NAME },
    );
  }

  async clear(): Promise<void> {
    const keychain = getKeychain();
    await keychain.resetGenericPassword({ service: SERVICE_NAME });
  }
}

/** Test-only in-memory store. It never participates in the production default. */
export class MemoryTokenStore implements TokenStore {
  private value: StoredRefreshToken | null = null;

  async read(): Promise<StoredRefreshToken | null> {
    return this.value ? { ...this.value } : null;
  }

  async write(value: StoredRefreshToken): Promise<void> {
    this.value = { ...value };
  }

  async clear(): Promise<void> {
    this.value = null;
  }
}
import { AuthError } from '../types/auth';
