// src/components/ModelDownloader.jsx — first-run model download UX
import React from 'react';
import { useT } from '../lib/i18n.jsx';
import { Icon } from './common.jsx';
import { loadManifest, downloadAll, getStatus, deleteAllModels, isAllReady, getRequiredModels, getRequiredTotalBytes } from '../lib/modelStore.js';
import { browserCapability, classifyTier, setTierOverride, getTierOverride, tierDescription, totalBytes } from '../lib/device.js';

function bytesToHuman(b) {
  if (b >= 1e9) return (b / 1e9).toFixed(2) + ' GB';
  if (b >= 1e6) return (b / 1e6).toFixed(0) + ' MB';
  if (b >= 1e3) return (b / 1e3).toFixed(0) + ' KB';
  return b + ' B';
}

export default function ModelDownloader({ onReady, onSkip }) {
  const { lang, t } = useT();
  const [manifest, setManifest] = React.useState(null);
  const [phase, setPhase] = React.useState('intro'); // intro | downloading | done | error
  const [agreeWifi, setAgreeWifi] = React.useState(false);
  const [agreeLicense, setAgreeLicense] = React.useState(false);
  const [perModel, setPerModel] = React.useState({});
  const [totalProgress, setTotalProgress] = React.useState({ loaded: 0, total: 0, ratio: 0 });
  const [err, setErr] = React.useState(null);
  const [tier, setTier] = React.useState(() => getTierOverride() || classifyTier());
  const [cap] = React.useState(() => browserCapability());
  const [selectedModels, setSelectedModels] = React.useState([]);
  const [online, setOnline] = React.useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [connectionType, setConnectionType] = React.useState(() => {
    const c = typeof navigator !== 'undefined' ? navigator.connection : null;
    return c ? (c.effectiveType || c.type) : null;
  });
  const abortRef = React.useRef(null);

  React.useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => {
      setOnline(false);
      if (abortRef.current) abortRef.current.abort();
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    const conn = navigator.connection;
    const onConnChange = () => setConnectionType(conn?.effectiveType || conn?.type);
    if (conn?.addEventListener) conn.addEventListener('change', onConnChange);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      if (conn?.removeEventListener) conn.removeEventListener('change', onConnChange);
    };
  }, []);

  const isCellular = connectionType && /^(2g|3g|4g|cellular)$/i.test(connectionType);

  React.useEffect(() => {
    loadManifest().then(setManifest).catch(e => setErr(e.message));
  }, []);

  React.useEffect(() => {
    getRequiredModels(tier).then(setSelectedModels).catch(() => {});
  }, [tier, manifest]);

  const handleTierChange = (newTier) => {
    setTier(newTier);
    setTierOverride(newTier === classifyTier() ? null : newTier);
  };

  const tierBytes = totalBytes(selectedModels);

  const startDownload = async () => {
    setPhase('downloading');
    setErr(null);
    abortRef.current = new AbortController();
    try {
      await downloadAll({
        tier,
        signal: abortRef.current.signal,
        onModel: ({ key, loaded, total }) => {
          setPerModel(prev => ({ ...prev, [key]: { loaded, total, ratio: total ? loaded/total : 0 } }));
        },
        onTotal: (p) => setTotalProgress(p),
      });
      setPhase('done');
      setTimeout(() => onReady?.(), 800);
    } catch (e) {
      setPhase('error');
      setErr(e.message);
      console.error(e);
    }
  };

  const cancel = () => {
    if (abortRef.current) abortRef.current.abort();
    setPhase('intro');
  };

  const reset = async () => {
    await deleteAllModels();
    setPerModel({});
    setTotalProgress({ loaded: 0, total: 0, ratio: 0 });
    setPhase('intro');
  };

  if (!manifest) {
    return <div style={{ padding: 40, color: 'var(--ink-3)', textAlign: 'center' }}>
      {lang === 'ko' ? '카탈로그 로드 중…' : 'Loading catalog…'}
    </div>;
  }

  const totalH = bytesToHuman(tierBytes || manifest.totalSizeBytes);
  const detectedTier = classifyTier();
  const tierInfo = tierDescription(tier, lang);

  return (
    <div style={{ flex: 1, overflow: 'auto', padding: '24px 20px 40px', maxHeight: '100vh' }}>
      <div style={{ fontSize: 38, marginBottom: 8 }}>📦</div>
      <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.5px', marginBottom: 6 }}>
        {lang === 'ko' ? '온디바이스 AI 준비' : 'Set up on-device AI'}
      </div>
      <div style={{ fontSize: 13, color: 'var(--ink-3)', lineHeight: 1.5, marginBottom: 18 }}>
        {lang === 'ko'
          ? '모든 채점·문제 생성·발음 평가가 기기 안에서 작동합니다. 처음 한 번 모델을 받으면 이후엔 인터넷 없이 사용 가능해요.'
          : 'All grading, generation, and pronunciation runs on your device. Download once, then no internet needed.'}
      </div>

      {/* Tier card */}
      <div style={{
        background: 'var(--surface-2)', borderRadius: 14, padding: 12, marginBottom: 12,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <div style={{ fontSize: 11, color: 'var(--ink-3)', fontWeight: 700,
                        textTransform: 'uppercase', letterSpacing: 1, flex: 1 }}>
            {lang === 'ko' ? '디바이스 등급' : 'Device tier'}
          </div>
          <span style={{ fontSize: 10, color: 'var(--ink-4)' }}>
            {cap.ramGB ? `${cap.ramGB} GB · ` : ''}{cap.cores ? `${cap.cores} cores` : ''}
          </span>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {['high', 'mid', 'low'].map(tk => {
            const isActive = tier === tk;
            const isAuto = tk === detectedTier;
            const info = tierDescription(tk, lang);
            return (
              <button key={tk} onClick={() => phase === 'intro' && handleTierChange(tk)}
                disabled={phase !== 'intro'}
                style={{
                  flex: 1, padding: '10px 6px', borderRadius: 10,
                  border: '1.5px solid ' + (isActive ? 'var(--listening)' : 'var(--line)'),
                  background: isActive ? 'var(--listening-soft)' : 'var(--surface)',
                  color: isActive ? 'var(--listening)' : 'var(--ink-2)',
                  fontFamily: 'inherit', fontSize: 11, fontWeight: 700,
                  cursor: phase === 'intro' ? 'pointer' : 'not-allowed',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
                }}>
                <span>{info.label}</span>
                {isAuto && <span style={{ fontSize: 8, opacity: 0.7 }}>{lang === 'ko' ? '자동' : 'auto'}</span>}
              </button>
            );
          })}
        </div>
        <div style={{ fontSize: 10, color: 'var(--ink-3)', marginTop: 8, lineHeight: 1.5 }}>
          {tierInfo.note}
        </div>
      </div>

      {/* Aggregate progress (model breakdown hidden — only tier visible above) */}
      <div style={{ display: phase === 'downloading' ? 'block' : 'none',
                    background: 'var(--surface-2)', borderRadius: 14, padding: 12, marginBottom: 14 }}>
        {(selectedModels.length ? selectedModels : manifest.models).map((m, i, arr) => {
          const status = getStatus(m.key);
          const prog = perModel[m.key];
          const isReady = status.state === 'ready';
          const isDownloading = phase === 'downloading' && prog && prog.ratio < 1;
          return (
            <div key={m.key} style={{
              padding: '10px 0',
              borderBottom: i < arr.length - 1 ? '1px solid var(--line)' : 'none',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: 8,
                  background: isReady ? 'var(--reading-soft)' : 'var(--surface-3)',
                  color: isReady ? 'var(--reading)' : 'var(--ink-3)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  {isReady ? Icon.check(16) : Icon.book(16)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>
                    {lang === 'ko' ? `AI 모델 ${i + 1}` : `AI Model ${i + 1}`}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 1 }}>
                    {isReady
                      ? (lang === 'ko' ? '설치 완료' : 'Installed')
                      : isDownloading
                      ? (lang === 'ko' ? '다운로드 중…' : 'Downloading…')
                      : (lang === 'ko' ? '대기 중' : 'Pending')}
                  </div>
                </div>
              </div>
              {isDownloading && (
                <div style={{ marginTop: 8, paddingLeft: 36 }}>
                  <div style={{ height: 4, background: 'var(--surface-3)', borderRadius: 2, overflow: 'hidden' }}>
                    <div style={{
                      width: (prog.ratio * 100) + '%', height: '100%',
                      background: 'var(--listening)', transition: 'width 0.2s',
                    }}/>
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--ink-3)', marginTop: 3 }}>
                    {(prog.ratio * 100).toFixed(0)}%
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Total + warning */}
      <div style={{ background: 'var(--warn-soft, #FEF3C7)', borderRadius: 12, padding: 12, marginBottom: 14, fontSize: 12, color: '#92400E', lineHeight: 1.5 }}>
        <b>{lang === 'ko' ? '총 다운로드' : 'Total download'}: {totalH}</b><br/>
        {lang === 'ko'
          ? '⚠ 데이터 요금이 발생할 수 있습니다. Wi-Fi 연결을 권장해요. 다운로드는 일시 중단해도 다음에 이어집니다.'
          : '⚠ Mobile data charges may apply. Wi-Fi recommended. Downloads resume if interrupted.'}
      </div>

      {/* Network status banner */}
      {!online && (
        <div style={{ background: 'var(--error-soft, #FEE2E2)', color: '#991B1B',
                      padding: 10, borderRadius: 8, fontSize: 12, marginBottom: 10, fontWeight: 600 }}>
          ⚠ {lang === 'ko' ? '오프라인 상태 — 인터넷에 연결한 후 다시 시도하세요'
                            : 'Offline — connect to the internet to download'}
        </div>
      )}
      {online && isCellular && (
        <div style={{ background: 'var(--warn-soft, #FEF3C7)', color: '#92400E',
                      padding: 10, borderRadius: 8, fontSize: 11, marginBottom: 10, fontWeight: 600 }}>
          📶 {lang === 'ko'
              ? `모바일 네트워크 감지됨 (${connectionType?.toUpperCase()}). Wi-Fi 사용을 강력히 권장합니다.`
              : `Cellular network (${connectionType?.toUpperCase()}). Wi-Fi strongly recommended.`}
        </div>
      )}

      {phase === 'intro' && (
        <>
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '8px 0', cursor: 'pointer' }}>
            <input type="checkbox" checked={agreeWifi} onChange={e => setAgreeWifi(e.target.checked)}
              style={{ marginTop: 3 }}/>
            <span style={{ fontSize: 12, lineHeight: 1.5 }}>
              {lang === 'ko'
                ? 'Wi-Fi 또는 충분한 데이터로 다운로드함에 동의합니다.'
                : 'I agree to download over Wi-Fi or with sufficient data.'}
            </span>
          </label>
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '8px 0 14px', cursor: 'pointer' }}>
            <input type="checkbox" checked={agreeLicense} onChange={e => setAgreeLicense(e.target.checked)}
              style={{ marginTop: 3 }}/>
            <span style={{ fontSize: 12, lineHeight: 1.5 }}>
              {lang === 'ko'
                ? <>오픈소스 AI 모델 라이선스에 동의하며, 자세한 내용은 설정 → 앱 정보에서 확인할 수 있습니다.</>
                : <>I accept the open-source AI model licenses. Details available in Settings → About.</>}
            </span>
          </label>

          {(() => {
            const blocked = !agreeWifi || !agreeLicense || !online;
            return (
              <button onClick={startDownload}
                disabled={blocked}
                style={{
                  width: '100%', padding: 14, border: 0, borderRadius: 12,
                  background: blocked ? 'var(--surface-3)' : 'var(--listening)',
                  color: blocked ? 'var(--ink-4)' : '#fff',
                  fontFamily: 'inherit', fontSize: 14, fontWeight: 700,
                  cursor: blocked ? 'not-allowed' : 'pointer',
                  marginBottom: 10,
                }}>
                {!online
                  ? (lang === 'ko' ? '오프라인 상태' : 'Offline')
                  : (lang === 'ko' ? '다운로드 시작' : 'Start download')}
              </button>
            );
          })()}
          {onSkip && (
            <button onClick={onSkip}
              style={{
                width: '100%', padding: 12, border: '1px solid var(--line)', borderRadius: 12,
                background: 'transparent', color: 'var(--ink-3)',
                fontFamily: 'inherit', fontSize: 12, fontWeight: 600, cursor: 'pointer',
              }}>
              {lang === 'ko' ? '나중에 (제한 모드로 시작)' : 'Skip (start in limited mode)'}
            </button>
          )}
        </>
      )}

      {phase === 'downloading' && (
        <>
          <div style={{ marginBottom: 10 }}>
            <div style={{ height: 8, background: 'var(--surface-2)', borderRadius: 4, overflow: 'hidden' }}>
              <div style={{
                width: (totalProgress.ratio * 100) + '%', height: '100%',
                background: 'linear-gradient(90deg, var(--listening), var(--writing))',
                transition: 'width 0.3s',
              }}/>
            </div>
            <div style={{ fontSize: 12, color: 'var(--ink-2)', marginTop: 4, fontWeight: 600 }}>
              {bytesToHuman(totalProgress.loaded)} / {bytesToHuman(totalProgress.total)}
              ({(totalProgress.ratio * 100).toFixed(0)}%)
            </div>
          </div>
          <button onClick={cancel} style={{
            width: '100%', padding: 11, border: '1px solid var(--line)', borderRadius: 12,
            background: 'transparent', color: 'var(--ink-3)',
            fontFamily: 'inherit', fontSize: 12, fontWeight: 600, cursor: 'pointer',
          }}>
            {lang === 'ko' ? '취소' : 'Cancel'}
          </button>
        </>
      )}

      {phase === 'done' && (
        <div style={{ textAlign: 'center', padding: '20px 0' }}>
          <div style={{ fontSize: 42, marginBottom: 6 }}>✅</div>
          <div style={{ fontSize: 16, fontWeight: 800 }}>
            {lang === 'ko' ? '준비 완료!' : 'Ready!'}
          </div>
        </div>
      )}

      {phase === 'error' && (
        <>
          <div style={{ background: 'var(--error-soft, #FEE2E2)', color: '#991B1B', padding: 12, borderRadius: 10, fontSize: 12, marginBottom: 12 }}>
            <b>{lang === 'ko' ? '다운로드 실패' : 'Download failed'}</b><br/>
            {err}
          </div>
          <button onClick={startDownload} style={{
            width: '100%', padding: 13, border: 0, borderRadius: 12,
            background: 'var(--listening)', color: '#fff',
            fontFamily: 'inherit', fontSize: 14, fontWeight: 700, cursor: 'pointer', marginBottom: 8,
          }}>
            {lang === 'ko' ? '다시 시도' : 'Retry'}
          </button>
          <button onClick={reset} style={{
            width: '100%', padding: 11, border: '1px solid var(--line)', borderRadius: 12,
            background: 'transparent', color: 'var(--ink-3)',
            fontFamily: 'inherit', fontSize: 12, fontWeight: 600, cursor: 'pointer',
          }}>
            {lang === 'ko' ? '캐시 초기화 후 재시도' : 'Reset cache & retry'}
          </button>
        </>
      )}
    </div>
  );
}
