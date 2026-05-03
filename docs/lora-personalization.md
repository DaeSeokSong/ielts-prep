# Personal LoRA Fine-Tuning Pipeline

사용자 학습 데이터를 모아 개인용 LoRA adapter를 학습하고, capacitor-llama 가 실시간으로 적용하는 설계. **Phase 9-⑨**의 인프라 가이드 — 즉시 구현 가능한 클라이언트 코드 + 클라우드 학습 파이프라인 청사진.

## 왜 LoRA 인가

- 기본 모델 (Gemma 4 E2B Q4) 3.1 GB는 그대로 두고
- 작은 어댑터 (50–80 MB) 만 추가로 다운로드
- 어댑터를 base 위에 얹으면 사용자 맞춤 응답
- llama.cpp 가 GGUF LoRA 직접 지원 — 추론 시 base + lora 조합

## 데이터 수집 (클라이언트)

```js
// src/lib/loraDataset.js (추후 추가)
const KEY = 'ielts_lora_corpus_v1';

export function recordCorrection({ original, corrected, kind, criterion }) {
  // kind: 'writing' | 'speaking'
  // criterion: 'TR' | 'CC' | 'LR' | 'GR' | 'FC' | 'PR'
  const arr = JSON.parse(localStorage.getItem(KEY) || '[]');
  arr.push({ original, corrected, kind, criterion, at: Date.now() });
  localStorage.setItem(KEY, JSON.stringify(arr.slice(-2000)));  // cap at 2000
}

export function exportTrainingJsonl() {
  const arr = JSON.parse(localStorage.getItem(KEY) || '[]');
  return arr.map(r => JSON.stringify({
    messages: [
      { role: 'user',      content: `Correct this Korean learner's English (${r.criterion}):\n${r.original}` },
      { role: 'assistant', content: r.corrected },
    ],
  })).join('\n');
}
```

수집 트리거 지점:
- Writing_Feedback에서 사용자가 첨삭을 "유용했어요" 표시 시 record
- Speaking session에서 transcript와 모델 추천 표현이 다를 때 record
- 사용자가 Vocab notebook에 직접 수정 입력한 경우 record

300건 누적되면 fine-tune 자격.

## 클라이언트 → 서버 업로드 (선택)

**완전 온디바이스 옵션 (추천)**: 데이터를 외부 전송 없이 사용자가 옵트인할 때만 업로드.

```js
// src/lib/loraTrainTrigger.js
export async function requestPersonalLora({ acceptedAt, lang }) {
  if (!isOptedIn()) throw new Error('User has not opted in');
  const jsonl = exportTrainingJsonl();
  const fd = new FormData();
  fd.append('corpus', new Blob([jsonl], { type: 'application/jsonl' }), 'corpus.jsonl');
  fd.append('user_token', getUserToken());          // anonymised UUID
  fd.append('base_model', 'gemma-4-e2b-it');
  fd.append('lang', lang);
  const r = await fetch('https://train.ielts-prep.app/lora/start', {
    method: 'POST', body: fd,
  });
  const { jobId } = await r.json();
  return jobId;
}

export async function checkLoraJob(jobId) {
  const r = await fetch(`https://train.ielts-prep.app/lora/status/${jobId}`);
  return r.json();   // { state, progress, downloadUrl?, sha256? }
}
```

## 클라우드 학습 파이프라인 (서버측 청사진)

`infra/lora-trainer/` (별도 레포):

```yaml
# Trigger: Cloud Run job listening for /lora/start POSTs
# Stack: PyTorch + PEFT + Unsloth (Gemma 4 LoRA support)
# Hardware: 1 × A10G GPU (24 GB) — sufficient for E2B + LoRA r=8
# Time: ~15 min per user corpus (300 examples × 3 epochs)
# Cost: ~$0.30 per training run @ AWS spot

steps:
  1. Validate corpus (jsonl schema, no PII leak)
  2. Tokenise with Gemma tokenizer
  3. Run unsloth.FastModel.from_pretrained → add LoRA r=8 adapters on q/k/v/o
  4. Train 3 epochs, lr=2e-4, batch=4
  5. Export adapter weights → convert to GGUF lora format
     unsloth → gguf-conversion script (published by ggml)
  6. Upload adapter.gguf to CDN, return signed URL + SHA-256
  7. Job state polled every 30s by client
```

## 클라이언트 적용

`@cantoo/capacitor-llama`은 `lora` 옵션 지원 — `initContext({ ..., lora: '/path/to/adapter.gguf', lora_scale: 1.0 })`.

```js
// src/lib/inference/llamaContext.js (확장)
let _activeLoraKey = null;

export async function ensureLoadedWithLora(modelKey, loraKey) {
  await ensureLoaded(modelKey);
  if (_activeLoraKey === loraKey) return _activeContext;

  const manifest = await loadManifest();
  const lora = manifest.loraAdapters?.find(l => l.key === loraKey);
  if (!lora) return _activeContext;

  // Re-init with LoRA attached
  await release();
  const id = _ctxId++;
  const info = await CapacitorLlama.initContext({
    id,
    model: getModelUrl(modelKey),
    lora: lora.url,
    lora_scale: lora.scale ?? 1.0,
    n_ctx: 2048,
    n_threads: 4,
    readFromCache: true,
  });
  _activeContext = { id, modelKey, loraKey, info, lastUsedAt: Date.now() };
  _activeLoraKey = loraKey;
  return _activeContext;
}
```

manifest 확장:
```json
{
  "loraAdapters": [
    { "key":"my-personal-v1", "url":"https://cdn.../adapter.gguf",
      "sizeBytes":58000000, "sha256":"...", "scale":1.0,
      "trainedAt":"2026-05-01", "examples":312 }
  ]
}
```

## UX

About 화면에 "개인 코치 학습" 새 카드:

```jsx
<div>
  <h3>{lang === 'ko' ? '개인 코치 학습' : 'Personal Coach'}</h3>
  <p>지금까지 첨삭 312건 수집. 200건이면 학습 가능.</p>
  <button onClick={requestPersonalLora}>
    {lang === 'ko' ? '학습 시작 (~15분)' : 'Start training (~15 min)'}
  </button>
  <p>학습 데이터: 영문 텍스트만. 음성/개인 정보는 전송하지 않습니다.</p>
</div>
```

학습 완료 후 manifest에 새 adapter 추가 → checkVersion()이 outdated 감지 → 사용자에게 다운로드 알림 → 자동 적용.

## 단계별 구현 일정

| 단계 | 클라이언트 | 서버 | 기간 |
|---|---|---|---|
| **0**: 데이터 수집만 (학습 X) | `loraDataset.js` 추가, 300건 모이면 알림 | — | 3일 |
| **1**: 클라우드 학습 인프라 | 옵트인 + upload UX | Cloud Run + GPU + Unsloth 스크립트 | 1-2주 |
| **2**: LoRA 적용 | `ensureLoadedWithLora` + manifest 확장 | adapter CDN 호스팅 | 3일 |
| **3**: A/B 테스트 | base vs base+lora 응답 비교 UI | — | 1주 |

## 비용 추산

- GPU (1× A10G spot @ AWS): ~$0.30/training run
- 모델 storage (GGUF adapter ~60MB × 사용자 수): ~$0.001/user/month (S3)
- 사용자 1만 명 / 월 1회 학습 가정: **월 ~$3,000** (충분히 합리적)

## 프라이버시

- 학습 데이터: 영문 텍스트 corrections만 (음성 X, 한국어 메모 X)
- 사용자 식별: 익명 UUID (이름/이메일 X)
- adapter 파일: 사용자 본인만 다운로드 (서명 URL, 1주 만료)
- 옵트인 필수 (체크박스 + 명시적 버튼)
- 학습 완료 후 corpus 즉시 삭제 (서버에 보관 X)

## TODO 체크리스트

- [ ] `src/lib/loraDataset.js` 클라이언트 데이터 수집
- [ ] Writing/Speaking 화면에 "유용했어요/수정 제안" 버튼
- [ ] 옵트인 동의 UX
- [ ] 클라우드 인프라 (Cloud Run + GPU)
- [ ] Unsloth 학습 스크립트
- [ ] llamaContext.js LoRA 로드 wrapper
- [ ] manifest.json `loraAdapters` 필드
- [ ] About 화면 "개인 코치" 카드
