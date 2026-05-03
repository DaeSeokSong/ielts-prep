# 갤럭시 S24 빠른 테스트 — 두 가지 길

## 옵션 A — PWA로 UI 즉시 (30초)

**언제 사용**: UI/UX/디자인/한글/다크모드만 빠르게 보고 싶을 때

### 단계
1. PC와 갤럭시 S24가 **같은 Wi-Fi**에 있는지 확인
2. PC에서 dev 서버 실행 중인지 확인 (`npm run dev`)
3. 갤럭시 Chrome 주소창에 입력:
   ```
   http://192.168.68.105:5173/
   ```
4. 페이지 로딩 후 우상단 **⋮ → "홈 화면에 추가"** → 앱 아이콘 생성
5. 홈 화면 아이콘 탭 → 풀스크린 PWA로 동작

### 한계
- ⚠ 모델 다운로드는 **WASM typed-array 1GB+ 한계**로 실패
- ⚠ AI 채점·피드백·롤플레이 동작 안 함 (UI만 검증)

---

## 옵션 B — GitHub Actions로 APK 빌드 (15분, 무료)

**언제 사용**: 풀 동작(모델 추론·녹음·발음 평가) 검증

### 단계

1. **GitHub repo 생성** (이미 있으면 skip)
   - <https://github.com/new> → 이름 자유 (예: `ielts-prep`)
   - Private 또는 Public 둘 다 가능

2. **로컬에서 push**
   ```bash
   git init
   git add .
   git commit -m "Initial: IELTS Prep on-device app"
   git branch -M main
   git remote add origin https://github.com/<your-username>/ielts-prep.git
   git push -u origin main
   ```

3. **자동 빌드 시작**
   - push 즉시 GitHub Actions가 [.github/workflows/android-debug-apk.yml](../.github/workflows/android-debug-apk.yml) 워크플로우 실행
   - 약 8-15분 소요 (첫 빌드는 Gradle cache 없어 더 길음)

4. **APK 다운로드**
   - GitHub repo → **Actions** 탭
   - 최신 "Android Debug APK" run 클릭
   - 페이지 하단 "Artifacts" 섹션에 **`ielts-prep-debug`** 표시
   - 클릭해 zip 다운로드 → 압축 풀면 `app-debug.apk`

5. **갤럭시에 설치**

   **방법 ① USB 케이블** (가장 빠름):
   - 갤럭시 USB 디버깅 ON (설정 → 휴대전화 정보 → 빌드 번호 7번 탭 → 개발자 옵션 → USB 디버깅)
   - PC에 ADB 설치 (Android SDK platform-tools만 받기: <https://developer.android.com/studio/releases/platform-tools>)
   - PC 명령:
     ```bash
     adb install -r app-debug.apk
     ```

   **방법 ② 클라우드 전송** (USB 없이):
   - PC → Google Drive / Slack / 카톡 자기 자신에게 전송
   - 갤럭시에서 다운로드 → 알림 또는 파일 매니저에서 APK 탭 → "알 수 없는 출처 허용" → 설치

   **방법 ③ Direct download** (Public repo + 약간의 트릭):
   - GitHub Actions artifact는 직접 모바일 다운로드 불가 (로그인 필요)
   - 대안: `gh` CLI로 PC에 받은 후 ② 사용 또는 USB

6. **첫 실행**
   - 앱 서랍에 "IELTS Prep" 아이콘 → 탭
   - Onboarding 6단계
   - 모델 다운로드 화면 (3.9 GB Wi-Fi 권장 — 5-7분)
   - 홈 화면 진입 → 학습 시작

### 마이크 / 알림 권한
첫 스피킹 세션 시 자동 요청 → 허용

---

## 옵션 C — Android Studio 로컬 빌드 (장기적 권장)

**언제 사용**: 빈번한 코드 변경 + 디버깅이 필요할 때

[docs/build-android.md](build-android.md) 참고. 첫 셋업 30분, 이후 변경 시 빌드 1-2분.

---

## 권장 흐름

1. **지금 바로**: 옵션 A (Chrome으로 PWA) — UI 빠르게 확인
2. **풀 검증 위해**: 옵션 B (GitHub Actions) — push 후 15분 기다리면 APK 받음
3. **장기 개발**: 옵션 C (Android Studio) — 한 번 셋업하면 로컬 빌드

옵션 B가 가장 합리적 (Android Studio 1.5GB+ 안 받아도 됨, 클라우드 빌드는 무료 분량 충분).

## GitHub Actions 무료 분량 (참고)

- Public repo: **무제한 무료**
- Private repo: 월 2,000분 무료 (1개 빌드 ≈ 10-15분 → 월 130번 이상 가능)
