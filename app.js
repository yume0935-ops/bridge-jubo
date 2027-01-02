const FIELDS = {
  '이번 주 예배': { reading: '성경 봉독', sermon: '설교 제목', song1: '찬양 1', song2: '찬양 2', closing: '찬양 & 기도', prayerNow: '대표기도 (이 날짜만 바꿀 때)', after: '2부 순서*' },
  '소식': { news: '새로운 소식* (소식 사이는 한 줄 띄우고, 첫 줄은 제목)', past: '지난 소식*', newbies: '새신자*' },
  '명단 (한 번만 입력)': { prayerList: '대표기도 순서* (한 줄에 한 명, 첫 사람이 2027-01-10)', birthdays: '생일* (01-15 이름)' },
  '섬김이 · 연락처': { pastor: '담당목사', head: '부장', headTitle: '부장 직분', staff: '간사', president: '회장', secretaryGeneral: '총무', clerk: '서기', leader: '찬양 인도자', pastorPhone: '목사 연락처', presidentPhone: '회장 연락처' },
  '고정 내용': { time: '예배시간', place: '예배장소', insta: '인스타', verse: '주제말씀*', verseRef: '말씀 구절', motto: '표어*' }
};
const DEFAULT = {
  reading: '누가복음 22장 15절', sermon: '원하고 원하였노라', song1: '보혈을 지나', song2: '그럼에도 불구하고', closing: '나는 믿네', after: '',
  news: '', past: '', art: '', design: 'doodle', newbies: '', prayerList: '', birthdays: '', fixed: {},
  pastor: '', head: '', headTitle: '집사', staff: '', president: '', secretaryGeneral: '', clerk: '', leader: '', pastorPhone: '', presidentPhone: '',
  time: '오후 1시 30분', place: '2청년부실', insta: 'B.R.G.youth',
  verse: '포로 된 자에게 자유를,\n눈 먼 자에게 다시 보게 함을 전파하며\n눌린 자를 자유롭게 하고\n주의 은혜의 해를\n전파하게 하려 하심이라', verseRef: '누가복음 4:18-19',
  motto: '청년 예수의 가치와 문화를\n세워가는 삶을 추구하자!'
};
let saved = {};
try { saved = JSON.parse(localStorage.getItem('jubo')) || {}; } catch {}
const S = { ...DEFAULT, ...window.MY, ...saved };
let date = nextSunday();
const $ = id => document.getElementById(id);
const lines = s => s.split('\n').map(x => x.trim()).filter(Boolean);
const who = (name, title) => name ? `${name} ${title}` : '';

/* ---------- 그리기 (560 x 794, 저장은 2배) ---------- */
const W = 560, H = 794;
let T = THEMES.doodle, BLUE = T.accent, INK = T.ink, GRAY = T.gray, LINE = T.line;
const art = new Image();
let c, over = [];
function font(size, weight = 400, hand) { c.font = `${weight} ${size}px ${hand ? "Gaegu" : "'Noto Sans KR'"}, sans-serif`; }
function text(s, x, y, size, { w = 400, color = INK, align = 'center', max = W - 80, hand } = {}) {
  if (!s) return;
  font(size, w, hand);
  while (c.measureText(s).width > max && size > 8) font(--size, w, hand);
  c.fillStyle = color; c.textAlign = align; c.fillText(s, x, y);
}
function wrap(s, max) {
  const out = [];
  for (const para of s.split('\n')) {
    let line = '';
    for (const word of para.split(/(?<= )/)) {
      if (c.measureText((line + word).trimEnd()).width <= max) { line += word; continue; }
      if (line) out.push(line.trimEnd());
      line = '';
      for (const ch of word) { if (c.measureText(line + ch).width > max) { out.push(line); line = ''; } line += ch; }
    }
    out.push(line.trimEnd());
  }
  return out;
}
// 여러 줄 글을 높이 h 안에 들어가도록 글씨를 줄여 그린다
function block(s, x, y, w, h, size, { align = 'left', color = INK, weight = 400, bold, name = '글' } = {}) {
  if (!s) return;
  let rows;
  for (;; size--) { font(size, weight); rows = wrap(s, w); if (rows.length * size * 1.6 <= h || size <= 10) break; }
  if (rows.length * size * 1.6 > h) over.push(name);
  rows.slice(0, Math.floor(h / (size * 1.6))).forEach((r, i) => {
    const head = bold && bold.has(r);
    text(r, x, y + size * 1.2 + i * size * 1.6, size, { align, color, w: head ? 700 : weight, max: w });
  });
}
function line(x1, y, x2, color = LINE, width = 1.5, dash = []) {
  c.strokeStyle = color; c.lineWidth = width; c.setLineDash(dash); c.beginPath(); c.moveTo(x1, y); c.lineTo(x2, y); c.stroke(); c.setLineDash([]);
}
const star = (x, y, r) => { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; c.strokeStyle = BLUE; c.lineWidth = r / 6; c.beginPath(); c.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke(); } };
function picture(y, h) {
  if (!art.width) return;
  const w = h * art.width / art.height;
  c.globalCompositeOperation = 'multiply'; c.drawImage(art, (W - w) / 2, y, w, h); c.globalCompositeOperation = 'source-over';
}
const title = (s, y = 82) => { text(s, W / 2, y, 36, { w: 900, color: BLUE }); T.deco(y); };
const section = (s, y) => {
  if (T.sectionColor) { font(20, 700); c.fillStyle = T.sectionColor; c.fillRect(34, y - 21, c.measureText(s).width + 12, 29); }
  text(s, 40, y, 20, { w: 700, color: BLUE, align: 'left' }); line(40, y + 11, W - 40);
};

function order() {
  return [['신앙 고백', '사도신경', '다같이'], ['여는 찬양', '인도자', who(S.leader, '인도자')],
    ['대표기도', '', who(prayer(date, lines(S.prayerList), S.fixed), '청년')], ['성경 봉독', S.reading, '다같이'],
    ['설  교', S.sermon, who(S.pastor, '목사')], ['찬양 & 기도', S.closing, '다같이'],
    ['봉헌기도', '', who(S.head, '부장')], ['축  도', '', who(S.pastor, '목사')], ['광  고', '', who(S.president, '회장')]];
}
function table(y, rows, widths, h = 30) {
  let top = y;
  rows.forEach((r, i) => {
    let x = 40;
    r.forEach((cell, j) => {
      if (i === 0) { c.fillStyle = T.head; c.fillRect(x, top, widths[j], h); }
      c.strokeStyle = LINE; c.lineWidth = 1; c.strokeRect(x, top, widths[j], h);
      text(cell, x + widths[j] / 2, top + h / 2 + 4.5, 12.5, { w: i ? 400 : 700, max: widths[j] - 6 });
      x += widths[j];
    });
    top += h;
  });
}

const PAGES = [
  function cover() { T.cover(); },
  function worship() {
    title('예배 순서');
    order().forEach((r, i) => {
      const y = 140 + i * 44, hi = r[0] === '설  교';
      text(r[0], 40, y, 16, { w: 700, align: 'left', max: 100 });
      text(r[1], W / 2, y, hi ? 19 : 16, { w: hi ? 700 : 400, color: hi ? BLUE : GRAY, max: 250 });
      text(r[2], W - 40, y, 16, { align: 'right', max: 120 });
      line(40, y + 17, W - 40, LINE, 1.5, [5, 4]);
    });
    if (S.after.trim()) { text('2부 순서', W / 2, 552, 17, { w: 700 }); block(S.after, W / 2, 558, 480, 70, 15, { align: 'center', name: '2부 순서' }); }
    block(S.verse.replace(/\n/g, ' '), W / 2, 634, 480, 72, 14, { align: 'center', name: '주제말씀' });
    text(S.verseRef, W / 2, 722, 12, { color: GRAY });
    block('2청년 표어 · ' + S.motto.replace(/\n/g, ' '), W / 2, 732, 480, 46, 13.5, { align: 'center', color: BLUE, weight: 700, name: '표어' });
  },
  function news() {
    title('브릿지 청년부');
    section('고정 소식', 136);
    text(`예배시간 : ${S.time}     예배장소 : ${S.place}`, 40, 176, 15, { align: 'left', max: 480 });
    text(`인스타 팔로우 : ${S.insta}`, 40, 202, 15, { align: 'left', max: 480 });
    section('새로운 소식', 248);
    const heads = new Set(S.news.split(/\n\s*\n/).map(b => b.trim().split('\n')[0].trim()));
    block(S.news.trim(), 40, 266, 480, 340, 15, { bold: heads, name: '새로운 소식' });
    section('지난 소식', 640);
    block(S.past.trim(), 40, 658, 480, 108, 14, { color: GRAY, name: '지난 소식' });
  },
  function people() {
    const month = +date.slice(5, 7);
    section(`${month}월 생일자`, 56);
    const born = lines(S.birthdays).filter(l => +l.slice(0, 2) === month).sort()
      .map(l => `${month}월 ${+l.slice(3, 5)}일 - ${l.slice(5).trim()} 청년`);
    block(born.join('\n') || '이번 달 생일자가 없습니다.', 40, 74, 480, 130, 15, { name: '생일자' });
    section('새신자', 236);
    block(S.newbies.trim(), 40, 254, 480, 100, 15, { name: '새신자' });
    section(`${month}월 대표기도`, 392);
    const sun = sundays(date), list = lines(S.prayerList);
    table(414, [sun.map(d => `${+d.slice(8)}일`), sun.map(d => prayer(d, list, S.fixed))], sun.map(() => 480 / sun.length));
    section('긴급연락 및 문의', 522);
    text(`${who(S.pastor, '목사')}   ${S.pastorPhone}`, 40, 562, 15, { align: 'left', max: 230 });
    text(`${who(S.president, '회장')}   ${S.presidentPhone}`, W - 40, 562, 15, { align: 'right', max: 230 });
    section('부서 섬김이', 620);
    const team = [['담당목사', who(S.pastor, '목사')], ['부장', who(S.head, S.headTitle)], ['간사', who(S.staff, '간사')], ['회장', who(S.president, '청년')],
      ['총무', who(S.secretaryGeneral, '청년')], ['서기', who(S.clerk, '청년')], ['찬양 인도자', who(S.leader, '청년')]].filter(([role, name]) => role !== '간사' || name);
    table(648, [['직분', ...team.map(t => t[0])], ['성명', ...team.map(t => t[1])]], [40, ...team.map(() => 440 / team.length)], 36);
  },
  function sheet() {
    text(`${date.replace(/-/g, '.')}(주일)`, W / 2, 46, 17, { w: 500 });
    text('2청년 예배순서', W / 2, 84, 30, { w: 900, color: BLUE });
    T.deco(84);
    const rows = [['사도신경', ''], ['찬  양', [S.song1, S.song2].filter(Boolean).join(' · ')],
      ...order().slice(2).map(r => [r[0], r[1] || r[2]])];
    rows.forEach(([a, b], i) => {
      const y = 128 + i * 35;
      text(a, 70, y, 15, { w: 700, align: 'left', max: 110 });
      text(b, 200, y, 15, { align: 'left', max: 310 });
      line(70, y + 13, W - 70, LINE, 1.2, [5, 4]);
    });
    if (S.after.trim()) { text('2부 순서', W / 2, 468, 16, { w: 700, color: BLUE }); block(S.after, W / 2, 474, 480, 54, 14, { align: 'center', name: '2부 순서' }); }
    T.small();
    text(`인스타 ${S.insta}  |  Y.H.CHURCH / B.R.G 청년부`, W / 2, 774, 13, { color: GRAY });
  }
];
const NAMES = ['1_표지', '2_예배순서', '3_소식', '4_섬김이', '5_순서지'];

function paint(cv, key, page) {
  T = THEMES[key];
  ({ accent: BLUE, ink: INK, gray: GRAY, line: LINE } = T);
  c = cv.getContext('2d');
  const k = cv.width / W;
  c.setTransform(k, 0, 0, k, 0, 0); c.fillStyle = T.bg; c.fillRect(0, 0, W, H); T.paper?.();
  page();
}
function draw() {
  const chosen = THEMES[S.design] ? S.design : 'doodle';
  for (const btn of $('design').children) {
    paint(btn.firstChild, btn.value, PAGES[0]);
    btn.setAttribute('aria-pressed', btn.value === chosen);
  }
  over = [];
  PAGES.forEach((page, i) => paint($('view').children[i].firstChild, chosen, page));
  $('warn').textContent = over.length ? `글이 너무 길어 잘립니다: ${[...new Set(over)].join(', ')}`
    : !S.pastor ? '이름·연락처를 채우려면 아래 "불러오기"에서 설정 파일을 선택하세요.' : '';
}
async function redraw() {
  // 한글 웹폰트는 쓰는 글자를 알려줘야 내려받는다
  const all = Object.values(S).join('') + document.body.textContent + '0123456789년월일호주청목사부장회총무서기love' + Object.values(THEMES).map(t => t.words || '').join('');
  await Promise.all(["700 84px Gaegu", "400 16px 'Noto Sans KR'", "500 16px 'Noto Sans KR'", "700 16px 'Noto Sans KR'", "900 36px 'Noto Sans KR'"]
    .map(f => document.fonts.load(f, all + '브릿지청년예배'))).catch(() => {});
  draw();
}
function store() {
  try { localStorage.setItem('jubo', JSON.stringify(S)); } catch { $('warn').textContent = '이 기기에 저장하지 못했습니다. 내보내기로 보관하세요.'; }
}

/* ---------- 입력칸 ---------- */
for (const [key, t] of Object.entries(THEMES)) {
  const btn = document.createElement('button'), cv = document.createElement('canvas');
  btn.type = 'button'; btn.value = key; cv.width = 280; cv.height = 397;
  btn.append(cv, t.name); btn.onclick = () => { S.design = key; store(); redraw(); };
  $('design').append(btn);
}
if (location.hash.startsWith('#check-')) S.design = location.hash.slice(7);
for (const [group, fields] of Object.entries(FIELDS)) {
  const set = document.createElement('fieldset');
  set.innerHTML = `<legend>${group}</legend>`;
  for (const [key, label] of Object.entries(fields)) {
    const wrapEl = document.createElement('label'), multi = label.includes('*');
    const input = document.createElement(multi ? 'textarea' : 'input');
    if (multi) input.rows = 3;
    input.id = key; input.value = key === 'prayerNow' ? S.fixed[date] || '' : S[key];
    input.oninput = () => {
      if (key === 'prayerNow') { if (input.value.trim()) S.fixed[date] = input.value.trim(); else delete S.fixed[date]; }
      else S[key] = input.value;
      store(); redraw();
    };
    wrapEl.append(label.replace('*', ''), input); set.append(wrapEl);
  }
  $('fields').append(set);
}
$('date').value = date;
$('date').onchange = () => { date = $('date').value || nextSunday(); $('date').value = date; $('prayerNow').value = S.fixed[date] || ''; redraw(); };

/* ---------- 저장 ---------- */
const jpg = i => new Promise(res => $('view').children[i].firstChild.toBlob(b => res(new File([b], `주보_${date}_${NAMES[i]}.jpg`, { type: 'image/jpeg' })), 'image/jpeg', 0.94));
function download(file) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file); a.download = file.name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
async function save(which) {
  await redraw();
  const files = await Promise.all(which.map(jpg));
  // 핸드폰에서는 공유창으로 사진첩에 바로 저장할 수 있다
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files })) {
    try { await navigator.share({ files }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  for (const f of files) { download(f); await new Promise(r => setTimeout(r, 300)); }
}
PAGES.forEach((_, i) => {
  const box = document.createElement('div'), cv = document.createElement('canvas'), btn = document.createElement('button');
  cv.width = W * 2; cv.height = H * 2; cv.setAttribute('aria-label', NAMES[i]);
  btn.type = 'button'; btn.textContent = `${i + 1}쪽만 저장`; btn.onclick = () => save([i]);
  box.append(cv, btn); $('view').append(box);
});
$('all').onclick = () => save([0, 1, 2, 3, 4]);
$('export').onclick = () => download(new File([JSON.stringify({ ...S, art: artSrc })], '주보설정.json', { type: 'application/json' }));
$('import').onchange = async e => {
  try {
    const data = JSON.parse(await e.target.files[0].text());
    for (const k in DEFAULT) if (typeof data[k] === typeof DEFAULT[k]) S[k] = data[k];
    if (!S.art.startsWith('data:image/')) S.art = '';
    store(); location.reload();
  } catch { $('warn').textContent = '불러올 수 없는 파일입니다.'; }
};

if (location.hash.startsWith('#check')) document.body.classList.add('check');
async function start() {
  await redraw();
  if (location.hash.startsWith('#check')) {
    const bytes = $('view').querySelector('canvas').toDataURL('image/jpeg').length;
    document.title = `check over=[${over}] jpg=${bytes}`;
  }
}
// 그림은 art.js(사용자 결정으로 공개 배포에 포함) 또는 불러온 설정 파일에서 온다
const artSrc = S.art || (typeof ART === 'string' ? ART : '');
if (artSrc) { art.onload = art.onerror = start; art.src = artSrc; } else start();
