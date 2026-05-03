// app/content.jsx — all IELTS content data
// Cambridge 1–19 index · Question types · Roleplay scenarios · Vocab · Mock sets

// ══════════════════════════════════════════════════════════════
// Cambridge Practice Tests — 전 버전 인덱스 (1~19)
// ══════════════════════════════════════════════════════════════
const CAMBRIDGE = Array.from({ length: 19 }, (_, i) => {
  const v = i + 1;
  return {
    id: 'cam' + v,
    version: v,
    title: 'Cambridge IELTS ' + v,
    year: 1996 + v,                  // rough
    tests: ['T1','T2','T3','T4'],    // 4 tests per book
    sections: ['listening','reading','writing','speaking'],
  };
});

// ══════════════════════════════════════════════════════════════
// Question Types — per section, with frequency analysis
// (frequency = # of Cambridge books where this type appeared, 1-19)
// ══════════════════════════════════════════════════════════════
const QTYPES = {
  reading: [
    { id:'tfng', ko:'True / False / Not Given', en:'True / False / Not Given',
      desc_ko:'진술의 진위를 지문과 대조', freq:19,
      ex:'Statements agree with info in text?', tips:'NG는 "언급 없음" 주의' },
    { id:'ynng', ko:'Yes / No / Not Given', en:'Yes / No / Not Given',
      desc_ko:'글쓴이의 주장/의견 대조', freq:17, tips:'T/F와 다름 — 주관적 진술' },
    { id:'matching_head', ko:'Matching Headings', en:'Matching Headings',
      desc_ko:'단락별 주제 매칭', freq:18, tips:'첫/마지막 문장 집중' },
    { id:'matching_info', ko:'Matching Information', en:'Matching Information',
      desc_ko:'정보가 있는 단락 찾기', freq:16 },
    { id:'matching_feat', ko:'Matching Features', en:'Matching Features',
      desc_ko:'사람·장소·연구에 특징 매칭', freq:14 },
    { id:'matching_sent', ko:'Matching Sentence Endings', en:'Matching Sentence Endings',
      desc_ko:'문장 끝 맞추기', freq:12 },
    { id:'mcq', ko:'Multiple Choice', en:'Multiple Choice',
      desc_ko:'4지선다 (단일/복수)', freq:19 },
    { id:'sent_comp', ko:'Sentence Completion', en:'Sentence Completion',
      desc_ko:'문장 빈칸 채우기 (단어 제한)', freq:15 },
    { id:'summ_comp', ko:'Summary Completion', en:'Summary Completion',
      desc_ko:'요약문 빈칸', freq:18 },
    { id:'note_comp', ko:'Note / Table Completion', en:'Note/Table Completion',
      desc_ko:'노트·표 빈칸', freq:13 },
    { id:'diag_lab', ko:'Diagram Label Completion', en:'Diagram Labelling',
      desc_ko:'도표 라벨링', freq:9 },
    { id:'short_ans', ko:'Short-answer Questions', en:'Short-answer',
      desc_ko:'단답형', freq:11 },
  ],
  listening: [
    { id:'form_comp', ko:'Form Completion', en:'Form Completion',
      desc_ko:'신청서·양식 빈칸', freq:19, tips:'Part 1 빈출 — 숫자·이름 철자' },
    { id:'note_comp', ko:'Note Completion', en:'Note Completion',
      desc_ko:'노트 필기 빈칸', freq:19 },
    { id:'table_comp', ko:'Table Completion', en:'Table Completion',
      desc_ko:'표 빈칸', freq:17 },
    { id:'sent_comp', ko:'Sentence Completion', en:'Sentence Completion',
      desc_ko:'문장 빈칸', freq:16 },
    { id:'mcq', ko:'Multiple Choice', en:'Multiple Choice',
      desc_ko:'3~4지선다', freq:19 },
    { id:'matching', ko:'Matching', en:'Matching',
      desc_ko:'항목-옵션 매칭', freq:18 },
    { id:'plan_map', ko:'Plan / Map / Diagram Labelling', en:'Map/Plan Labelling',
      desc_ko:'지도·평면도 라벨링', freq:15, tips:'Part 2 빈출 — 방향 어휘' },
    { id:'flow_chart', ko:'Flow-chart Completion', en:'Flow-chart Completion',
      desc_ko:'순서도 빈칸', freq:8 },
    { id:'short_ans', ko:'Short-answer Questions', en:'Short-answer',
      desc_ko:'단답형', freq:10 },
  ],
  writing: [
    { id:'t1_line', ko:'Task 1 · 선 그래프', en:'Task 1 · Line Graph',
      desc_ko:'추세·변화 묘사', freq:19 },
    { id:'t1_bar', ko:'Task 1 · 막대 그래프', en:'Task 1 · Bar Chart',
      desc_ko:'비교·대조 묘사', freq:19 },
    { id:'t1_pie', ko:'Task 1 · 파이 차트', en:'Task 1 · Pie Chart',
      desc_ko:'비율·구성 묘사', freq:16 },
    { id:'t1_table', ko:'Task 1 · 표', en:'Task 1 · Table',
      desc_ko:'다중 데이터 비교', freq:14 },
    { id:'t1_mixed', ko:'Task 1 · 복합', en:'Task 1 · Mixed',
      desc_ko:'그래프 2개 이상', freq:12 },
    { id:'t1_proc', ko:'Task 1 · 프로세스', en:'Task 1 · Process Diagram',
      desc_ko:'과정·순서 묘사 (수동태)', freq:10 },
    { id:'t1_map', ko:'Task 1 · 지도', en:'Task 1 · Map',
      desc_ko:'변화 전후 비교', freq:8 },
    { id:'t2_opinion', ko:'Task 2 · Opinion', en:'Task 2 · Opinion',
      desc_ko:'동의/반대 에세이', freq:19 },
    { id:'t2_discuss', ko:'Task 2 · Discussion', en:'Task 2 · Discussion',
      desc_ko:'양측 의견 + 본인 의견', freq:18 },
    { id:'t2_problem', ko:'Task 2 · Problem/Solution', en:'Task 2 · Problem/Solution',
      desc_ko:'문제점·해결책', freq:15 },
    { id:'t2_adv', ko:'Task 2 · Advantages/Disadvantages', en:'Task 2 · Adv/Disadv',
      desc_ko:'장·단점', freq:16 },
    { id:'t2_two', ko:'Task 2 · Two-part Question', en:'Task 2 · Two-part',
      desc_ko:'두 질문 답하기', freq:14 },
  ],
  speaking: [
    { id:'p1', ko:'Part 1 · 친숙한 주제', en:'Part 1 · Familiar Topics',
      desc_ko:'자기소개, 일상 (4-5분)', freq:19 },
    { id:'p2', ko:'Part 2 · Cue Card', en:'Part 2 · Long Turn',
      desc_ko:'1분 준비, 2분 발표', freq:19 },
    { id:'p3', ko:'Part 3 · 심화 토론', en:'Part 3 · Discussion',
      desc_ko:'추상적 주제 (4-5분)', freq:19 },
  ],
};

// ══════════════════════════════════════════════════════════════
// Roleplay Scenarios — 10개 카테고리
// ══════════════════════════════════════════════════════════════
const ROLEPLAYS = [
  { id:'travel', ko:'여행', en:'Travel', emoji:'✈️',
    subs:['공항 체크인','호텔 예약 문의','길 묻기','여행자 보험 클레임'],
    level:'B1' },
  { id:'interview', ko:'면접', en:'Job Interview', emoji:'💼',
    subs:['자기소개 면접','경력직 면접','영어 강점/약점 토크','임금 협상'],
    level:'B2' },
  { id:'hospital', ko:'병원·약국', en:'Hospital & Pharmacy', emoji:'🏥',
    subs:['증상 설명','예약 잡기','처방전 받기','보험 확인'],
    level:'B1' },
  { id:'housing', ko:'집 구하기', en:'House Hunting', emoji:'🏠',
    subs:['부동산 중개인 통화','아파트 투어','계약 조건 질문','룸메이트 인터뷰'],
    level:'B2' },
  { id:'meet_new', ko:'처음 만남', en:'Meeting Someone New', emoji:'👋',
    subs:['파티에서 스몰토크','컨퍼런스 인사','이웃 인사','온라인 데이팅 첫 만남'],
    level:'A2' },
  { id:'shopping', ko:'쇼핑', en:'Shopping', emoji:'🛍️',
    subs:['환불·교환','가격 흥정','제품 상담','카드 결제 문제'],
    level:'A2' },
  // 추가 4개
  { id:'school', ko:'학교 생활', en:'School Life', emoji:'🎓',
    subs:['교수님과 성적 상담','그룹 프로젝트 회의','강의 중 질문','과제 마감 연장 요청'],
    level:'B2' },
  { id:'work', ko:'직장 생활', en:'Workplace', emoji:'🏢',
    subs:['상사와 1:1 미팅','동료와 업무 분담','회의 발표','갈등 중재'],
    level:'B2' },
  { id:'dating', ko:'데이트·연애', en:'Dating', emoji:'💕',
    subs:['첫 데이트 대화','관계 상태 정의','이별 대화','장거리 연애 조율'],
    level:'B1' },
  { id:'friends', ko:'친구와 대화', en:'Conversations with Friends', emoji:'☕',
    subs:['주말 계획 짜기','고민 상담 듣기','오랜만에 안부','사과하기'],
    level:'A2' },
];

// ══════════════════════════════════════════════════════════════
// Vocab — 빈출 기출 어휘 (카테고리별)
// ══════════════════════════════════════════════════════════════
const VOCAB_CATS = [
  { id:'env', ko:'환경·기후', en:'Environment', count: 127, freq:19 },
  { id:'edu', ko:'교육', en:'Education', count: 98, freq:19 },
  { id:'tech', ko:'기술·인터넷', en:'Technology', count: 84, freq:18 },
  { id:'work', ko:'직업·노동', en:'Work & Career', count: 73, freq:17 },
  { id:'health', ko:'건강·의학', en:'Health', count: 91, freq:17 },
  { id:'urban', ko:'도시·주거', en:'Urban & Housing', count: 56, freq:16 },
  { id:'trans', ko:'교통', en:'Transport', count: 48, freq:15 },
  { id:'media', ko:'미디어·광고', en:'Media & Advertising', count: 62, freq:15 },
  { id:'culture', ko:'문화·예술', en:'Culture & Arts', count: 71, freq:14 },
  { id:'global', ko:'세계화·이민', en:'Globalisation', count: 44, freq:13 },
];

// Sample words for detail screen
const VOCAB_SAMPLE = [
  { w:'sustainable', pos:'adj', mean_ko:'지속 가능한', cat:'env',
    ex:'We need more sustainable energy sources.', level:7.0, mastered:true },
  { w:'emissions', pos:'n.', mean_ko:'배출(물)', cat:'env',
    ex:'Carbon emissions rose by 3% last year.', level:7.5, mastered:true },
  { w:'biodiversity', pos:'n.', mean_ko:'생물 다양성', cat:'env',
    ex:'Deforestation threatens biodiversity.', level:8.0, mastered:false },
  { w:'curriculum', pos:'n.', mean_ko:'교과 과정', cat:'edu',
    ex:'The school revised its curriculum.', level:6.5, mastered:true },
  { w:'tuition', pos:'n.', mean_ko:'수업·등록금', cat:'edu',
    ex:'Tuition fees have doubled.', level:6.0, mastered:false },
  { w:'mitigate', pos:'v.', mean_ko:'완화하다', cat:'env',
    ex:'Measures to mitigate climate change.', level:7.5, mastered:false },
];

// ══════════════════════════════════════════════════════════════
// Mock Test Sets — 사용자 풀 수 있는 세트
// ══════════════════════════════════════════════════════════════
const MOCK_SETS = [
  { id:'cam19_t1', source:'Cam 19', title:'Cambridge 19 · Test 1',
    taken:true, score:6.5, date:'2026.04.02', duration:165 },
  { id:'cam19_t2', source:'Cam 19', title:'Cambridge 19 · Test 2',
    taken:true, score:7.0, date:'2026.04.09', duration:165 },
  { id:'cam18_t1', source:'Cam 18', title:'Cambridge 18 · Test 1',
    taken:false, recommended:true, duration:165 },
  { id:'cam17_t3', source:'Cam 17', title:'Cambridge 17 · Test 3',
    taken:false, duration:165 },
  { id:'ai_mock1', source:'AI 생성', title:'AI Mock · 환경 테마',
    taken:false, duration:165, ai:true },
  { id:'ai_mock2', source:'AI 생성', title:'AI Mock · 기술 테마',
    taken:false, duration:165, ai:true },
];

// ══════════════════════════════════════════════════════════════
// User profile (prototype state)
// ══════════════════════════════════════════════════════════════
const USER = {
  name: '지우',
  targetOverall: 7.0,
  targets: { listening: 7.5, reading: 7.5, writing: 6.5, speaking: 6.5 },
  predicted: { listening: 7.0, reading: 7.5, writing: 5.5, speaking: 6.0 },
  lastMock: { listening: 6.5, reading: 7.5, writing: 6.0, speaking: 7.0, overall: 6.5 },
  weaknesses: ['writing', 'speaking'],
  streak: 23,
  xp: 1840,
  dailyGoal: 30,  // min
  doneToday: 18,
};

// Sample Reading passage (real IELTS style)
const SAMPLE_PASSAGE = {
  title: 'The History of Glass',
  source: 'Cambridge 15, Test 2',
  words: 812,
  paras: [
    { id:'A', text:'From our earliest origins, man has been making use of glass. Historians have discovered that a type of natural glass – obsidian – formed in places such as the mouth of a volcano as a result of the intense heat of an eruption melting sand was first used as tips for spears. Archaeologists have even found evidence of man-made glass which dates back to 4000 BC; this took the form of glazes used for coating stone beads.' },
    { id:'B', text:'The glass making industry was now at its peak, with glassmakers producing an enormous array of glass products – from stained glass windows for churches, to elaborate drinking vessels, windows and mirrors. In 1675, English glassmaker George Ravenscroft invented lead crystal glass by adding lead oxide to Venetian glass.' },
    { id:'C', text:'Up until the First World War, Britain continued to import the majority of the glass it required. However, when hostilities broke out, it became apparent to the British government that glass was not being produced in large enough quantities in the United Kingdom.' },
    { id:'D', text:'Today, glass making is big business. Glass is used extensively in homes, offices, shops and all means of transport. Most of the glass used in the modern world is a type known as float glass.' },
  ],
};

// Sample TFNG questions for the passage
const SAMPLE_TFNG = [
  { n:1, stmt:'Obsidian is a type of natural glass.', ans:'TRUE' },
  { n:2, stmt:'The majority of early glass was used for drinking vessels.', ans:'FALSE' },
  { n:3, stmt:'George Ravenscroft patented his lead crystal glass formula.', ans:'NOT GIVEN' },
  { n:4, stmt:'During WWI, Britain produced enough glass for its own needs.', ans:'FALSE' },
];

// ══════════════════════════════════════════════════════════════
// Runner samples — AI-generated practice questions (Cambridge style, NOT verbatim)
// Each entry: { inputType, passage?, transcript?, items, opts?, triad? }
// inputType: triad | mc4 | match | blank | short
// ══════════════════════════════════════════════════════════════

// Common reading passage used across reading types (AI-generated, not Cambridge text)
const RUNNER_PASSAGE_R = {
  title: 'The Rise of Urban Vertical Farms',
  paras: [
    { id:'A', text:'In response to growing food security concerns, vertical farming has emerged as a viable agricultural alternative in densely populated cities. Unlike traditional farms, vertical farms stack growing trays in climate-controlled buildings, using LED lighting that mimics specific portions of the solar spectrum.' },
    { id:'B', text:'Dr. Emiko Tanaka, a horticulture researcher at the Tokyo Institute of Technology, argues that vertical farms can produce up to ninety times more yield per square metre than conventional outdoor farming, while consuming only five percent of the water.' },
    { id:'C', text:'However, critics like economist Marcus Reilly point out that the energy costs of indoor lighting often offset the environmental gains. He estimates that without renewable power, a typical vertical farm emits more carbon per kilogram of lettuce than imports from Spain.' },
    { id:'D', text:'A breakthrough came in 2024 when Singaporean engineer Wei Chen developed a translucent rooftop concentrator that channels natural sunlight into stacked grow trays via fibre-optic bundles, reducing electrical lighting needs by sixty percent.' },
    { id:'E', text:'Despite progress, regulatory frameworks remain inconsistent. Several European cities still classify vertical farms as industrial facilities, subjecting them to higher property taxes than traditional farms — a barrier that has slowed adoption in Germany and France.' },
  ],
};

const RUNNER_TRANSCRIPT_L = {
  title: 'Course Enrolment — Conversation',
  text: 'Adviser: Good morning. How can I help you today?\nStudent: Hi, I\'d like to register for the summer photography workshop.\nAdviser: Of course. Can I have your name?\nStudent: It\'s Lina Park — that\'s P-A-R-K.\nAdviser: And your student number?\nStudent: 487-2019.\nAdviser: The workshop runs every Tuesday from 6 PM to 8 PM in Studio Three. The fee is £85.\nStudent: Do I need to bring my own camera?\nAdviser: A DSLR is recommended, but the studio provides Nikon D7500 bodies if you don\'t have one.',
};

const RUNNER_SAMPLES = {
  // ─── Reading: 9 missing types ───
  reading_ynng: {
    inputType: 'triad',
    triad: ['YES', 'NO', 'NOT GIVEN'],
    passage: RUNNER_PASSAGE_R,
    items: [
      { n:1, stmt:'The writer believes vertical farms are environmentally superior in all circumstances.', correct:'NO' },
      { n:2, stmt:'Dr. Tanaka considers vertical farming more efficient than outdoor farming.', correct:'YES' },
      { n:3, stmt:'Marcus Reilly is more qualified than Dr. Tanaka.', correct:'NOT GIVEN' },
      { n:4, stmt:'The 2024 breakthrough has eliminated the need for electrical lighting entirely.', correct:'NO' },
    ],
  },
  reading_matching_info: {
    inputType: 'match',
    passage: RUNNER_PASSAGE_R,
    opts: ['A','B','C','D','E'],
    items: [
      { n:1, stmt:'a comparison of carbon emissions to imported produce', correct:'C' },
      { n:2, stmt:'a description of how artificial light replicates sunlight', correct:'A' },
      { n:3, stmt:'an example of legal classification affecting business cost', correct:'E' },
      { n:4, stmt:'a numerical comparison of water consumption', correct:'B' },
    ],
  },
  reading_matching_feat: {
    inputType: 'match',
    passage: RUNNER_PASSAGE_R,
    opts: ['Tanaka','Reilly','Chen'],
    items: [
      { n:1, stmt:'criticised the carbon footprint of indoor lighting', correct:'Reilly' },
      { n:2, stmt:'engineered a way to use natural light indoors', correct:'Chen' },
      { n:3, stmt:'compared yield per unit area', correct:'Tanaka' },
    ],
  },
  reading_matching_sent: {
    inputType: 'match',
    passage: RUNNER_PASSAGE_R,
    opts: [
      'A. requires significant electricity unless renewable sources are used.',
      'B. has been faster in Asia than in Europe.',
      'C. produces dramatically higher yields than outdoor farming.',
      'D. uses fibre-optic technology to channel sunlight.',
      'E. is governed by inconsistent property tax rules.',
    ],
    items: [
      { n:1, stmt:'According to Tanaka, vertical farming', correct:'C' },
      { n:2, stmt:'According to Reilly, indoor cultivation', correct:'A' },
      { n:3, stmt:'Chen\'s 2024 invention', correct:'D' },
      { n:4, stmt:'Adoption of vertical farming in Europe', correct:'E' },
    ],
  },
  reading_mcq: {
    inputType: 'mc4',
    passage: RUNNER_PASSAGE_R,
    items: [
      { n:1, q:'What is the writer\'s primary purpose in paragraph A?',
        opts:['To criticise traditional farming','To introduce vertical farming','To compare LED brands','To discuss food prices'],
        correct:1 },
      { n:2, q:'Tanaka\'s claim about water use is that vertical farms consume',
        opts:['the same as conventional farms','five percent of conventional farms','ninety percent of conventional farms','twice as much as conventional farms'],
        correct:1 },
      { n:3, q:'Why does Reilly criticise vertical farms?',
        opts:['Their lettuce tastes worse','Their lighting energy raises emissions','They are too small','Imports are cheaper'],
        correct:1 },
      { n:4, q:'What does Chen\'s invention reduce?',
        opts:['Property tax','Construction time','Electrical lighting need','Water use'],
        correct:2 },
    ],
  },
  reading_sent_comp: {
    inputType: 'blank',
    note: 'NO MORE THAN TWO WORDS from the passage.',
    passage: RUNNER_PASSAGE_R,
    items: [
      { n:1, prompt:'Vertical farms use specialised LED ___ that imitate sunlight.', correct:'lighting' },
      { n:2, prompt:'Tanaka claims yields can be up to ninety times higher per ___.', correct:'square metre' },
      { n:3, prompt:'Chen channels natural sunlight using ___ bundles.', correct:'fibre-optic' },
      { n:4, prompt:'In several European cities, vertical farms are classified as ___ facilities.', correct:'industrial' },
    ],
  },
  reading_note_comp: {
    inputType: 'blank',
    note: 'ONE WORD ONLY from the passage.',
    passage: RUNNER_PASSAGE_R,
    items: [
      { n:1, prompt:'Vertical farming responds to growing food ___ concerns.', correct:'security' },
      { n:2, prompt:'Without renewable power, a typical farm produces more ___ per kilogram.', correct:'carbon' },
      { n:3, prompt:'Adoption has been slowed in Germany and ___.', correct:'France' },
    ],
  },
  reading_diag_lab: {
    inputType: 'blank',
    note: 'Label the diagram. NO MORE THAN TWO WORDS.',
    passage: RUNNER_PASSAGE_R,
    items: [
      { n:1, prompt:'Top of the building: ___ rooftop concentrator', correct:'translucent' },
      { n:2, prompt:'Light path: ___ bundles', correct:'fibre-optic' },
      { n:3, prompt:'Bottom: stacked ___ trays', correct:'grow' },
    ],
  },
  reading_short_ans: {
    inputType: 'short',
    note: 'NO MORE THAN THREE WORDS.',
    passage: RUNNER_PASSAGE_R,
    items: [
      { n:1, q:'Which institution employs Dr. Tanaka?', correct:'Tokyo Institute of Technology' },
      { n:2, q:'What year did Chen develop his concentrator?', correct:'2024' },
      { n:3, q:'Which two countries are mentioned as slow adopters?', correct:'Germany and France' },
    ],
  },

  // ─── Listening: 7 missing types ───
  listening_note_comp: {
    inputType: 'blank',
    note: 'NO MORE THAN TWO WORDS AND/OR A NUMBER.',
    transcript: RUNNER_TRANSCRIPT_L,
    items: [
      { n:1, prompt:'Workshop: ___ Workshop', correct:'photography' },
      { n:2, prompt:'Day: ___', correct:'Tuesday' },
      { n:3, prompt:'Time: 6 PM – ___ PM', correct:'8' },
      { n:4, prompt:'Location: Studio ___', correct:'Three' },
    ],
  },
  listening_table_comp: {
    inputType: 'blank',
    note: 'ONE WORD ONLY OR A NUMBER.',
    transcript: RUNNER_TRANSCRIPT_L,
    items: [
      { n:1, prompt:'Student name: ___ Park', correct:'Lina' },
      { n:2, prompt:'Student number: ___', correct:'487-2019' },
      { n:3, prompt:'Fee: £___', correct:'85' },
      { n:4, prompt:'Provided camera: Nikon ___', correct:'D7500' },
    ],
  },
  listening_sent_comp: {
    inputType: 'blank',
    note: 'NO MORE THAN TWO WORDS.',
    transcript: RUNNER_TRANSCRIPT_L,
    items: [
      { n:1, prompt:'The student wants to register for the ___ workshop.', correct:'photography' },
      { n:2, prompt:'A ___ camera is recommended.', correct:'DSLR' },
    ],
  },
  listening_mcq: {
    inputType: 'mc4',
    transcript: RUNNER_TRANSCRIPT_L,
    items: [
      { n:1, q:'When does the workshop run?',
        opts:['Mondays 6–8 PM','Tuesdays 6–8 PM','Tuesdays 8–10 PM','Wednesdays 6–8 PM'],
        correct:1 },
      { n:2, q:'How much does the workshop cost?',
        opts:['£75','£80','£85','£95'], correct:2 },
      { n:3, q:'What does the studio provide if students lack a camera?',
        opts:['Nikon D7500','Canon EOS','Sony Alpha','No equipment'], correct:0 },
    ],
  },
  listening_matching: {
    inputType: 'match',
    transcript: RUNNER_TRANSCRIPT_L,
    opts: ['A. Provided by studio', 'B. Brought by student', 'C. Optional purchase'],
    items: [
      { n:1, stmt:'DSLR camera body', correct:'A' },
      { n:2, stmt:'Memory card', correct:'B' },
      { n:3, stmt:'Tripod', correct:'C' },
    ],
  },
  listening_flow_chart: {
    inputType: 'blank',
    note: 'ONE WORD ONLY.',
    transcript: RUNNER_TRANSCRIPT_L,
    items: [
      { n:1, prompt:'Step 1: Provide ___', correct:'name' },
      { n:2, prompt:'Step 2: Provide student ___', correct:'number' },
      { n:3, prompt:'Step 3: Pay the ___', correct:'fee' },
    ],
  },
  listening_short_ans: {
    inputType: 'short',
    note: 'NO MORE THAN THREE WORDS.',
    transcript: RUNNER_TRANSCRIPT_L,
    items: [
      { n:1, q:'How does the student spell her surname?', correct:'P-A-R-K' },
      { n:2, q:'In which studio is the workshop held?', correct:'Studio Three' },
    ],
  },
};

Object.assign(window, {
  CAMBRIDGE, QTYPES, ROLEPLAYS, VOCAB_CATS, VOCAB_SAMPLE, MOCK_SETS, USER,
  SAMPLE_PASSAGE, SAMPLE_TFNG,
  RUNNER_PASSAGE_R, RUNNER_TRANSCRIPT_L, RUNNER_SAMPLES,
});
