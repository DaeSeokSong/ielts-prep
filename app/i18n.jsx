// app/i18n.jsx — ko/en translations for the unified app
const I18N = {
  // Tab bar
  home:        { ko:'홈',       en:'Home' },
  practice:    { ko:'연습장',    en:'Practice' },
  mock:        { ko:'모의고사',  en:'Mock' },
  speaking:    { ko:'스피킹',    en:'Speaking' },
  me:          { ko:'프로필',    en:'Me' },

  // Sections
  reading:     { ko:'리딩',      en:'Reading' },
  listening:   { ko:'리스닝',    en:'Listening' },
  writing:     { ko:'라이팅',    en:'Writing' },
  speaking_s:  { ko:'스피킹',    en:'Speaking' },

  // Common
  back:        { ko:'뒤로',      en:'Back' },
  next:        { ko:'다음',      en:'Next' },
  continue:    { ko:'계속',      en:'Continue' },
  start:       { ko:'시작',      en:'Start' },
  done:        { ko:'완료',      en:'Done' },
  close:       { ko:'닫기',      en:'Close' },
  submit:      { ko:'제출',      en:'Submit' },
  skip:        { ko:'건너뛰기',  en:'Skip' },
  save:        { ko:'저장',      en:'Save' },
  minutes:     { ko:'분',        en:'min' },
  minutes_l:   { ko:'분',        en:'minutes' },
  question:    { ko:'문제',      en:'Question' },
  questions:   { ko:'문제',      en:'Questions' },
  band:        { ko:'밴드',      en:'Band' },

  // Home
  greeting_m:  { ko:'좋은 아침, ',   en:'Good morning, ' },
  greeting_a:  { ko:'좋은 오후, ',   en:'Good afternoon, ' },
  todays_task: { ko:"오늘의 과제",  en:"Today's Task" },
  streak:      { ko:'일 연속',   en:'day streak' },
  daily_goal:  { ko:'오늘의 목표', en:'Daily goal' },
  continue_l:  { ko:'이어서 학습하기', en:'Continue learning' },
  weak_focus:  { ko:'약점 집중',   en:'Weak-area focus' },
  quick_rev:   { ko:'빠른 복습',   en:'Quick review' },
  predicted:   { ko:'예상 점수',   en:'Predicted score' },
  target:      { ko:'목표',        en:'Target' },
  current:     { ko:'현재',        en:'Current' },
  overall:     { ko:'종합',        en:'Overall' },
  mock_h:      { ko:'지난 모의고사', en:'Last mock test' },
  recommended: { ko:'추천',         en:'Recommended' },

  // Practice
  practice_t:  { ko:'연습장',      en:'Practice' },
  practice_s:  { ko:'원하는 영역을 선택해 문제 유형별로 연습하세요', en:'Pick a section to practice by question type' },
  question_ty: { ko:'문제 유형',   en:'Question types' },
  freq:        { ko:'빈도',        en:'Freq.' },
  vocab:       { ko:'단어장',      en:'Vocab' },
  roleplay:    { ko:'롤플레이',    en:'Roleplay' },
  shadow:      { ko:'쉐도잉',      en:'Shadowing' },

  // Mock
  mock_t:      { ko:'모의고사',     en:'Mock Tests' },
  mock_s:      { ko:'Cambridge 기출 및 AI 생성 모의고사', en:'Cambridge + AI-generated mocks' },
  taken:       { ko:'응시 완료',   en:'Taken' },
  not_taken:   { ko:'미응시',      en:'Not taken' },
  start_mock:  { ko:'시험 시작',   en:'Start test' },
  view_result: { ko:'결과 보기',   en:'View result' },

  // Speaking
  speak_t:     { ko:'스피킹',      en:'Speaking' },
  speak_s:     { ko:'AI 시험관·롤플레이·프리토킹',  en:'AI examiner · Roleplay · Free talk' },
  ai_exam:     { ko:'AI 모의 인터뷰',  en:'AI Mock Interview' },
  cue:         { ko:'Cue Card 연습', en:'Cue Card Practice' },
  daily_chall: { ko:'데일리 챌린지', en:'Daily Challenge' },
  pronounce:   { ko:'발음 연습',   en:'Pronunciation' },

  // Onboarding
  onboard_1_t: { ko:'목표 점수를 알려주세요', en:'Tell us your target score' },
  onboard_1_s: { ko:'학습 커리큘럼이 이에 맞춰 조정돼요', en:"We'll tune your curriculum to match" },
  onboard_2_t: { ko:'약한 영역은?',  en:'Which areas are weakest?' },
  onboard_2_s: { ko:'여러 개 선택 가능', en:'Select any that apply' },
  onboard_3_t: { ko:'언제까지 필요한가요?', en:'When do you need this by?' },
  onboard_4_t: { ko:'하루에 얼마나?',  en:'How much per day?' },
  diag_test:   { ko:'진단 테스트',   en:'Diagnostic test' },

  // Me
  me_t:        { ko:'내 정보',      en:'Profile' },
  adjust_diff: { ko:'난이도 조정',  en:'Adjust difficulty' },
  settings:    { ko:'설정',        en:'Settings' },
  notifications:{ ko:'알림',       en:'Notifications' },
  lang_setting:{ ko:'언어',        en:'Language' },

  // Adjust modal
  adj_title:   { ko:'점수 차이가 감지됐어요', en:'Score gap detected' },
  adj_sub:     { ko:'예상 점수와 모의고사 점수가 달라요. 난이도를 조정할까요?',
                 en:'Predicted ≠ actual mock score. Adjust difficulty?' },

  // Band descriptors
  band_needs:  { ko:'노력 필요',  en:'Needs work' },
  band_ok:     { ko:'양호',       en:'On track' },
  band_good:   { ko:'우수',       en:'Great' },
};

function _t(key) {
  const entry = I18N[key];
  if (!entry) return key;
  return entry[window.LANG] || entry.ko || key;
}
// Hook for re-rendering on lang change
function useT() {
  const [lang, setLangState] = React.useState(window.LANG || 'ko');
  React.useEffect(() => {
    const h = e => setLangState(e.detail);
    window.addEventListener('langchange', h);
    return () => window.removeEventListener('langchange', h);
  }, []);
  const setLang = (l) => {
    window.LANG = l;
    try { localStorage.setItem('ielts_lang', l); } catch(e){}
    window.dispatchEvent(new CustomEvent('langchange', { detail: l }));
  };
  return { t: _t, lang, setLang };
}

Object.assign(window, { I18N, _t, useT });
