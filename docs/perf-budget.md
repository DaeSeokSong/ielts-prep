# Performance Budget — On-Device IELTS App

기기에 설치된 후 사용자가 체감하는 성능 목표. CI에서 회귀 추적용 + Phase 6 베타 합격 기준.

## Cold Start (앱 부팅 ~ 첫 화면)

| 항목 | 목표 | 한계 | 측정 방법 |
|---|---|---|---|
| First paint | ≤ 1.5s | 3s | Lighthouse FCP / `performance.timing` |
| App interactive (TTI) | ≤ 2.5s | 5s | Lighthouse TTI |
| ServiceWorker activation | ≤ 500ms | 1s | `navigator.serviceWorker.ready` |

## 모델 로드

| 모델 | 첫 로드 (cold cache) | 재로드 (warm) | 한계 |
|---|---|---|---|
| Gemma 4 E2B Q4 (1.3GB) | 다운로드 ≤ 90s @ 50Mbps · init ≤ 8s | init ≤ 4s | 다운로드 5분 |
| RoBERTa (~360MB) | 다운로드 ≤ 30s · init ≤ 3s | init ≤ 1.5s | 다운로드 90s |
| Whisper Small (488MB) | 다운로드 ≤ 40s · init ≤ 5s | init ≤ 2s | 다운로드 2분 |

cold = 첫 다운로드. warm = CacheStorage hit, 모델 컨텍스트 재구축만.

## 추론 (모바일 네이티브 기준)

| 작업 | 입력 | 목표 latency | 목표 throughput |
|---|---|---|---|
| Gemma 문제 생성 (R/L 1세트) | prompt 800 tok | first-token 2s, total 25s | ≥ 12 tok/s |
| Gemma 라이팅 피드백 | essay 250w | first-token 2s, total 30s | ≥ 12 tok/s |
| Gemma 롤플레이 응답 | history 800 tok | first-token 1.5s, total 8s | ≥ 15 tok/s |
| Whisper 전사 | 60s 오디오 | total 25s (RTF 0.4x) | — |
| RoBERTa 채점 | essay 250w | total 1.2s | — |

플래그십(Snapdragon 8 Gen 2 / A17 Pro): 위 목표 충족.
미드레인지(Snapdragon 7 / A14): tok/s 절반 허용. 한계 latency × 2.

WASM(브라우저 데스크탑) 모드는 측정/디버그 전용 — production 합격 기준 아님. Phase 0 spike 결과: SmolLM 360M Q8 5.8 tok/s.

## 메모리

| 시점 | RSS 목표 | 한계 |
|---|---|---|
| 앱 부팅 (모델 미로드) | ≤ 100 MB | 200 MB |
| Gemma E2B 활성 | ≤ 1.8 GB | 2.5 GB |
| RoBERTa 활성 | ≤ 600 MB | 900 MB |
| Whisper 활성 | ≤ 800 MB | 1.2 GB |
| 스왑 정책 | 동시 1 모델만, idle 5분 후 release | — |

`inferenceQueue.run()`이 모델 swap을 직렬화. 두 모델 동시 활성 금지.

## 배터리

| 시나리오 | 목표 |
|---|---|
| 30분 학습 세션 (Reading 위주, Gemma 2회 호출) | ≤ 8% 배터리 |
| 5분 스피킹 세션 (Whisper + Gemma 1회) | ≤ 2% 배터리 |
| 앱 백그라운드 1시간 (모델 unload 후) | ≤ 1% 배터리 |

연속 추론 5분 후 thermal throttle 발생 시 graceful 통보 (`thermal-throttle` 이벤트 → UI 토스트).

## 스토리지

| 항목 | 크기 |
|---|---|
| 앱 셸 (HTML + JS + CSS, gzipped) | ≤ 600 KB (PWA precache 대상) |
| 모델 (high tier) | ~2.2 GB |
| 모델 (low tier) | ~345 MB |
| localStorage (progress + settings) | ≤ 100 KB |
| IndexedDB (wllama internal cache) | 모델 크기와 동일 (별도 카운트 X) |

## 네트워크

- **앱 셸**: 첫 로드만 네트워크 필요. 이후 SW가 캐시.
- **모델**: 첫 다운로드만 네트워크. 재방문 시 CacheStorage hit.
- **이후 모든 추론**: 0 bytes 네트워크. 완전 오프라인 동작 보장.
- **manifest 갱신**: `checkVersion()`이 새 manifest 감지 시 사용자에게 재다운로드 옵션 제시.

## 회귀 임계값

다음 항목 중 하나라도 한계 초과 시 빌드 fail:
- 앱 셸 gzip > 700 KB
- TTI > 5s (Lighthouse 모바일 throttling)
- Gemma E2B init > 12s (cold), > 6s (warm)
- 추론 처리량 < 8 tok/s (mid 디바이스 시뮬)

## 측정 도구

| 도구 | 용도 |
|---|---|
| Lighthouse | TTI, FCP, gzip 크기 |
| `performance.measure()` | 모델 로드/추론 latency |
| `performance.memory.usedJSHeapSize` | 메모리 (Chrome only) |
| Capacitor Battery plugin | 실기 배터리 변화 |
| Android Studio Profiler / Xcode Instruments | RSS, thermal |
