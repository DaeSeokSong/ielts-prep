// Phase 0 Spike — verify @cantoo/capacitor-llama in web (wllama WASM) mode.
// Goal: model load → hello world → tok/s benchmark.

import { Llama as CapacitorLlama } from '@cantoo/capacitor-llama';

const $ = id => document.getElementById(id);
const log = (msg) => {
  const out = $('out');
  out.textContent += '\n' + msg;
  out.scrollTop = out.scrollHeight;
};

let CTX_ID = 1;
let loaded = false;

async function loadModel() {
  const url = $('model').value;
  $('stat-mem').textContent = 'Status: downloading…';
  $('stat-mem').className = 'stat';
  $('out').textContent = 'Downloading model from HuggingFace…';

  const t0 = performance.now();
  try {
    await CapacitorLlama.initContext({
      id: CTX_ID,
      model: url,
      n_ctx: 1024,
      n_batch: 512,
      n_threads: 4,
      readFromCache: true,
    });
    const ms = performance.now() - t0;
    $('stat-load').textContent = `Load: ${(ms / 1000).toFixed(1)}s`;
    $('stat-mem').innerHTML = '<span class="ok">Status: loaded ✓</span>';
    loaded = true;
    $('infer').disabled = false;
    $('bench').disabled = false;
    $('release').disabled = false;
    log(`✓ Model loaded in ${(ms / 1000).toFixed(1)}s`);
  } catch (e) {
    $('stat-mem').innerHTML = '<span class="err">Status: load failed</span>';
    log('✗ Load error: ' + (e.message || e));
    console.error(e);
  }
}

async function runHelloWorld() {
  if (!loaded) return;
  $('out').textContent = 'Generating…';
  let firstToken = null;
  let tokenCount = 0;
  const t0 = performance.now();

  const listener = await CapacitorLlama.addListener('onToken', (ev) => {
    if (firstToken === null) {
      firstToken = performance.now() - t0;
      $('stat-first').textContent = `First token: ${firstToken.toFixed(0)}ms`;
    }
    tokenCount++;
    $('out').textContent += ev.token;
  });

  try {
    const res = await CapacitorLlama.completion({
      id: CTX_ID,
      params: {
        prompt: 'You are an IELTS tutor. Generate one Reading TFNG question on environmental topic.\n\nQuestion:',
        n_predict: 80,
        temperature: 0.7,
        emit_partial_completion: true,
      },
    });
    const ms = performance.now() - t0;
    const tps = (tokenCount / (ms / 1000)).toFixed(1);
    $('stat-tps').textContent = `tok/s: ${tps}`;
    log(`\n✓ Generated ${tokenCount} tokens in ${(ms/1000).toFixed(1)}s (${tps} tok/s)`);
  } catch (e) {
    log('✗ Inference error: ' + (e.message || e));
    console.error(e);
  } finally {
    await listener.remove();
  }
}

async function bench() {
  if (!loaded) return;
  $('out').textContent = 'Benchmarking 50 tokens…\n';
  let count = 0;
  const t0 = performance.now();
  const listener = await CapacitorLlama.addListener('onToken', () => count++);
  try {
    await CapacitorLlama.completion({
      id: CTX_ID,
      params: {
        prompt: 'Once upon a time',
        n_predict: 50,
        temperature: 0.8,
        emit_partial_completion: true,
      },
    });
    const ms = performance.now() - t0;
    const tps = (count / (ms / 1000)).toFixed(2);
    $('stat-tps').textContent = `tok/s: ${tps}`;
    log(`Benchmark: ${count} tokens in ${(ms/1000).toFixed(2)}s = ${tps} tok/s`);
    log(tps >= 15 ? '✓ Mobile target ≥ 15 tok/s — likely PASS on flagship' : '⚠ Below 15 tok/s — mid-range mobile may struggle');
  } finally {
    await listener.remove();
  }
}

async function release() {
  if (!loaded) return;
  await CapacitorLlama.releaseContext({ id: CTX_ID });
  loaded = false;
  $('infer').disabled = true;
  $('bench').disabled = true;
  $('release').disabled = true;
  $('stat-mem').textContent = 'Status: released';
  log('✓ Context released');
}

$('load').addEventListener('click', loadModel);
$('infer').addEventListener('click', runHelloWorld);
$('bench').addEventListener('click', bench);
$('release').addEventListener('click', release);

log('Ready. Click "Load Model" to start.');
log('Note: First load fetches the GGUF (~270 MB to ~1.3 GB) — Wi-Fi recommended.');
log('Subsequent loads use IndexedDB cache.');
