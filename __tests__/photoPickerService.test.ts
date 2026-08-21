import {
  createPhotoPickerService,
  normalizeImage,
  pickerOptions,
} from '../src/services/photoPickerService';
import { PhotoPickerError } from '../src/types/photoPicker';

const expectPickerError = (action: () => unknown, code: string) => {
  try {
    action();
    throw new Error('expected action to throw');
  } catch (error) {
    expect(error).toMatchObject({ code });
  }
};

describe('photoPickerService', () => {
  it('requests one photo and asks native iOS to convert HEIC to JPEG', async () => {
    const openCamera = jest.fn().mockResolvedValue({
      path: '/tmp/converted-photo.jpg',
      filename: 'camera-photo.jpg',
      mime: 'image/jpeg',
      size: 1200,
    });
    const service = createPhotoPickerService({
      openCamera,
      openPicker: jest.fn(),
    });

    await expect(service.capture()).resolves.toEqual({
      uri: '/tmp/converted-photo.jpg',
      name: 'camera-photo.jpg',
      type: 'image/jpeg',
      size: 1200,
    });
    expect(openCamera).toHaveBeenCalledWith(pickerOptions);
    expect(pickerOptions).toMatchObject({
      mediaType: 'photo',
      multiple: false,
      forceJpg: true,
      writeTempFile: true,
      compressImageFormat: 'jpg',
    });
  });

  it('normalizes a library photo without inventing an application order', async () => {
    const openPicker = jest.fn().mockResolvedValue({
      path: 'file:///tmp/photo.png',
      filename: 'photo.png',
      mime: 'image/png',
      size: 42,
    });
    const service = createPhotoPickerService({
      openCamera: jest.fn(),
      openPicker,
    });

    await expect(service.pick()).resolves.toEqual({
      uri: 'file:///tmp/photo.png',
      name: 'photo.png',
      type: 'image/png',
      size: 42,
    });
    expect(openPicker).toHaveBeenCalledWith(pickerOptions);
  });

  it.each([
    ['E_PICKER_CANCELLED', 'PHOTO_PICKER_CANCELLED'],
    ['E_NO_CAMERA_PERMISSION', 'PHOTO_CAMERA_PERMISSION_DENIED'],
    ['E_NO_LIBRARY_PERMISSION', 'PHOTO_LIBRARY_PERMISSION_DENIED'],
  ])('maps native %s to %s', async (nativeCode, expectedCode) => {
    const service = createPhotoPickerService({
      openCamera: jest.fn().mockRejectedValue({ code: nativeCode }),
      openPicker: jest.fn(),
    });

    await expect(service.capture()).rejects.toMatchObject({
      code: expectedCode,
    });
  });

  it('does not relabel an HEIC file as JPEG when conversion failed', () => {
    expectPickerError(
      () =>
      normalizeImage(
        {
          path: '/tmp/original.heic',
          filename: 'original.heic',
          mime: 'image/heic',
          size: 100,
        },
        'library',
      ),
      'PHOTO_HEIC_CONVERSION_FAILED',
    );
  });

  it('rejects missing files and files over 10MB', () => {
    expect(() => normalizeImage(null, 'library')).toThrow(PhotoPickerError);
    expectPickerError(
      () =>
      normalizeImage(
        { path: '/tmp/large.jpg', mime: 'image/jpeg', size: 10 * 1024 * 1024 + 1 },
        'library',
      ),
      'PHOTO_TOO_LARGE',
    );
  });
});
