# Outstanding TODO

## iOS 배포 (보류 — macOS 환경 또는 클라우드 macOS 확보 필요)

- [ ] [docs/build-ios-no-mac.md](build-ios-no-mac.md) Codemagic 셋업
- [ ] Apple Developer 계정 ($99/년)
- [ ] App Store Connect API key 발급
- [ ] 첫 빌드 → TestFlight 내부 트랙
- [ ] iOS 시뮬레이터 / 실기기 검증

## Phase 9-⑨ LoRA 학습 (백엔드 작업)

[docs/lora-personalization.md](lora-personalization.md) 참고. 클라이언트 측은 TODO:

- [ ] `src/lib/loraDataset.js` 데이터 수집 모듈
- [ ] Writing/Speaking 화면에 "유용했어요/수정 제안" 버튼 추가
- [ ] 옵트인 동의 UX (About 화면)
- [ ] 클라우드 인프라 (Cloud Run + GPU)
- [ ] Unsloth Gemma 4 학습 스크립트
- [ ] llamaContext.js LoRA 로드 wrapper (`ensureLoadedWithLora`)
- [ ] manifest.json `loraAdapters` 필드
- [ ] About 화면 "개인 코치 학습" 카드

## 모델 SHA-256 실측 검증

manifest.json의 sha256은 HuggingFace API에서 얻은 값 — 실제 다운로드된 파일과 비교 1회 검증 필요:

- [ ] gemma-4-E2B-it-Q4_K_M.gguf 1회 다운로드 후 SHA 비교
- [ ] sebasgaviria79/ielts-grading-regression model.safetensors 검증
- [ ] ggml-small.bin 검증
- [ ] fallback 모델 (Gemma 3 270M, Whisper tiny) sha 채우기 (현재 "TBD")

## Phase 9-⑦ 학습 스타일 UI

`curriculum.js`의 profile에 `studyStyle` 필드 존재. UI 연결:

- [ ] Onboarding에 "학습 스타일" 선택 단계 추가 (시각형/청각형/실전형/균형형)
- [ ] 각 스타일별 홈 카드 / 추천 작업 분기
- [ ] 시각형: 차트·다이어그램 우선
- [ ] 청각형: 리스닝 우선 + TTS 옵션
- [ ] 실전형: 모의고사 우선 + 즉시 점수

## P9-⑧ 어휘 노트 UI 통합

`vocabNotebook.js` 코어 완성. UI 연결 TODO:

- [ ] 라이팅 화면에서 단어 길게 탭 → "내 단어장에 추가" 옵션
- [ ] 리딩 passage에서 단어 선택 → 컨텍스트 메뉴 추가
- [ ] Vocab_List 화면 옆에 "내 노트" 탭 추가
- [ ] `buildVocabSeededPrompt()` 활용한 라이팅 챌린지 (사용자 단어 활용)

## 콘텐츠 추가 작업

[docs/perf-budget.md](perf-budget.md) 합격 기준 일부 TBD:

- [ ] 16개 미구현 유형별 RUNNER_SAMPLES seed 추가 (현재 1세트씩 → 5-10세트)
- [ ] VOCAB_SAMPLE 데이터 6개 → 카테고리별 50+개로 확장
- [ ] 모의고사 6세트 → AI 생성 사전제작으로 추가
- [ ] 롤플레이 sub-situation 4개 → 6-8개로 확장

## 라이선스 / 법무

- [ ] sebasgaviria79/ielts-grading-regression 라이선스 명시 확인 (현재 manifest에 Apache-2.0 추정)
- [ ] Cambridge IELTS 패턴 분석 — 법률 자문으로 fair-use 범위 확정
- [ ] IELTS® 등록 상표 사용 — British Council 가이드라인 검토
- [ ] 한국 개인정보보호법 (PIPA) 준수 검증

## 모니터링 / 안정성

- [ ] Sentry 또는 자체 crash collector 통합
- [ ] [perf-budget.md](perf-budget.md) 한계 초과 시 자동 빌드 fail (CI)
- [ ] 만족도 조사 in-app (NPS)
- [ ] 모델 다운로드 성공률 텔레메트리 (옵트인)

## Optional 향후 작업

- [ ] WatchOS / WearOS companion (단어 복습)
- [ ] 친구 / 리더보드 (서버 필요 — 온디바이스 정책과 상충)
- [ ] 모의고사 점수 PDF 인증서 발급
- [ ] 외국어 IELTS Trinity / TOEIC 변형 모드
