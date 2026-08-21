export type PhotoAnalysisStatus =
  | 'WAITING_FOR_PHOTO_ANALYSIS'
  | 'ANALYZING'
  | 'RECOMMENDING'
  | 'COMPLETED'
  | 'FAILED';

export type PhotoAnalysisFileType = 'image/jpeg' | 'image/png' | 'image/webp';

/**
 * The native picker/camera adapter supplies one file descriptor.  Keeping the
 * descriptor free of platform-specific objects lets the upload boundary be
 * tested without importing a camera package.
 */
export interface PhotoAnalysisFile {
  uri: string;
  name?: string;
  type?: string;
  size?: number;
}

export interface PhotoAnalysisResponse {
  id: string;
  status: PhotoAnalysisStatus;
  budgetTotal?: number | null;
  failureCode: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  /** Present when the backend has attached a completed recommendation. */
  recommendationId?: string | null;
}

export interface PhotoAnalysisCreateOptions {
  /** Reuse this key when retrying a timed-out create request. */
  idempotencyKey?: string;
  /** Cancels create/upload as well as the polling loop. */
  signal?: AbortSignal;
  /** Lets the UI retain an in-flight analysis for app re-entry/resume. */
  onAnalysisCreated?: (analysis: PhotoAnalysisResponse) => void;
}

export interface PhotoAnalysisPollingOptions {
  signal?: AbortSignal;
  /** Maximum wall-clock time spent polling, including backoff sleeps. */
  maxWaitMs?: number;
  initialDelayMs?: number;
  maxDelayMs?: number;
  backoffFactor?: number;
  onStatus?: (analysis: PhotoAnalysisResponse) => void;
}

export interface PhotoAnalysisCompletion {
  analysisId: string;
  status: 'COMPLETED';
  recommendationId?: string | null;
}

export type PhotoAnalysisErrorCode =
  | 'PHOTO_FILE_MISSING'
  | 'PHOTO_TYPE_UNSUPPORTED'
  | 'PHOTO_TOO_LARGE'
  | 'ANALYSIS_INVALID_RESPONSE'
  | 'ANALYSIS_UNKNOWN_STATUS'
  | 'ANALYSIS_FAILED'
  | 'ANALYSIS_TIMEOUT'
  | 'ANALYSIS_CANCELLED';

export class PhotoAnalysisError extends Error {
  readonly code: PhotoAnalysisErrorCode;
  readonly failureCode?: string | null;
  readonly status?: number;

  constructor(
    code: PhotoAnalysisErrorCode,
    message: string,
    options?: { failureCode?: string | null; status?: number },
  ) {
    super(message);
    this.name = 'PhotoAnalysisError';
    this.code = code;
    this.failureCode = options?.failureCode;
    this.status = options?.status;
  }
}

export const PHOTO_ANALYSIS_MAX_BYTES = 10 * 1024 * 1024;
export const PHOTO_ANALYSIS_TERMINAL_STATUSES: readonly PhotoAnalysisStatus[] = [
  'COMPLETED',
  'FAILED',
];
