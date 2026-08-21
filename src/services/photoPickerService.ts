import {
  PhotoPickerError,
  type NativePhotoPickerImage,
  type NativePhotoPickerModule,
  type NativePhotoPickerOptions,
  type PhotoPickerService,
  type PhotoPickerSource,
} from '../types/photoPicker';
import {
  PHOTO_ANALYSIS_MAX_BYTES,
  type PhotoAnalysisFile,
} from '../types/photoAnalysis';

const JPEG_MIME = 'image/jpeg';
const PNG_MIME = 'image/png';
const WEBP_MIME = 'image/webp';
const HEIC_MIMES = new Set(['image/heic', 'image/heif', 'image/heic-sequence']);

/**
 * Keep the native dependency behind a function boundary.  Jest and web-like
 * environments can inject a module without evaluating the native package.
 */
function loadNativePicker(): NativePhotoPickerModule {
  if (typeof require !== 'function') {
    throw new PhotoPickerError(
      'PHOTO_PICKER_UNAVAILABLE',
      '사진 선택 기능을 사용할 수 없는 환경이에요.',
    );
  }

  try {
    return require('react-native-image-crop-picker') as NativePhotoPickerModule;
  } catch {
    throw new PhotoPickerError(
      'PHOTO_PICKER_UNAVAILABLE',
      '사진 선택 기능을 불러오지 못했어요. 앱을 다시 시작해 주세요.',
    );
  }
}

const pickerOptions: NativePhotoPickerOptions = {
  mediaType: 'photo',
  multiple: false,
  forceJpg: true,
  writeTempFile: true,
  // forceJpg is the iOS byte-level conversion switch.  Keep the explicit
  // format hint for native implementations that support it as well.
  compressImageFormat: 'jpg',
  compressImageQuality: 0.85,
  cropping: false,
};

const nativeErrorCode = (error: unknown): string | undefined => {
  if (!error || typeof error !== 'object') return undefined;
  const code = (error as { code?: unknown }).code;
  return typeof code === 'string' ? code : undefined;
};

const nativeErrorMessage = (error: unknown): string | undefined => {
  if (!error || typeof error !== 'object') return undefined;
  const message = (error as { message?: unknown }).message;
  return typeof message === 'string' ? message : undefined;
};

function mapNativeError(error: unknown, source: PhotoPickerSource): PhotoPickerError {
  const code = nativeErrorCode(error);
  const options = { source, nativeCode: code };
  if (code === 'E_PICKER_CANCELLED') {
    return new PhotoPickerError(
      'PHOTO_PICKER_CANCELLED',
      '사진 선택을 취소했어요.',
      options,
    );
  }
  if (code === 'E_NO_CAMERA_PERMISSION') {
    return new PhotoPickerError(
      'PHOTO_CAMERA_PERMISSION_DENIED',
      '카메라 권한이 없어 사진을 촬영할 수 없어요. 설정에서 카메라 권한을 허용해 주세요.',
      options,
    );
  }
  if (code === 'E_NO_LIBRARY_PERMISSION') {
    return new PhotoPickerError(
      'PHOTO_LIBRARY_PERMISSION_DENIED',
      '사진 보관함 권한이 없어 사진을 선택할 수 없어요. 설정에서 사진 접근을 허용해 주세요.',
      options,
    );
  }
  if (
    code === 'E_PICKER_CANNOT_RUN_CAMERA_ON_SIMULATOR' ||
    code === 'E_CAMERA_IS_NOT_AVAILABLE' ||
    code === 'E_CANNOT_LAUNCH_CAMERA'
  ) {
    return new PhotoPickerError(
      'PHOTO_PICKER_UNAVAILABLE',
      '이 기기에서는 카메라를 사용할 수 없어요. 사진 보관함에서 선택해 주세요.',
      options,
    );
  }
  if (code === 'E_NO_IMAGE_DATA_FOUND') {
    return new PhotoPickerError(
      'PHOTO_FILE_MISSING',
      '사진 파일을 읽지 못했어요. 다른 사진을 선택해 주세요.',
      options,
    );
  }
  return new PhotoPickerError(
    'PHOTO_PICKER_FAILED',
    nativeErrorMessage(error) || '사진을 불러오지 못했어요. 다시 시도해 주세요.',
    options,
  );
}

const normalizedMime = (mime: string | null | undefined) => {
  const value = mime?.trim().toLowerCase() || undefined;
  return value === 'image/jpg' ? JPEG_MIME : value;
};

const ensureJpegName = (name: string | null | undefined) => {
  const trimmed = name?.trim();
  if (!trimmed) return 'skin-photo.jpg';
  return /\.jpe?g$/i.test(trimmed)
    ? trimmed
    : `${trimmed.replace(/\.[^.]+$/, '')}.jpg`;
};

function normalizeImage(
  image: NativePhotoPickerImage | null | undefined,
  source: PhotoPickerSource,
): PhotoAnalysisFile {
  const path = image?.path?.trim();
  if (!path) {
    throw new PhotoPickerError(
      'PHOTO_FILE_MISSING',
      '사진 파일을 찾지 못했어요. 사진을 다시 선택해 주세요.',
      { source },
    );
  }

  const mime = normalizedMime(image?.mime);
  // forceJpg requests actual native conversion. Never relabel an HEIC path as
  // JPEG: the native response must report image/jpeg after conversion.
  if (mime && HEIC_MIMES.has(mime)) {
    throw new PhotoPickerError(
      'PHOTO_HEIC_CONVERSION_FAILED',
      'HEIC 사진을 JPEG로 변환하지 못했어요. 다른 사진을 선택해 주세요.',
      { source },
    );
  }
  if (mime !== JPEG_MIME && mime !== PNG_MIME && mime !== WEBP_MIME) {
    throw new PhotoPickerError(
      'PHOTO_TYPE_UNSUPPORTED',
      'JPEG, PNG, WEBP 사진만 업로드할 수 있어요. HEIC 사진은 JPEG 변환에 실패했어요.',
      { source },
    );
  }

  const size = image?.size ?? undefined;
  if (size !== undefined && (!Number.isFinite(size) || size < 0)) {
    throw new PhotoPickerError(
      'PHOTO_FILE_MISSING',
      '사진 파일 정보를 읽지 못했어요. 사진을 다시 선택해 주세요.',
      { source },
    );
  }
  if (size !== undefined && size > PHOTO_ANALYSIS_MAX_BYTES) {
    throw new PhotoPickerError(
      'PHOTO_TOO_LARGE',
      '사진이 10MB를 초과했어요. 더 작은 사진으로 다시 시도해 주세요.',
      { source },
    );
  }

  // forceJpg guarantees a JPEG byte stream for HEIC inputs on iOS. Keep the
  // provider's descriptor honest: only a JPEG response gets a .jpg name.
  const name = mime === JPEG_MIME ? ensureJpegName(image?.filename) : image?.filename || undefined;
  return { uri: path, name, type: mime, size };
}

export function createPhotoPickerService(
  nativePicker?: NativePhotoPickerModule,
): PhotoPickerService {
  const getPicker = () => nativePicker ?? loadNativePicker();
  const pick = async (source: PhotoPickerSource): Promise<PhotoAnalysisFile> => {
    const picker = getPicker();
    try {
      const image =
        source === 'camera'
          ? await picker.openCamera(pickerOptions)
          : await picker.openPicker(pickerOptions);
      return normalizeImage(image, source);
    } catch (error) {
      if (error instanceof PhotoPickerError) throw error;
      throw mapNativeError(error, source);
    }
  };

  return {
    capture: () => pick('camera'),
    pick: () => pick('library'),
  };
}

export const photoPickerService = createPhotoPickerService();

export { mapNativeError, normalizeImage, pickerOptions };
