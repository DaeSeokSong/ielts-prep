# Android Build & Galaxy Phone Install Guide

갤럭시 폰에 직접 설치해 테스트하는 워크플로우. macOS 없이 Windows + Android Studio 만으로 가능.

## 사전 요구사항 (Windows)

| 도구 | 다운로드 |
|---|---|
| Android Studio (LadyBug 이상) | <https://developer.android.com/studio> |
| Android SDK 34+ (Studio가 자동 설치) | — |
| JDK 17 (Studio 번들된 것 사용 가능) | — |
| Samsung USB 드라이버 | <https://developer.samsung.com/android-usb-driver> |
| Node 20+ / npm 9+ | 이미 설치됨 ✅ |

설치 후 환경변수:
```
ANDROID_HOME=C:\Users\<you>\AppData\Local\Android\Sdk
PATH 에 %ANDROID_HOME%\platform-tools 추가
```

확인: `adb --version`

## 1. 갤럭시폰 개발자 모드 활성화

1. **설정 → 휴대전화 정보 → 소프트웨어 정보 → 빌드 번호** 7번 연속 탭
2. 토스트 "개발자가 되었습니다"
3. **설정 → 개발자 옵션** → "USB 디버깅" ON
4. (Galaxy S22+ 등 신모델) "OEM 잠금해제" 켤 필요는 없음 (디버그 빌드는 무관)

## 2. USB 연결 + 인증

1. USB-C 케이블로 PC 연결
2. 폰 화면에 "USB 디버깅 허용?" 다이얼로그 → 허용
3. PC에서 확인:
   ```bash
   adb devices
   # List of devices attached
   # R3CW302... device          ← 폰 시리얼이 보이면 OK
   ```

## 3. 첫 빌드 (Debug APK)

이미 `npm run build && npx cap sync android` 까지 끝난 상태.
Android Studio 열기:

```bash
npx cap open android
```

Android Studio에서:
1. **첫 실행 시 Gradle sync 자동 진행** (10–15 분, 인터넷 필요)
2. 좌상단 디바이스 선택 드롭다운에서 갤럭시폰 선택 (USB 연결 상태)
3. 녹색 ▶ Run 버튼 → Debug 빌드 → 폰에 자동 설치

첫 빌드 후 폰 앱 서랍에 "IELTS Prep" 아이콘.

## 4. 첫 실행 시 발생할 일

| 시점 | 동작 |
|---|---|
| 앱 첫 실행 | onboarding 화면 (6단계) |
| 마지막 단계 | "model download" 화면 (3.9 GB) |
| 다운로드 시작 | Wi-Fi 권장 배너 + 진행률 |
| 완료 후 | 홈 탭 |

⚠ **3.9 GB 다운로드 시간**: 100Mbps Wi-Fi에서 약 5-7분.

## 5. 마이크 / 알림 권한

스피킹 첫 실행 시:
- "IELTS Prep에서 마이크에 액세스하도록 허용하시겠습니까?" → 허용

알림 (Android 13+):
- 첫 실행 시 자동 요청. 허용하면 매일 학습 리마인더.

## 6. 디버깅

logcat 으로 콘솔 로그 확인:

```bash
adb logcat -s "Capacitor:V" "chromium:I" "*:E"
```

특히:
- `RangeError: Invalid typed array length` → WASM 메모리 (low-tier 디바이스)
- `Failed to load model` → 다운로드 실패 또는 sha mismatch
- `MediaRecorder` 관련 → 마이크 권한

## 7. Release Signed AAB (Play Store 또는 자가 서명 APK)

### 자가 서명 (테스트 배포만)

```bash
cd android
./gradlew assembleDebug
# → android/app/build/outputs/apk/debug/app-debug.apk
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

### Play Store용 Release (서명 키 필요)

1. **keystore 생성** (1회):
   ```bash
   keytool -genkey -v -keystore ielts-release.keystore \
     -alias ielts -keyalg RSA -keysize 2048 -validity 10000
   ```
   잘 보관 — 분실하면 Play Store 업데이트 불가능

2. **android/key.properties** (gitignore!):
   ```properties
   storeFile=../../ielts-release.keystore
   storePassword=<your_pwd>
   keyAlias=ielts
   keyPassword=<your_pwd>
   ```

3. **android/app/build.gradle** (signingConfigs 추가):
   ```gradle
   def keystorePropertiesFile = rootProject.file("key.properties")
   def keystoreProperties = new Properties()
   if (keystorePropertiesFile.exists()) {
     keystoreProperties.load(new FileInputStream(keystorePropertiesFile))
   }
   android {
     signingConfigs {
       release {
         storeFile file(keystoreProperties['storeFile'])
         storePassword keystoreProperties['storePassword']
         keyAlias keystoreProperties['keyAlias']
         keyPassword keystoreProperties['keyPassword']
       }
     }
     buildTypes {
       release {
         signingConfig signingConfigs.release
         minifyEnabled false  // Capacitor WebView가 inline JS 평가 — minify 끄기 권장
       }
     }
   }
   ```

4. **AAB 빌드**:
   ```bash
   cd android
   ./gradlew bundleRelease
   # → android/app/build/outputs/bundle/release/app-release.aab
   ```

5. **Play Console** → Internal testing track 업로드 (먼저 50명 내부 테스터)

## 8. AndroidManifest.xml 권한 자동 추가

`@cantoo/capacitor-llama` + `@capacitor/local-notifications` plugin 동기화 시 자동:

```xml
<uses-permission android:name="android.permission.INTERNET"/>
<uses-permission android:name="android.permission.RECORD_AUDIO"/>
<uses-permission android:name="android.permission.POST_NOTIFICATIONS"/>
<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM"/>
<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED"/>
```

수동 추가 필요한 것 (`android/app/src/main/AndroidManifest.xml`):

```xml
<!-- 큰 모델을 외부 저장소에 캐시할 경우 (현재는 IndexedDB라 불필요) -->
<application android:largeHeap="true" ...>  <!-- 메모리 부족 방지 -->
```

## 9. 갤럭시 특화 이슈

| 모델 | 이슈 | 해결 |
|---|---|---|
| Galaxy S22 / S23 / S24 (8 GB+) | 정상 동작 예상 | high-tier 자동 |
| Galaxy A 시리즈 (4 GB) | Gemma 4 E2B 메모리 부족 가능 | low-tier 수동 선택 → Gemma 3 270M |
| Galaxy Z Fold (12 GB) | 정상 + 화면 분할 사용 가능 | — |
| Knox 활성 폰 (직장 정책) | USB 디버깅 차단 가능 | 직장 정책 확인 |

## 10. 성능 모니터링 (실기 디버그)

Android Studio Profiler:
1. View → Tool Windows → Profiler
2. 폰 + IELTS Prep 프로세스 선택
3. CPU / Memory / Energy 탭
4. 추론 5분 후 RAM 피크 확인 ([perf-budget.md](perf-budget.md) 한계 ≤ 2.5 GB)

## 11. 문제 해결

| 증상 | 원인 | 해결 |
|---|---|---|
| `INSTALL_FAILED_USER_RESTRICTED` | 폰의 "USB 디버깅 보안 설정" 차단 | 개발자 옵션에서 "USB로 설치된 앱 확인" OFF |
| 앱 켜자마자 크래시 | 메모리 부족 | Settings → Storage 정리 후 다시 |
| 모델 다운로드 멈춤 | Wi-Fi 끊김 | Wi-Fi 재연결 후 재시도 (이어받기) |
| 마이크 권한 무시됨 | Android 13+ runtime permission | 설정 → 앱 → IELTS Prep → 권한 → 마이크 ON |
| 검은 화면 | Gradle minify 활성화 | `minifyEnabled false` 확인 |

## 다음 단계

1. **갤럭시폰 USB 연결 + adb devices 확인**
2. **`npx cap open android`** → Android Studio 첫 빌드
3. **Run 버튼** → 폰에 설치 → 실제 테스트
4. 문제 발생 시 logcat 으로 로그 확인 후 보고

## TODO (iOS — macOS 확보 후)

- [ ] [build-ios.md](build-ios.md) 실행
- [ ] [build-ios-no-mac.md](build-ios-no-mac.md) Codemagic 설정
- [ ] App Store Connect API key 발급
- [ ] TestFlight 내부 트랙 배포

iOS 작업은 macOS 환경 / Codemagic 클라우드 빌드 확보 후 진행.
