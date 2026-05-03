# Building iOS without a Mac

macOS가 없는 환경(Windows/Linux)에서 Capacitor iOS 빌드 + TestFlight 배포까지의 5가지 옵션. 비용·자유도·복잡도 기준 비교.

## 옵션 비교

| 옵션 | 무료 분량 | 월 비용 | 자유도 | 복잡도 | 추천 |
|---|---|---|---|---|---|
| **Codemagic** | 500 분 macOS/월 | 초과 시 분당 ₩50 | 자유 (직접 xcodebuild) | 중 | ⭐⭐⭐ 신규 시작 |
| **GitHub Actions (macOS runner)** | 무료 GitHub: 0 / Pro: 200 분 | 분당 ~₩100 | 매우 자유 | 중-상 | ⭐⭐ 익숙한 사용자 |
| **Ionic AppFlow** | 30 일 trial | $499/월 | 가이드형 | 저 | 기업·전담팀 |
| **Bitrise** | 200 빌드 분/월 | $99/월~ | 자유 | 중 | 대안 |
| **MacInCloud / MacStadium** | 시간당 ~$1 (임대) | 사용량 기반 | 풀 macOS | 저 | 디버깅용 단발 사용 |

**Apple Developer 계정 ($99/년)은 모든 옵션에서 필수** (TestFlight 배포 시).

## 추천: Codemagic

이유:
- Capacitor 공식 가이드 존재
- 무료 500분이면 월 30회 이상 빌드 가능
- M2 Mac mini 인스턴스로 빌드 ~5분 소요
- Apple 계정 자동화 (App Store Connect API key 등록)

## Codemagic 셋업 (단계별)

### 1단계 — 프로젝트를 GitHub에 push

```bash
git remote add origin https://github.com/<user>/ielts-prep.git
git push -u origin main
```

### 2단계 — Apple Developer 자산 준비

| 자산 | 어디서 |
|---|---|
| App Store Connect API key (.p8) | App Store Connect → Users → Keys |
| Issuer ID | 같은 페이지 |
| Key ID | 같은 페이지 |
| Bundle ID | `com.ielts.prep` (Apple Developer → Identifiers에서 등록) |
| Distribution Certificate | Codemagic이 자동 생성 |
| Provisioning Profile | Codemagic이 자동 생성 |

### 3단계 — Codemagic 가입 + 프로젝트 추가

1. <https://codemagic.io> 가입 (GitHub 계정 연동)
2. "Add application" → 위 GitHub 레포 선택
3. Workflow Editor 또는 `codemagic.yaml` 직접 작성

### 4단계 — `codemagic.yaml` 작성

리포 루트에 다음 파일 추가:

```yaml
workflows:
  ios-testflight:
    name: iOS TestFlight Build
    instance_type: mac_mini_m2
    max_build_duration: 60
    integrations:
      app_store_connect: codemagic-asc-key
    environment:
      ios_signing:
        distribution_type: app_store
        bundle_identifier: com.ielts.prep
      vars:
        APP_ID: "<your_app_store_connect_app_id>"
      node: 20
      xcode: latest
      cocoapods: default
    cache:
      cache_paths:
        - $HOME/Library/Caches/CocoaPods
        - $HOME/.npm
        - node_modules
    scripts:
      - name: Install npm dependencies
        script: npm ci
      - name: Build web bundle
        script: npm run build
      - name: Capacitor add iOS (idempotent)
        script: |
          if [ ! -d "ios" ]; then
            npx cap add ios
          fi
          npx cap sync ios
      - name: Install iOS pods
        script: |
          cd ios/App && pod install --repo-update
      - name: Set up code signing
        script: keychain initialize
      - name: Fetch signing files
        script: |
          app-store-connect fetch-signing-files com.ielts.prep \
            --type IOS_APP_STORE --create
      - name: Add certs to keychain
        script: keychain add-certificates
      - name: Set up provisioning profiles
        script: xcode-project use-profiles
      - name: Increment build number
        script: |
          cd ios/App
          agvtool new-version -all $(($(app-store-connect get-latest-app-store-build-number "$APP_ID") + 1))
      - name: Build .ipa
        script: |
          xcode-project build-ipa \
            --workspace "ios/App/App.xcworkspace" \
            --scheme "App"
    artifacts:
      - build/ios/ipa/*.ipa
      - /tmp/xcodebuild_logs/*.log
    publishing:
      app_store_connect:
        auth: integration
        submit_to_testflight: true
        beta_groups:
          - Internal Testers
```

### 5단계 — App Store Connect 통합

Codemagic 팀 설정 → Integrations → Apple Developer Portal → API key (.p8) 업로드 + Issuer ID + Key ID 입력. 통합 이름을 `codemagic-asc-key`로 (위 yaml과 일치).

### 6단계 — 첫 빌드 트리거

main 브랜치에 push → Codemagic 자동 빌드 시작 (5-8분) → 성공 시 TestFlight 자동 업로드.

이메일에 빌드 결과 알림 + ipa 다운로드 링크.

### 7단계 — 베타 테스터 초대

App Store Connect → TestFlight → Internal Testers 그룹에 본인 추가 → iPhone 으로 TestFlight 앱에서 설치.

## GitHub Actions 대안 (유료지만 익숙한 옵션)

`.github/workflows/ios.yml`:

```yaml
name: iOS Build

on:
  push:
    branches: [main]
    tags: ['v*']
  workflow_dispatch:

jobs:
  build:
    runs-on: macos-14
    timeout-minutes: 45
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: npm }
      - run: npm ci
      - run: npm run build
      - name: Capacitor sync
        run: |
          [ -d ios ] || npx cap add ios
          npx cap sync ios
      - name: Pod install
        run: cd ios/App && pod install --repo-update
      - name: Import certificate
        env:
          P12_BASE64: ${{ secrets.IOS_DIST_CERT_P12 }}
          P12_PASSWORD: ${{ secrets.IOS_DIST_CERT_PASSWORD }}
          KEYCHAIN_PASSWORD: ${{ secrets.KEYCHAIN_PASSWORD }}
        run: |
          echo "$P12_BASE64" | base64 -d > /tmp/cert.p12
          security create-keychain -p "$KEYCHAIN_PASSWORD" build.keychain
          security default-keychain -s build.keychain
          security unlock-keychain -p "$KEYCHAIN_PASSWORD" build.keychain
          security import /tmp/cert.p12 -k build.keychain -P "$P12_PASSWORD" -T /usr/bin/codesign
          security set-key-partition-list -S apple-tool:,apple: -s -k "$KEYCHAIN_PASSWORD" build.keychain
      - name: Install provisioning profile
        env:
          PROFILE_BASE64: ${{ secrets.IOS_PROVISIONING_PROFILE }}
        run: |
          mkdir -p ~/Library/MobileDevice/Provisioning\ Profiles
          echo "$PROFILE_BASE64" | base64 -d > ~/Library/MobileDevice/Provisioning\ Profiles/dist.mobileprovision
      - name: Build .ipa
        run: |
          cd ios/App
          xcodebuild -workspace App.xcworkspace -scheme App \
            -configuration Release -destination "generic/platform=iOS" \
            -archivePath $PWD/build/App.xcarchive archive
          xcodebuild -exportArchive \
            -archivePath $PWD/build/App.xcarchive \
            -exportOptionsPlist ExportOptions.plist \
            -exportPath $PWD/build
      - uses: actions/upload-artifact@v4
        with:
          name: app-ipa
          path: ios/App/build/*.ipa
      - name: Upload to TestFlight
        env:
          ASC_KEY_ID: ${{ secrets.ASC_KEY_ID }}
          ASC_ISSUER_ID: ${{ secrets.ASC_ISSUER_ID }}
          ASC_KEY_BASE64: ${{ secrets.ASC_KEY_P8 }}
        run: |
          mkdir -p ~/.appstoreconnect/private_keys
          echo "$ASC_KEY_BASE64" | base64 -d > ~/.appstoreconnect/private_keys/AuthKey_${ASC_KEY_ID}.p8
          xcrun altool --upload-app -f ios/App/build/*.ipa -t ios \
            --apiKey "$ASC_KEY_ID" --apiIssuer "$ASC_ISSUER_ID"
```

GitHub Secrets에 등록할 값:
- `IOS_DIST_CERT_P12` (base64)
- `IOS_DIST_CERT_PASSWORD`
- `KEYCHAIN_PASSWORD` (임의)
- `IOS_PROVISIONING_PROFILE` (base64)
- `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8` (App Store Connect API)

월 비용 추정: 10분 빌드 × 50회 = 500분 ≈ ₩50,000 (Codemagic 무료 분량으로 커버 가능).

## MacInCloud (단발 디버깅용)

GUI Xcode가 필요한 1회성 디버깅:
- <https://macincloud.com> 시간당 ~$1
- 원격 데스크톱으로 Xcode 사용
- TestFlight 첫 셋업, Provisioning Profile 생성 등 30분 작업에 적합
- CI 자동화엔 부적합

## 권장 워크플로우

1. **첫 셋업** (30분): MacInCloud 1시간 빌려 Apple Developer 자산 생성 + 첫 수동 빌드 검증
2. **이후 모든 빌드**: Codemagic (`codemagic.yaml`) 자동 트리거
3. **긴급 디버깅**: MacInCloud 단발 (월 1-2회)
4. **장기 (팀 5명+)**: Ionic AppFlow 또는 자체 Mac mini 구매

## 시뮬레이터 / 실기기 테스트 한계

macOS 없이는 iOS 시뮬레이터 실행 불가. 대안:
- **TestFlight 베타 테스터로 자기 자신 등록** → 실기 iPhone에 자동 설치
- **BrowserStack App Live** ($39/월) → 클라우드 iPhone에서 앱 테스트
- **Sauce Labs** Real Device Cloud → 자동화 테스트

## 라이선스 / 어트리뷰션 자동 검사

`.github/workflows/license-check.yml` 추가:

```yaml
- run: npx license-checker --production --excludePackages "ielts-prep-app@0.1.0" --csv > licenses.csv
- uses: actions/upload-artifact@v4
  with: { name: licenses, path: licenses.csv }
```

App Store 심사 시 라이선스 명단 자동 제출에 사용.

Sources:
- [Capgo — Capacitor iOS GitHub Actions guide](https://capgo.app/blog/automatic-capacitor-ios-build-github-action/)
- [Codemagic — CI/CD for Ionic Apps](https://blog.codemagic.io/continuous-integration-and-delivery-for-ionic-apps-codemagic/)
- [Capacitor — CI/CD docs](https://capacitorjs.com/docs/guides/ci-cd)
- [Ionic Forum — Mac required with AppFlow?](https://forum.ionicframework.com/t/do-i-still-need-a-mac-with-appflow-capacitor/199669)
- [appflow-build action README](https://github.com/ionic-team/appflow-build/blob/main/README.md)
