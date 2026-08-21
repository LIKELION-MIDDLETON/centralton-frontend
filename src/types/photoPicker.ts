import type { PhotoAnalysisFile } from './photoAnalysis';

export type PhotoPickerSource = 'camera' | 'library';

export type PhotoPickerErrorCode =
  | 'PHOTO_PICKER_CANCELLED'
  | 'PHOTO_CAMERA_PERMISSION_DENIED'
  | 'PHOTO_LIBRARY_PERMISSION_DENIED'
  | 'PHOTO_PICKER_UNAVAILABLE'
  | 'PHOTO_PICKER_FAILED'
  | 'PHOTO_FILE_MISSING'
  | 'PHOTO_HEIC_CONVERSION_FAILED'
  | 'PHOTO_TYPE_UNSUPPORTED'
  | 'PHOTO_TOO_LARGE';

export class PhotoPickerError extends Error {
  readonly code: PhotoPickerErrorCode;
  readonly source?: PhotoPickerSource;
  readonly nativeCode?: string;

  constructor(
    code: PhotoPickerErrorCode,
    message: string,
    options?: { source?: PhotoPickerSource; nativeCode?: string },
  ) {
    super(message);
    this.name = 'PhotoPickerError';
    this.code = code;
    this.source = options?.source;
    this.nativeCode = options?.nativeCode;
  }
}

export interface NativePhotoPickerImage {
  path?: string | null;
  filename?: string | null;
  mime?: string | null;
  size?: number | null;
}

export interface NativePhotoPickerOptions {
  mediaType: 'photo';
  multiple: false;
  forceJpg: true;
  /** Keep the converted representation on disk so the upload URI is readable. */
  writeTempFile: true;
  /** Passed to native implementations that expose an explicit output format. */
  compressImageFormat: 'jpg';
  compressImageQuality: number;
  cropping: false;
}

export interface NativePhotoPickerModule {
  openCamera(options: NativePhotoPickerOptions): Promise<NativePhotoPickerImage>;
  openPicker(options: NativePhotoPickerOptions): Promise<NativePhotoPickerImage>;
}

export interface PhotoPickerService {
  capture(): Promise<PhotoAnalysisFile>;
  pick(): Promise<PhotoAnalysisFile>;
}
