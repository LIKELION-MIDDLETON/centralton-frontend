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
  enableMockGoogleAuth: false,
  // 개발 빌드에서만 주입한다. 소스·로그·저장소에 기록하지 않는다.
  devAuthHeaderValue: '',
};
```

로컬 실제 값은 Git에서 제외된 `.env.local`과 백엔드 `.env`에 둡니다. iOS callback에 필요한 공개 식별자인 URL scheme과 `GoogleService-Info.plist`는 `com.centralton.frontend`용 OAuth 클라이언트와 일치하도록 등록되어 있습니다. OAuth client secret은 모바일 앱과 저장소에서 사용하지 않습니다.

로컬 개발에서는 저장소에 포함되지 않는 `.env.local`을 사용할 수 있습니다. Metro를 시작하기 전에 값을 shell 환경으로 내보냅니다.

```sh
set -a
source .env.local
set +a
npm start
```

`.env.example`을 `.env.local`로 복사한 뒤 API 주소와 개발용 header만 채우면 mock 가입 흐름을 확인할 수 있습니다. Metro가 시작될 때 Babel이 허용 목록의 값만 개발 bundle에 주입합니다. `.env.local`은 Git에서 제외되며 운영 bundle에는 개발용 값을 제공하지 않습니다.

물리 기기에서 `localhost`는 백엔드가 실행 중인 개발 Mac이 아니라 기기 자신을 가리킵니다. 개발 시에는 Mac의 LAN 주소나 터널 주소를 사용하고, 배포 환경은 HTTPS API 주소를 주입하세요.

## 가입 및 개발용 mock 경계

- Google 계정 교환은 `POST /api/v1/auth/google`만 사용합니다. 이메일/비밀번호 가입과 Google 계정 연결 API는 제품 코드에 없습니다.
- 세션의 `PROFILE_REQUIRED`는 추가 프로필 화면으로 이동합니다. `PUT /api/v1/me/profile`이 성공한 뒤에만 `SURVEY_REQUIRED` 피부 설문으로 이동합니다.
- 프로필은 `nickname`(2~20자), `postalCode`(한국 우편번호 5자리), `addressLine1`(필수), `addressLine2`(선택)를 받습니다. 주소는 저장 성공 전까지 장기 저장하지 않고 로그·분석 이벤트에도 남기지 않습니다.
- 개발 체크박스는 `__DEV__ && enableMockGoogleAuth`일 때만 보입니다. 선택하면 `POST /api/v1/dev/auth/mock-google`에 주입된 `X-Centralton-Dev-Auth` 헤더를 보내며, 응답의 정상 Centralton access/refresh session을 기존 저장·refresh 경계에 넣습니다. 운영 빌드에서는 이 경로가 렌더링·호출되지 않습니다.
- 개발 플래그가 켜졌는데 `apiBaseUrl` 또는 dev header가 없으면 설정 오류를 표시합니다. 실제 header 값은 문서나 로그에 기록하지 않습니다.

## 네이티브 준비

- `@react-native-google-signin/google-signin`과 `react-native-keychain`은 CocoaPods/Gradle 자동 연결을 사용합니다.
- 한국어 프로젝트 경로에서 CocoaPods 인코딩 오류가 나면 루트에서 `npm run pods:ios`를 실행합니다. 이 명령은 원래 `ios` 경로에서 UTF-8 출력 패치를 로드하며 Pods를 다른 경로에서 복사하지 않습니다.
- iOS OAuth client ID, reversed client ID URL scheme과 `GoogleService-Info.plist`는 Google Cloud의 `Morrow iOS` 클라이언트에 맞춰져 있습니다.
- Android debug OAuth 클라이언트에는 패키지명 `com.centralton.frontend`와 저장소 debug keystore SHA-1이 등록되어 있습니다. Play 배포 전에는 Play App Signing의 release SHA-1용 클라이언트를 별도로 추가해야 합니다.
- OAuth 앱은 현재 테스트 모드입니다. Google Cloud 테스트 사용자로 등록된 계정만 로그인할 수 있으며 설정 전파에 시간이 걸릴 수 있습니다.

이 프로젝트의 사진 분석·추천 화면은 AI v5 서비스 경계와 데모 fixture를 유지합니다. Google 세션이 발급되었다고 사진 AI API가 연결된 것으로 간주하지 않습니다.
