import * as ImagePicker from 'expo-image-picker';

// 이미지 선택 결과 타입
export interface PickedImage {
  readonly base64: string;
  readonly uri: string;
}

// 이미지 선택 실패 타입
export type ImagePickerError =
  | { type: 'cancelled' }
  | { type: 'permission_denied' }
  | { type: 'no_base64' }
  | { type: 'unknown'; message: string };

// 이미지 선택 결과
export type ImagePickerResult =
  | { success: true; image: PickedImage }
  | { success: false; error: ImagePickerError };

// 공통 이미지 피커 옵션
const PICKER_OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  allowsEditing: false,
  quality: 0.8,
  base64: true,
};

// 카메라로 사진 촬영
export async function takePhoto(): Promise<ImagePickerResult> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    return { success: false, error: { type: 'permission_denied' } };
  }

  try {
    const result = await ImagePicker.launchCameraAsync(PICKER_OPTIONS);

    if (result.canceled) {
      return { success: false, error: { type: 'cancelled' } };
    }

    const asset = result.assets[0];
    if (!asset.base64) {
      return { success: false, error: { type: 'no_base64' } };
    }

    return {
      success: true,
      image: { base64: asset.base64, uri: asset.uri },
    };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '알 수 없는 에러';
    return { success: false, error: { type: 'unknown', message } };
  }
}

// 갤러리에서 사진 선택
export async function pickFromGallery(): Promise<ImagePickerResult> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    return { success: false, error: { type: 'permission_denied' } };
  }

  try {
    const result = await ImagePicker.launchImageLibraryAsync(PICKER_OPTIONS);

    if (result.canceled) {
      return { success: false, error: { type: 'cancelled' } };
    }

    const asset = result.assets[0];
    if (!asset.base64) {
      return { success: false, error: { type: 'no_base64' } };
    }

    return {
      success: true,
      image: { base64: asset.base64, uri: asset.uri },
    };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '알 수 없는 에러';
    return { success: false, error: { type: 'unknown', message } };
  }
}
