# Google 인증 설정

프론트는 Google ID token을 Centralton 세션으로 교환합니다.

1. Google Sign-In SDK가 반환한 `idToken`을 `POST /api/v1/auth/google`에 한 번만 보냅니다.
2. 응답의 Centralton `accessToken`은 메모리에만 두고 이후 요청의 `Authorization: Bearer ...`에 사용합니다.
3. 응답의 rotating `refreshToken`만 iOS Keychain/Android Keystore 계열 저장소에 기록합니다. Google ID token은 저장하지 않습니다.
4. 401 응답은 한 번만 single-flight refresh 후 원래 요청을 재시도합니다. refresh가 실패하면 보안 저장소와 메모리 세션을 비웁니다.

## 런타임 값

OAuth client ID와 서버 주소는 저장소에 넣지 않습니다. 네이티브 호스트가 JS bundle을 시작하기 전에 다음 형태로 주입해야 합니다.

```ts
globalThis.__CENTRALTON_CONFIG__ = {
  apiBaseUrl: 'https://api.example.com/api/v1',
  googleWebClientId: '<WEB_CLIENT_ID_FOR_BACKEND_AUDIENCE>',
  googleIosClientId: '<IOS_CLIENT_ID>',
  googleIosReversedClientId: '<REVERSED_IOS_CLIENT_ID>',
};
```

실제 값을 받기 전에는 빈 설정으로 남겨 두며 Google 로그인은 명시적인 설정 오류를 보여줍니다. 가짜 client ID, URL scheme, `GoogleService-Info.plist`, client secret은 만들지 않습니다.

물리 기기에서 `localhost`는 백엔드가 실행 중인 개발 Mac이 아니라 기기 자신을 가리킵니다. 개발 시에는 Mac의 LAN 주소나 터널 주소를 사용하고, 배포 환경은 HTTPS API 주소를 주입하세요.

## 네이티브 준비

- `@react-native-google-signin/google-signin`과 `react-native-keychain`은 CocoaPods/Gradle 자동 연결을 사용합니다.
- iOS OAuth client ID와 reversed client ID URL scheme을 Google Cloud 값으로 받은 뒤에만 Info.plist에 추가합니다.
- Android는 패키지명과 각 서명 변형의 SHA-1 설정을 Google Cloud에 등록해야 합니다.
- 현재 저장소에는 실제 OAuth 값이 없으므로 시뮬레이터에서 live Google 로그인 성공을 검증할 수 없습니다. 설정 값과 백엔드가 준비되면 `CentraltonFront.xcworkspace`로 빌드하고 기기에서 확인하세요.

이 프로젝트의 사진 분석·추천 화면은 AI v5 서비스 경계와 데모 fixture를 유지합니다. Google 세션이 발급되었다고 사진 AI API가 연결된 것으로 간주하지 않습니다.
