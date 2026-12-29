// 디자인별 색, 배경, 표지. 그리기 도구(c, text, picture ...)는 app.js의 것을 쓴다.
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647; // 매번 같은 모양
function speckle(color, n, seed = 7) {
  const r = rnd(seed); c.fillStyle = color;
  for (let i = 0; i < n; i++) c.fillRect(r() * W, r() * H, 1.3, 1.3);
}
function poly(points, fill, stroke, width = 2) {
  c.beginPath(); points.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.lineJoin = 'round'; c.stroke(); }
}
function oval(x, y, rx, ry, fill, stroke) {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2.2; c.stroke(); }
}
// 크레용 선: 살짝 어긋난 선을 여러 번 겹친다
function crayon(points, color, width, seed = 3) {
  const r = rnd(seed + points[0][0] * 7 + points[0][1]);
  c.strokeStyle = color; c.lineCap = c.lineJoin = 'round';
  for (let k = 0; k < 5; k++) {
    c.globalAlpha = k ? 0.5 : 1; c.lineWidth = k ? width * 0.55 : width * 0.85;
    c.beginPath(); points.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x + (r() - 0.5) * width * 0.6, y + (r() - 0.5) * width * 0.6)); c.stroke();
  }
  c.globalAlpha = 1; c.lineCap = 'butt';
}
function starShape(x, y, out, inner, fill, stroke, n = 5) {
  poly(Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n - Math.PI / 2, d = i % 2 ? inner : out; return [x + Math.cos(a) * d, y + Math.sin(a) * d]; }), fill, stroke);
}
function heart(x, y, s, fill, stroke) {
  c.beginPath(); c.moveTo(x, y + s * 0.8);
  c.bezierCurveTo(x - s * 1.4, y - s * 0.1, x - s * 0.7, y - s, x, y - s * 0.3);
  c.bezierCurveTo(x + s * 0.7, y - s, x + s * 1.4, y - s * 0.1, x, y + s * 0.8);
  c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2.2; c.stroke(); }
}
function label(s, x, y, size, color, angle = 0, ink = '#161616') {
  c.save(); c.translate(x, y); c.rotate(angle * Math.PI / 180); font(size, 700);
  const w = c.measureText(s).width + size * 0.9;
  c.fillStyle = color; c.fillRect(-w / 2, -size * 0.75, w, size * 1.5);
  text(s, 0, size * 0.36, size, { w: 700, color: ink, max: w });
  c.restore();
}
function head(color, hand) {
  const [y, m, d] = date.split('-').map(Number);
  text(`${y}년 ${m}월 ${d}일`, 40, 52, 16, { w: 500, align: 'left', color });
  text(`제 ${issueNo(date)}호`, W - 40, 52, 16, { w: 500, align: 'right', color });
}
function foot(main, sub) {
  text(`매주 주일 ${S.time}`, W / 2, 732, 23, { w: 700, color: main });
  text(`${S.place}  |  인스타 ${S.insta}`, W / 2, 762, 14, { color: sub });
}

/* ---------- 크레용 그림 ---------- */
function crayonScene(x, y, k) {
  c.save(); c.translate(x, y); c.scale(k, k);
  crayon([[380, 8], [378, 108]], '#1d1d1f', 14); crayon([[350, 46], [412, 42]], '#1d1d1f', 14); // 십자가
  crayon([[285, 210], [372, 128]], '#f4bfbd', 17); crayon([[388, 130], [462, 208]], '#3f78c9', 20); // 지붕
  crayon([[300, 222], [450, 218]], '#1f9b52', 13);
  crayon([[302, 244], [306, 386]], '#1f3a5f', 15); crayon([[448, 244], [440, 386]], '#e2402c', 15); crayon([[322, 398], [430, 404]], '#55b7dc', 13);
  crayon([[375, 262], [395, 318], [346, 284], [406, 282], [356, 320], [375, 262]], '#f0bb24', 8);
  text('love', 374, 366, 34, { w: 700, color: '#d94f74', hand: true });
    poly([[48, 170], [66, 184], [82, 152], [96, 182], [118, 154], [128, 172], [138, 162], [132, 214], [110, 232], [80, 232], [56, 208]], '#f4b9bd', '#f4b9bd', 9); // 튤립
  crayon([[92, 230], [100, 385]], '#1f9b52', 14); crayon([[96, 345], [52, 296]], '#1f9b52', 15); crayon([[98, 350], [135, 290]], '#1f9b52', 15);
  crayon([[212, 300], [212, 392]], '#8a5a34', 17); crayon([[212, 340], [185, 310]], '#8a5a34', 10);
  for (const [tx, ty] of [[212, 250], [178, 294], [248, 290]]) { oval(tx, ty, 36, 34, '#93c24a'); crayon([[tx - 20, ty], [tx + 18, ty - 8]], '#a9d160', 22); }
  crayon([[170, 130], [232, 134]], '#3f9bd8', 32); // 구름
  c.restore();
}

/* ---------- 열매 그림 ---------- */
const EDGE = '#22201f';
const ICONS = {
  heartWing(x, y) { for (const s of [-1, 1]) { oval(x + s * 27, y - 6, 15, 9, '#f7dede', EDGE); } heart(x, y, 17, '#d64550', EDGE); },
  apple(x, y) { heart(x, y, 26, '#1f5f9e', EDGE); crayon([[x, y - 12], [x + 8, y - 28]], EDGE, 4); },
  leaf(x, y, col = '#2f7d6b') { poly([[x, y - 32], [x + 13, y - 12], [x + 10, y + 14], [x, y + 26], [x - 10, y + 14], [x - 13, y - 12]], col, EDGE); crayon([[x, y - 22], [x, y + 36]], EDGE, 2); },
  bird(x, y) { poly([[x - 36, y - 18], [x - 6, y - 6], [x + 28, y - 30], [x + 10, y + 2], [x + 30, y + 26], [x, y + 10], [x - 24, y + 34], [x - 10, y + 2]], '#a89892', EDGE); },
  flame(x, y) { poly([[x - 48, y + 14], [x - 44, y - 22], [x - 26, y - 4], [x - 14, y - 40], [x, y - 8], [x + 20, y - 36], [x + 22, y - 4], [x + 48, y - 20], [x + 36, y + 18]], '#dd4b5c', EDGE); oval(x, y + 18, 44, 13, '#eeb13f', EDGE); },
  star(x, y, col = '#8fd19e', r = 20) { starShape(x, y, r, r * 0.45, col, EDGE); },
  flower(x, y) { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; crayon([[x - Math.cos(a) * 24, y - Math.sin(a) * 24], [x + Math.cos(a) * 24, y + Math.sin(a) * 24]], '#dd6a2c', 5); } },
  fish(x, y) { poly([[x - 30, y], [x - 48, y - 15], [x - 46, y + 17]], '#9fd3a8', EDGE); oval(x, y, 34, 16, '#9fd3a8', EDGE); oval(x + 19, y - 4, 2.5, 2.5, EDGE); },
  shell(x, y) { poly([[x, y + 26], [x - 30, y - 4], [x - 22, y - 22], [x, y - 28], [x + 22, y - 22], [x + 30, y - 4]], '#f7e2e0', EDGE); for (const dx of [-18, -6, 6, 18]) crayon([[x, y + 22], [x + dx, y - 20]], EDGE, 1.4); },
  moon(x, y) { c.beginPath(); c.arc(x, y, 30, -1.1, 2.6); c.quadraticCurveTo(x + 18, y + 12, x + 13.6, y - 26.7); c.fillStyle = '#f3c96b'; c.fill(); c.strokeStyle = EDGE; c.lineWidth = 2.2; c.stroke(); },
  spiral(x, y) { c.beginPath(); for (let a = 0; a < 15; a += 0.3) c.lineTo(x + Math.cos(a) * a * 1.35, y + Math.sin(a) * a * 1.35); c.strokeStyle = '#d8736d'; c.lineWidth = 4; c.stroke(); },
  sprig(x, y) { crayon([[x - 50, y + 14], [x, y], [x + 52, y - 22]], EDGE, 2.5); for (let i = -3; i <= 3; i++) { oval(x + i * 15, y - i * 5 - 10, 4, 8, '#5f9a68', EDGE); oval(x + i * 15 + 7, y - i * 5 + 9, 4, 8, '#5f9a68', EDGE); } },
  triangle(x, y) { poly([[x - 28, y + 14], [x + 2, y - 18], [x + 30, y + 12]], '#a58bbd', EDGE); }
};

/* ---------- 브릿지(예수님 얼굴) ---------- */
function face(x, y, k) {
  c.save(); c.beginPath(); c.rect(x, y, W * k, 470 * k); c.clip(); c.translate(x, y); c.scale(k, k);
  c.fillStyle = '#fff'; c.fillRect(0, 0, W, 470);
  const hair = '#a9744a';
  c.fillStyle = hair;
  c.beginPath(); c.moveTo(0, 0); c.lineTo(292, 0); c.lineTo(292, 72); c.bezierCurveTo(250, 190, 120, 270, 0, 330); c.fill();
  c.beginPath(); c.moveTo(560, 0); c.lineTo(292, 0); c.lineTo(292, 72); c.bezierCurveTo(350, 200, 450, 300, 560, 345); c.fill();
  oval(280, 640, 430, 285, hair); // 수염
  for (const ex of [172, 388]) oval(ex, 258, 29, 58, '#111');
  oval(280, 372, 56, 74, '#e3ad8c');
  c.restore();
}

const THEMES = {
  doodle: {
    name: '낙서 (차 마시는 그림)', bg: '#f7f7f5', accent: '#0a8cf0', ink: '#232326', gray: '#6b6f78', line: '#d3d6db', head: '#e3f1fd',
    deco: y => { star(62, y - 18, 11); star(498, y - 6, 9); },
    small: () => picture(530, 220),
    cover() {
      head(this.ink);
      text('브릿지', W / 2, 150, 84, { w: 700, color: this.accent, hand: true });
      text('청년예배', W / 2, 232, 84, { w: 700, color: this.accent, hand: true });
      text('누구나 환영합니다', W / 2, 282, 24, { w: 700 });
      picture(300, 398);
      star(52, 275, 15); star(505, 225, 11); star(522, 292, 9);
      foot(this.accent, this.gray);
    }
  },
  crayon: {
    name: '크레용 교회', bg: '#fbfaf5', accent: '#178a4c', ink: '#2b2b2e', gray: '#7d7f84', line: '#e2ddd0', head: '#e4f2e6',
    paper: () => speckle('rgba(120,110,80,.10)', 5000),
    deco: y => { starShape(62, y - 12, 14, 6, '#f0bb24'); heart(498, y - 14, 11, '#f4a9ad'); },
    small: () => crayonScene(140, 500, 0.58),
    cover() {
      head(this.ink);
      const colors = ['#1d1d1f', '#3f9bd8', '#86bd36', '#e2402c'];
      [...String(date.slice(0, 4))].forEach((d, i) => text(d, 172 + i * 72, 162, 100, { w: 700, color: colors[i], hand: true }));
      text('브릿지 청년예배', W / 2, 228, 50, { w: 700, color: this.accent, hand: true });
      text('누구나 환영합니다', W / 2, 270, 20, { w: 700, color: this.gray });
      crayonScene(42, 278, 1);
      foot(this.accent, this.gray);
    }
  },
  fruit: {
    name: '성령의 열매', bg: '#e9e8e6', accent: '#1f5f9e', ink: '#22201f', gray: '#5f5b58', line: '#c9c6c1', head: '#f7dede',
    words: '성령의열매사랑기쁨평화오래참음자비착함성실온유절제',
    paper() {
      const r = rnd(11); // 구겨진 종이
      for (let i = 0; i < 26; i++) {
        const x = r() * W, y = r() * H;
        poly([[x, y], [x + (r() - 0.5) * 420, y + (r() - 0.5) * 300], [x + (r() - 0.5) * 300, y + (r() - 0.5) * 420]], i % 2 ? 'rgba(255,255,255,.16)' : 'rgba(0,0,0,.018)');
      }
      speckle('rgba(0,0,0,.07)', 2500);
    },
    deco: y => { ICONS.star(62, y - 12, '#2f7d6b', 15); heart(498, y - 14, 11, '#d64550', EDGE); },
    small() { [['flame', 280], ['fish', 130], ['moon', 430]].forEach(([n, x]) => ICONS[n](x, 640)); ICONS.sprig(190, 710); ICONS.shell(370, 708); },
    cover() {
      head(this.ink);
      text('브릿지 청년예배', W / 2, 122, 62, { w: 700, color: this.ink, hand: true });
      const word = (s, x, y, size = 30) => text(s, x, y, size, { w: 900 });
      ICONS.heartWing(176, 190); ICONS.apple(305, 184);
      ICONS.bird(122, 252); word('성령의 열매', 282, 262); ICONS.leaf(430, 232);
      ICONS.flame(280, 325); word('사랑', 148, 352); word('기쁨', 420, 326);
      ICONS.leaf(82, 396, '#3d58a8'); ICONS.leaf(470, 404, '#ee8f80');
      word('오래참음', 140, 438); ICONS.star(236, 424); word('평화', 320, 420); word('온유', 452, 470);
      word('착함', 105, 525); ICONS.spiral(180, 505); word('성실', 262, 505); ICONS.flower(352, 500); ICONS.fish(452, 535);
      ICONS.star(138, 592, '#2f7d6b', 42); word('절제', 265, 585); ICONS.moon(372, 578); word('자비', 450, 600);
      ICONS.sprig(232, 650); ICONS.triangle(362, 660); ICONS.shell(455, 655);
      foot(this.accent, this.gray);
    }
  },
  label: {
    name: '컬러 라벨', bg: '#f4f0e6', accent: '#161616', ink: '#161616', gray: '#57544d', line: '#d8d2c2', head: '#f6d365', sectionColor: '#8fc0ee',
    words: '은혜사랑평화섬김긍휼믿음소망감사',
    deco: y => { c.fillStyle = '#f0b53c'; c.fillRect(W / 2 - 70, y + 14, 46, 9); c.fillStyle = '#ee7650'; c.fillRect(W / 2 - 23, y + 14, 46, 9); c.fillStyle = '#7cc58c'; c.fillRect(W / 2 + 24, y + 14, 46, 9); },
    small() { label('은혜', 200, 590, 30, '#80cfc4', -5); label('사랑', 330, 595, 30, '#f0b53c', 3); label('평화', 160, 660, 30, '#ee7650', 4); label('믿음', 290, 655, 30, '#b79be0', -3); label('감사', 415, 665, 30, '#f2d14b', -6); },
    cover() {
      head(this.ink);
      text('환영합니다', W / 2, 128, 24, { w: 500 });
      text('브릿지', W / 2, 200, 62, { w: 900 });
      text('청년예배', W / 2, 272, 62, { w: 900 });
      text('주간 주보', W / 2, 318, 20, { w: 500, color: this.gray });
      label('은혜', 310, 398, 40, '#80cfc4', -6);
      label('사랑', 150, 450, 40, '#f0b53c', 0); label('평화', 418, 456, 40, '#ee7650', 6);
      label('섬김', 292, 500, 40, '#eeb1b4', -4);
      label('긍휼', 220, 562, 40, '#b79be0', 6); label('믿음', 374, 556, 40, '#8fc0ee', -12);
      label('소망', 130, 630, 40, '#7cc58c', -9); label('감사', 345, 624, 46, '#f2d14b', -5);
      label('누구나 환영해요', 285, 682, 34, '#5aa6ea', 1);
      foot(this.ink, this.gray);
    }
  },
  bridge: {
    name: '브릿지 (예수님 얼굴)', bg: '#fbf6ef', accent: '#8e5d35', ink: '#241a12', gray: '#75665a', line: '#e3d5c5', head: '#ffe970',
    deco: y => { c.fillStyle = '#ffd900'; poly([[52, y - 30], [62, y - 30], [76, y + 6], [66, y + 6]], '#ffd900'); },
    small: () => face(160, 535, 0.43),
    cover() {
      c.fillStyle = '#b07b4a'; c.fillRect(0, 0, W, H);
      face(0, 0, 1);
      const [y, m, d] = date.split('-').map(Number);
      text('Jesus and me', 44, 510, 17, { w: 700, color: '#fff200', align: 'left' });
      poly([[22, 522], [30, 522], [48, 578], [40, 578]], '#fff200');
      text('브릿지 청년예배', 52, 570, 50, { w: 900, color: '#111', align: 'left', max: 480 });
      text(`${y}. ${m}. ${d}  주일 ${S.time}`, 52, 614, 25, { color: '#111', align: 'left', max: 470 });
      text(`제 ${issueNo(date)}호 · 누구나 환영합니다`, 52, 648, 22, { color: '#111', align: 'left', max: 470 });
      c.fillStyle = '#fff200'; c.fillRect(0, 682, 20, H - 682);
      text('Information', 40, 704, 19, { align: 'left', color: '#111' }); line(168, 698, W - 28, '#7d5732');
      text(`예배장소 : ${S.place}`, 40, 738, 15, { align: 'left', color: '#2a1c10' });
      text(`인스타 : ${S.insta}`, 40, 764, 15, { align: 'left', color: '#2a1c10' });
    }
  }
};
