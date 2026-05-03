# iOS Build Guide

iOS는 macOS + Xcode 환경에서만 빌드 가능. 본 가이드는 macOS 14+ 기준.

## 사전 요구사항

- macOS 14 Sonoma 이상
- Xcode 15+
- Apple Developer 계정 (TestFlight 배포 시)
- CocoaPods (`sudo gem install cocoapods`)
- Node 18+ / npm 9+

## 1. 플랫폼 추가

```bash
npx cap add ios
npm run build && npx cap sync ios
```

`ios/` 디렉토리 + `App.xcworkspace` 생성.

## 2. App ID / Bundle Identifier

`capacitor.config.json`의 `appId`가 iOS Bundle ID로 사용됨 — 현재 `com.ielts.prep`.

Apple Developer 콘솔에서 동일 ID로 App ID 등록.

## 3. 권한 (Info.plist)

`ios/App/App/Info.plist`에 다음 키 추가:

```xml
<key>NSMicrophoneUsageDescription</key>
<string>스피킹 연습 시 음성 녹음을 위해 마이크 접근이 필요합니다. 녹음은 기기 내부에서만 처리됩니다.</string>

<key>NSAppTransportSecurity</key>
<dict>
  <key>NSAllowsArbitraryLoads</key>
  <false/>
</dict>
```

## 4. capacitor-llama Pod 설치

`ios/App/Podfile`에 `@cantoo/capacitor-llama`이 자동 추가됨. 수동 설치:

```bash
cd ios/App
pod install --repo-update
cd ../..
```

## 5. Metal acceleration 확인

llama.cpp의 iOS 빌드는 기본적으로 Metal GPU 가속 사용. Xcode에서 다음 확인:

- Build Settings → "Other Linker Flags" → `-framework Metal -framework MetalKit -framework Accelerate` 포함
- iOS Deployment Target: **15.0+** (Metal Performance Shaders 요구)

## 6. 모델 다운로드 디렉토리

CapacitorFilesystem이 모델을 `Documents/` 또는 `Library/Caches/` 에 저장. iCloud 동기화 방지를 위해 `Library/Caches/` 사용 권장:

`Info.plist`에:
```xml
<key>NSURLIsExcludedFromBackupKey</key>
<true/>
```

## 7. 빌드 + 시뮬레이터 실행

```bash
npx cap open ios       # Xcode 열기
```

Xcode에서 Run → 시뮬레이터 (iPhone 15 Pro 권장) 또는 실기기.

**주의**: WASM/llama.cpp는 시뮬레이터에서 매우 느림 (Metal GPU 가속 미작동). 실기기 테스트 필수.

## 8. TestFlight 업로드

1. Xcode → Product → Archive
2. Organizer → Distribute App → App Store Connect
3. App Store Connect → TestFlight → 빌드 처리 (~30분)
4. 내부 테스터 추가 → 자동 배포

## 9. 라이선스 표기

App Store Connect → App Information → "Built with Gemma" 명시 필요 (Gemma Apache 2.0 attribution).
About 화면에 자동 표시됨 ([src/screens/me.jsx](../src/screens/me.jsx) `Screen_About`).

## 10. 알려진 이슈

| 이슈 | 해결 |
|---|---|
| iOS 17 미만에서 WebGPU 미지원 | Capacitor WebView가 자체 처리 — 영향 없음 |
| 첫 실행 시 모델 다운로드 약 10분 (Wi-Fi) | Background Fetch 미사용. 사용자가 앱 켜둔 상태에서 진행 |
| 시뮬레이터 Microphone API 제한 | 실기기에서만 검증 가능 |
| Memory pressure (1.3GB Gemma) | iPhone 12 (4GB RAM) 한계점. Low-tier 자동 제안 |

## 빌드 자동화 (CI)

Xcode Cloud 또는 GitHub Actions + macOS runner:

```yaml
# .github/workflows/ios.yml (추후)
- uses: actions/setup-node@v4
  with: { node-version: 20 }
- run: npm ci && npm run build
- run: npx cap sync ios
- run: cd ios/App && xcodebuild -scheme App -destination 'generic/platform=iOS' build
```
