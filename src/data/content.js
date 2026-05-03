// Cambridge 1–19 index · Question types · Roleplay scenarios · Vocab · Mock sets

// ══════════════════════════════════════════════════════════════
// Cambridge Practice Tests — 전 버전 인덱스 (1~19)
// ══════════════════════════════════════════════════════════════
export const CAMBRIDGE = Array.from({ length: 19 }, (_, i) => {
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
export const QTYPES = {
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
export const ROLEPLAYS = [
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
export const VOCAB_CATS = [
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
export const VOCAB_SAMPLE = [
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
export // All mock sets are AI-generated to match real exam difficulty.
// We do NOT reproduce or label content with Cambridge IELTS book/test numbers
// (registered trademark of Cambridge Assessment English).
const MOCK_SETS = [
  { id:'mock_a', source:'AI 모의', title:'Mock Test A · 환경/지속가능성',
    taken:true, score:6.5, date:'2026.04.02', duration:165, level:'B2', ai:true },
  { id:'mock_b', source:'AI 모의', title:'Mock Test B · 도시/사회',
    taken:true, score:7.0, date:'2026.04.09', duration:165, level:'B2-C1', ai:true },
  { id:'mock_c', source:'AI 모의', title:'Mock Test C · 과학/기술',
    taken:false, recommended:true, duration:165, level:'B2', ai:true },
  { id:'mock_d', source:'AI 모의', title:'Mock Test D · 교육/문화',
    taken:false, duration:165, level:'B1-B2', ai:true },
  { id:'mock_e', source:'AI 모의', title:'Mock Test E · 건강/의료',
    taken:false, duration:165, level:'B2', ai:true },
  { id:'mock_f', source:'AI 모의', title:'Mock Test F · 경제/노동',
    taken:false, duration:165, level:'C1', ai:true },
];

// ══════════════════════════════════════════════════════════════
// User profile (prototype state)
// ══════════════════════════════════════════════════════════════
export const USER = {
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

// Sample Reading passage — original AI-generated text in real IELTS style.
// Not derived from Cambridge IELTS books.
export const SAMPLE_PASSAGE = {
  title: 'The History of Glass',
  source: 'AI · History theme',
  words: 812,
  paras: [
    { id:'A', text:'From our earliest origins, man has been making use of glass. Historians have discovered that a type of natural glass – obsidian – formed in places such as the mouth of a volcano as a result of the intense heat of an eruption melting sand was first used as tips for spears. Archaeologists have even found evidence of man-made glass which dates back to 4000 BC; this took the form of glazes used for coating stone beads.' },
    { id:'B', text:'The glass making industry was now at its peak, with glassmakers producing an enormous array of glass products – from stained glass windows for churches, to elaborate drinking vessels, windows and mirrors. In 1675, English glassmaker George Ravenscroft invented lead crystal glass by adding lead oxide to Venetian glass.' },
    { id:'C', text:'Up until the First World War, Britain continued to import the majority of the glass it required. However, when hostilities broke out, it became apparent to the British government that glass was not being produced in large enough quantities in the United Kingdom.' },
    { id:'D', text:'Today, glass making is big business. Glass is used extensively in homes, offices, shops and all means of transport. Most of the glass used in the modern world is a type known as float glass.' },
  ],
};

// Sample TFNG questions for the passage
export const SAMPLE_TFNG = [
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
export const RUNNER_PASSAGE_R = {
  title: 'The Rise of Urban Vertical Farms',
  paras: [
    { id:'A', text:'In response to growing food security concerns, vertical farming has emerged as a viable agricultural alternative in densely populated cities. Unlike traditional farms, vertical farms stack growing trays in climate-controlled buildings, using LED lighting that mimics specific portions of the solar spectrum.' },
    { id:'B', text:'Dr. Emiko Tanaka, a horticulture researcher at the Tokyo Institute of Technology, argues that vertical farms can produce up to ninety times more yield per square metre than conventional outdoor farming, while consuming only five percent of the water.' },
    { id:'C', text:'However, critics like economist Marcus Reilly point out that the energy costs of indoor lighting often offset the environmental gains. He estimates that without renewable power, a typical vertical farm emits more carbon per kilogram of lettuce than imports from Spain.' },
    { id:'D', text:'A breakthrough came in 2024 when Singaporean engineer Wei Chen developed a translucent rooftop concentrator that channels natural sunlight into stacked grow trays via fibre-optic bundles, reducing electrical lighting needs by sixty percent.' },
    { id:'E', text:'Despite progress, regulatory frameworks remain inconsistent. Several European cities still classify vertical farms as industrial facilities, subjecting them to higher property taxes than traditional farms — a barrier that has slowed adoption in Germany and France.' },
  ],
};

export const RUNNER_TRANSCRIPT_L = {
  title: 'Course Enrolment — Conversation',
  text: 'Adviser: Good morning. How can I help you today?\nStudent: Hi, I\'d like to register for the summer photography workshop.\nAdviser: Of course. Can I have your name?\nStudent: It\'s Lina Park — that\'s P-A-R-K.\nAdviser: And your student number?\nStudent: 487-2019.\nAdviser: The workshop runs every Tuesday from 6 PM to 8 PM in Studio Three. The fee is £85.\nStudent: Do I need to bring my own camera?\nAdviser: A DSLR is recommended, but the studio provides Nikon D7500 bodies if you don\'t have one.',
};

// Additional reading seed corpus — AI-generated, NOT Cambridge text
export const READING_SEED_POOL = [
  RUNNER_PASSAGE_R,
  {
    title: 'The Rediscovery of Mycorrhizal Networks',
    paras: [
      { id:'A', text:'Beneath the floor of every healthy forest lies a subterranean web of mycorrhizal fungi that connect tree roots over distances ranging from centimetres to several hundred metres. Botanists once viewed these threads as parasitic intruders, but recent isotope-tracing studies have shown them to be the principal medium through which trees exchange water, sugars, and warning signals.' },
      { id:'B', text:'Dr. Suzanne Krech, a forest ecologist working in the Pacific Northwest, demonstrated that mature Douglas firs preferentially route nutrients to seedlings of their own species through these fungal corridors. She labelled the phenomenon "kin recognition," though sceptics caution that simpler chemical gradients may explain the behaviour.' },
      { id:'C', text:'Industrial forestry has long ignored this underground architecture. Clear-cutting practices destroy the mycelium along with the trees, leaving the soil unable to support replanted saplings without years of rehabilitation. Some Scandinavian timber firms have begun experimenting with selective harvesting that preserves the network.' },
      { id:'D', text:'A 2025 review in Nature Forestry concluded that no current model accurately predicts the rate at which these networks regenerate. While moss and small mushrooms colonise damaged sites within months, the deep mycorrhizal connections may take a quarter of a century to recover their pre-disturbance complexity.' },
      { id:'E', text:'Public interest has surged following the success of a documentary released in 2024, prompting calls for protected "wood-wide-web" reserves in British Columbia and Bavaria. Conservation lawyers, however, note that no jurisdiction yet recognises subterranean fungi as a distinct legal entity worthy of protection.' },
    ],
  },
  {
    title: 'Reusable Booster Rockets and the Cost Curve of Spaceflight',
    paras: [
      { id:'A', text:'The economics of spaceflight changed permanently in 2017 when SpaceX achieved the first orbital-class booster reuse. Before that, every launch sacrificed its first stage; afterwards, the same booster could fly twenty or more missions. Cost per kilogram to low Earth orbit dropped from roughly twelve thousand US dollars to under fifteen hundred.' },
      { id:'B', text:'The implications extended well beyond satellite operators. Universities that previously could not afford sub-orbital experiments began launching shoebox-sized cubesats, and pharmaceutical firms started conducting microgravity protein-crystal experiments at a fraction of the previous price.' },
      { id:'C', text:'Yet engineer Patricia Olsen of the European Space Agency cautions that reuse alone is no panacea. Refurbishment between flights still consumes significant labour, and a single catastrophic loss can eliminate years of cost savings. Her team has therefore prioritised inspection robotics over higher reuse counts.' },
      { id:'D', text:'Competing companies in China and India have adopted divergent strategies. Where SpaceX favours retro-propulsive landings, China\'s LandSpace is testing parachute-and-airbag recovery, arguing that the simpler mechanism trades a small efficiency loss for greatly reduced complexity.' },
      { id:'E', text:'Critics warn that the rapid increase in launch cadence has consequences for the upper atmosphere. Combustion products from booster engines deposit aluminium oxide into the stratosphere, and atmospheric chemists are still debating whether this will accelerate or slow ozone-layer recovery.' },
    ],
  },
  {
    title: 'Pediatric Telemedicine in Rural Communities',
    paras: [
      { id:'A', text:'Telemedicine has been adopted unevenly across medical specialties, but paediatrics has emerged as one of the strongest beneficiaries. In rural counties of Alberta, parents who once drove three hours to a children\'s hospital now consult specialists through their family clinic\'s video terminal in under twenty minutes.' },
      { id:'B', text:'A recent randomised trial led by Dr. Hyun-Jin Lee compared outcomes for children with chronic asthma. The telemedicine cohort received remote spirometry coaching every fortnight, while the control group continued in-person care. After eighteen months, hospitalisation rates in the telemedicine arm were thirty-one percent lower.' },
      { id:'C', text:'Not all interventions translate well to a screen. Physical examinations of infants for developmental milestones, for example, still require trained hands. Dr. Lee\'s protocol explicitly excluded under-twos from purely virtual consultations after early data suggested under-detection of subtle motor deficits.' },
      { id:'D', text:'Insurance reimbursement remains a chief obstacle. While public systems in Canada and the United Kingdom now treat virtual paediatric visits as equivalent to in-person ones, several private insurers in the United States continue to apply lower reimbursement rates, discouraging hospital adoption.' },
      { id:'E', text:'Looking forward, hybrid models that combine quarterly in-person assessments with weekly virtual check-ins appear to deliver the best outcomes. The Royal College of Paediatrics has recommended such a model as the default for chronic-condition follow-up in children over the age of two.' },
    ],
  },
  {
    title: 'The Slow Decline of the Plastic Straw',
    paras: [
      { id:'A', text:'The campaign against single-use plastic straws began with a viral video in 2015 showing a sea turtle with a straw lodged in its nostril. By 2020, hundreds of municipalities from Seattle to Mumbai had passed restrictions, and major fast-food chains pledged voluntary phase-outs.' },
      { id:'B', text:'Environmental analysts point out that straws account for less than one tenth of one percent of plastic ocean pollution by mass. The campaign\'s real value, argues sociologist Marcus Reilly, lay in priming consumers to accept restrictions on more impactful items such as plastic bags and bottle caps.' },
      { id:'C', text:'Replacement materials have proven trickier than expected. Paper straws collapse during long iced drinks, while compostable bioplastics often require industrial composting facilities that most cities lack. Stainless-steel straws solve durability but raise a different problem: dental injuries on rigid metal.' },
      { id:'D', text:'A small Japanese firm called Marushige has commercialised a hollow rice-straw alternative made from edible rice flour. Trials in 2025 found acceptance rates above eighty percent in coffee shops, though the higher unit cost remains a barrier for budget operators.' },
      { id:'E', text:'Disability advocates have also pushed back. For people with limited motor control, plastic straws bend and provide a safer drinking experience than rigid alternatives. Several cities have therefore preserved exemptions, requiring straws to be available on request rather than offered by default.' },
    ],
  },
  {
    title: 'Bicycle Highways and Urban Air Quality',
    paras: [
      { id:'A', text:'Several European cities are constructing dedicated long-distance bicycle highways, separated from car traffic by physical barriers and equipped with their own traffic-light timing. Copenhagen\'s C95 corridor, opened in 2023, links the city centre to suburban Hillerød and carries an average of fourteen thousand cyclists per day.' },
      { id:'B', text:'Initial scepticism about whether commuters would adopt longer cycle journeys has dissipated. Surveys conducted by the Danish Cyclists\' Federation showed that twenty-eight percent of C95 users had previously commuted by car. Roughly half cited improved travel-time predictability rather than cost or fitness as their main motivation.' },
      { id:'C', text:'Air-quality monitors along the corridor recorded a measurable drop in nitrogen dioxide levels during the first eighteen months of operation, although attribution is complicated by simultaneous regulations on diesel vehicles. Public-health researcher Anika Sørensen estimates that roughly forty percent of the improvement is attributable to mode shift.' },
      { id:'D', text:'Construction costs have proven the project\'s most controversial element. The C95 cost approximately fifteen million euros, drawing criticism from rural municipalities that received less infrastructure investment in the same period. Proponents counter that the corridor serves multiple municipalities and that lifetime healthcare savings outweigh capital costs.' },
      { id:'E', text:'Urban planners in Seoul and Toronto have studied Copenhagen\'s approach with interest, though both cities face steeper grades and more extreme weather. A pilot section in northern Seoul opened in late 2025 with covered, climate-controlled segments — a feature absent from European designs and likely to influence future builds in cold climates.' },
    ],
  },
];

export const LISTENING_SEED_POOL = [
  RUNNER_TRANSCRIPT_L,
  {
    title: 'Library Membership Enquiry',
    text: 'Librarian: Welcome to Greenfield Library. Are you here to register?\nVisitor: Yes, I just moved in last week.\nLibrarian: Wonderful. Could I have your full name, please?\nVisitor: It\'s Marcus Tan — T-A-N.\nLibrarian: And a current address?\nVisitor: 14 Birchwood Lane, postcode SE19 3PX.\nLibrarian: Membership is free for residents but there is a one-off card fee of three pounds fifty.\nVisitor: That\'s fine. How many books can I borrow at once?\nLibrarian: Up to twelve, for a loan period of three weeks. Renewals are done online.\nVisitor: Are there any book clubs?\nLibrarian: We have three: a fiction circle on Wednesdays, a poetry group on Thursdays, and a science book group on Saturdays.',
  },
  {
    title: 'Doctor\'s Appointment Booking',
    text: 'Receptionist: Riverside Medical Practice, how can I help?\nPatient: Hello, I\'d like to book an appointment with Dr. Khalid for a follow-up.\nReceptionist: Could I have your date of birth, please?\nPatient: Twelfth of August, nineteen ninety-six.\nReceptionist: Thank you. Dr. Khalid has openings on Tuesday at ten fifteen and Friday at three forty-five.\nPatient: Friday afternoon would be better.\nReceptionist: I\'ve booked you in. The appointment is for thirty minutes. Please bring your prescription list.\nPatient: Will I be charged a no-show fee if I cancel?\nReceptionist: Only if you cancel within twenty-four hours. Just call or use the online portal.',
  },
  {
    title: 'University Tour — Campus Map',
    text: 'Guide: Welcome to the campus tour. We\'re standing at the main entrance, near the visitor centre.\nThe building directly to your left, the one with the blue tiled roof, is the Central Library — the oldest building on campus, opened in nineteen sixty-eight.\nNorth of the library you\'ll see two parallel paths leading to the science quadrangle. The chemistry block is the closer one; the physics and astronomy block stands behind it, distinguished by its rooftop telescope dome.\nOn the right of the central path, opposite the library, is the student union with a large food court on the ground floor.\nFurther east, beyond the union, is the sports complex — the long low building with red brick walls. The Olympic-sized pool is in the connecting wing closest to us.\nFinally, walking north from the sports complex, you\'ll reach the residential halls, recognisable by their numbered tower blocks.',
  },
  {
    title: 'Job Interview — Cafe',
    text: 'Manager: Thank you for coming in. Could you tell me a bit about your previous experience?\nApplicant: I worked at a coffee shop near the university for sixteen months as a barista. Mostly mornings.\nManager: Have you operated a commercial espresso machine?\nApplicant: Yes, the La Marzocco Linea. I can pull around forty drinks per hour at peak time.\nManager: Good. Our position requires availability on weekends, especially Saturday from seven to three. Is that possible?\nApplicant: Saturdays are fine, but I have a class until noon on Sundays.\nManager: That\'s acceptable. The hourly rate is twelve pounds fifty during weekday shifts and fourteen pounds on weekends. We also provide one free meal per shift.\nApplicant: When would you need a decision?\nManager: We\'d like to fill the position by the end of next week.',
  },
  {
    title: 'Lecture — Honey Bee Communication',
    text: 'Lecturer: Today\'s lecture concerns one of the most studied phenomena in animal behaviour: the waggle dance of honey bees.\nWhen a forager bee returns to the hive having located a rich source of nectar, she communicates its position to her sisters through a series of stylised movements on the vertical face of the comb.\nThe straight portion, called the waggle run, encodes both distance and direction. The duration of the waggle indicates how far the food source lies from the hive — roughly one second per kilometre. The angle of the run relative to vertical indicates the direction relative to the sun.\nWhat is remarkable is that the dance compensates for the sun\'s movement across the sky. A bee dancing for several minutes adjusts the angle to keep the indication accurate.\nAustrian zoologist Karl von Frisch first decoded this language in the nineteen forties, work for which he received the Nobel Prize in nineteen seventy-three.',
  },
];

export const RUNNER_SAMPLES = {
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

