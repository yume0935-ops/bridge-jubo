// 날짜·호수·대표기도 계산. 기준: 2027-01-03 = 제36호, 대표기도 명단의 첫 사람은 다음 주(01-10)
const ANCHOR = '2027-01-03', ANCHOR_NO = 36;
const iso = d => d.toISOString().slice(0, 10);
const utc = s => new Date(s + 'T00:00:00Z');
function nextSunday(now = new Date()) {
  const d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  d.setUTCDate(d.getUTCDate() + (7 - d.getUTCDay()) % 7);
  return iso(d);
}
const weeks = date => Math.floor((utc(date) - utc(ANCHOR)) / 6048e5);
const issueNo = date => ANCHOR_NO + weeks(date);
function prayer(date, list, fixed = {}) {
  if (fixed[date]) return fixed[date];
  const i = weeks(date) - 1;
  return list.length ? list[((i % list.length) + list.length) % list.length] : '';
}
function sundays(date) {
  const d = utc(date), m = d.getUTCMonth(), out = [];
  d.setUTCDate(1); d.setUTCDate(1 + (7 - d.getUTCDay()) % 7);
  for (; d.getUTCMonth() === m; d.setUTCDate(d.getUTCDate() + 7)) out.push(iso(d));
  return out;
}
if (typeof module !== 'undefined') module.exports = { nextSunday, issueNo, prayer, sundays };
