# Beta Release Checklist

50명 dogfooding 트랙 배포 전 합격 기준. 한 항목이라도 ❌이면 배포 보류.

## 코드 / 빌드

- [ ] `npm run build` 경고 없이 통과
- [ ] 메인 번들 gzip ≤ 100 KB ([현재 95 KB ✅](perf-budget.md))
- [ ] PWA precache ≤ 1.5 MB ([현재 1.08 MB ✅](perf-budget.md))
- [ ] `npx cap sync` 후 Android Studio 빌드 성공
- [ ] iOS Xcode Archive 빌드 성공 (실기기 테스트)
- [ ] manifest.json `version` bump (필요 시)

## 기능

- [ ] 첫 실행: onboarding 6단계 → 모델 다운로드 → 홈 진입까지 단절 없이 완료
- [ ] 모델 다운로드 일시 중단 → 복귀 시 이어받기
- [ ] 오프라인 부팅: 비행기 모드에서 앱 실행 → 홈/연습장 진입 가능
- [ ] 라이팅 채점: 250단어 에세이 → RoBERTa 4차원 점수 + Gemma 자연어 피드백
- [ ] 스피킹: 60초 녹음 → Whisper 전사 + Gemma rubric 출력
- [ ] 롤플레이: 텍스트 채팅 5턴 응답 정상
- [ ] 문제 변형: ✨ 버튼 → AI 생성 문제 진입 → 채점 → 결과
- [ ] 진행도: 5문제 풀이 후 홈 streak/예측밴드 즉시 갱신
- [ ] 한↔영 / 라이트↔다크 토글 모든 화면에서 깨짐 없음

## 디바이스 매트릭스

| 디바이스 | RAM | 결과 |
|---|---|---|
| iPhone 15 Pro / Galaxy S24 (high) | 8 GB | [ ] 정상 · 추론 ≥ 15 tok/s |
| iPhone 12 / Galaxy S22 (mid) | 6 GB | [ ] 정상 · 추론 ≥ 10 tok/s |
| iPhone SE 3 / Galaxy A54 (mid) | 4 GB | [ ] 자동 mid-tier · 추론 ≥ 7 tok/s |
| iPhone 11 / Galaxy A14 (low) | 4 GB | [ ] 자동 low-tier · 가벼운 모델 사용 |

각 디바이스에서 30분 학습 세션 후 배터리 ≤ 8% 소모 확인.

## 권한 / 프라이버시

- [ ] 마이크 권한 요청 시 명확한 한국어 안내 표시
- [ ] About 화면에 "Built with Gemma" 표기 노출
- [ ] About 화면에 라이선스(Apache 2.0 / MIT / OFL) 명시
- [ ] About 화면에 "데이터 외부 전송 없음" 안내
- [ ] IELTS® 상표 면책 문구 노출

## 보안

- [ ] 모델 SHA-256 검증 활성화 (manifest의 sha 필드 → 실제 파일 hash 채움)
- [ ] HuggingFace CDN 외 origin으로 모델 fetch 시도 안 함
- [ ] localStorage에 PII (이름·이메일) 저장 안 함
- [ ] 마이크 stream은 추론 후 즉시 release (`stream.getTracks().forEach(t => t.stop())`)
- [ ] HTTPS 외 프로토콜로 모델 다운로드 차단

## 메타데이터 / 스토어

### Google Play (Internal Test)
- [ ] 앱 이름: "IELTS Prep — On-device AI" (한국어: "IELTS 준비 — 온디바이스")
- [ ] 짧은 설명: 80자
- [ ] 긴 설명: 4000자
- [ ] 스크린샷: 5–8장 (홈/연습장/라이팅 피드백/스피킹/롤플레이)
- [ ] Feature Graphic: 1024×500
- [ ] 콘텐츠 등급: 모든 사용자
- [ ] 데이터 안전: "데이터를 수집/공유하지 않음"
- [ ] 카테고리: 교육
- [ ] 가격: 무료

### App Store (TestFlight)
- [ ] App Store Connect 메타 동일
- [ ] App Privacy: "Data Not Collected"
- [ ] Export Compliance: 표준 암호화만 사용 (HTTPS/TLS)

## 모니터링

- [ ] 크래시 리포팅: Sentry (또는 자체 collector)
- [ ] 대시보드: 일일 활성 / 모델 다운로드 성공률 / 추론 평균 latency
- [ ] 베타 피드백 채널: in-app "고객센터" → mailto 링크 또는 Discord

## 롤백 플랜

- [ ] manifest.json에 이전 version 보존 (server-side)
- [ ] 클라이언트가 `checkVersion() === 'outdated'` 시 사용자 동의로 재다운로드
- [ ] 심각한 버그 발견 시: Play Console / App Store Connect에서 stage 롤백 + manifest revert

## Go/No-Go

| 등급 | 기준 |
|---|---|
| 🟢 GO | 위 항목 모두 ✓, 매트릭스 4종 디바이스 합격 |
| 🟡 GO with caveat | low-tier 1종 미합격 시 → 해당 디바이스에 "지원 예정" 안내 |
| 🔴 NO-GO | 첫 실행 부팅 실패 / 추론 throughput 50% 미달 / 마이크 권한 미작동 |

베타 50명 → 2주 dogfooding → 피드백 수렴 → 정식 출시 단계.
