// 종합 점수 공통 계산 (index.html#lobby 와 score.html 이 같이 씀)
// 게임마다 원점수로 1~6위를 매기고 순위 점수로 바꿔 더한다. 동점 팀은 높은 순위 점수를 같이 받는다.
(function(){
const RANK_PTS = [10, 8, 6, 4, 3, 2];
const GAMES = [
  {k:"quiz",    name:"퀴즈",        auto:false, hint:"노래 정답 1곡당 2점 + 영화 3·2·1점 합계"},
  {k:"draw",    name:"이어 그리기",  auto:false, hint:"맞힌 제시어 수(0~3)"},
  {k:"bingo",   name:"휴먼 빙고",    auto:false, low:true, hint:"순위 입력: 3줄 완성해 가져온 순서대로 1, 2, 3…  (끝까지 못 채운 팀은 그다음 순위를 줄 수 많은 순으로)"},
  {k:"balance", name:"밸런스 게임",  auto:true,  hint:"자동: 밸런스 게임 팀 점수"},
  {k:"thread",  name:"마음의 실타래", auto:false, hint:"성공한 라운드 수"},
  {k:"aiquiz",  name:"AI 그림 퀴즈", auto:false, hint:"맞힌 문제 수"},
  {k:"selta",   name:"셀타 해독",    auto:true,  hint:"자동: 현황판 순위(완료 시각 → 맞힌 줄 수)"},
];
const kstDay = t => new Date((t||Date.now())+9*3600e3).toISOString().slice(0,10);
const dayStart = () => Date.parse(kstDay()+"T00:00:00+09:00");

// 셀타 해독: 현황판과 같은 기준으로 팀별 최고 기록 → 정렬 키(클수록 높음)
function seltaRaw(rows, gameStart, gameReset, gameMin){
  if(!gameStart) return null;
  const cut = gameStart + gameMin*60000, from = Math.max(gameReset||0, dayStart());
  const best = {};
  rows.filter(r => Number(r.updatedAt) >= from).forEach(r => {
    const t = Number(r.team)||0; if(t<1||t>6) return;
    const ts = Object.values(r.solved||{}).map(Number).filter(x => x && x<=cut);
    const fin = r.finished && r.finished<=cut ? r.finished : 0;
    const last = ts.length ? Math.max(...ts) : 0;
    // 완료 팀은 빨리 끝낼수록, 미완료 팀은 많이 맞힐수록, 같으면 마지막 정답이 빠를수록 높게
    const key = fin ? 1e15 + (cut - fin) : ts.length*1e13 + (last ? cut - last : 0);
    const label = fin ? "완료" : ts.length+"줄";
    if(!best[t] || key > best[t].key) best[t] = {key, label};
  });
  const out = {}; let any = false;
  for(let t=1;t<=6;t++){ out[t] = best[t] ? best[t].key : 0; if(out[t]) any = true; }
  return any ? {raw: out, label: Object.fromEntries(Object.entries(best).map(([t,v]) => [t, v.label]))} : null;
}

// raw: {1..6: number} → {1..6: 순위 점수}, 값이 하나도 없으면 null
function rankPoints(raw){
  if(!raw) return null;
  const vals = []; for(let t=1;t<=6;t++){ const v = raw[t]; if(v!==undefined && v!==null && v!=="" && !isNaN(v)) vals.push([t, Number(v)]); }
  if(!vals.length || vals.every(([,v]) => v===0)) return null;
  const pts = {}, rank = {};
  for(let t=1;t<=6;t++){ const v = raw[t]; const n = (v===undefined||v===null||v===""||isNaN(v)) ? -Infinity : Number(v);
    const higher = [1,2,3,4,5,6].filter(u => { const w = raw[u]; const m = (w===undefined||w===null||w===""||isNaN(w)) ? -Infinity : Number(w); return m > n; }).length;
    rank[t] = higher+1; pts[t] = RANK_PTS[higher]; }
  return {pts, rank};
}

// manual: {game:{team:raw}}, auto: {balance:{team:raw}|null, selta:{raw,label}|null}, w15: 셀타 1.5배
function compute(manual, auto, w15){
  manual = manual || {}; const games = [], total = {};
  for(let t=1;t<=6;t++) total[t] = 0;
  GAMES.forEach(g => {
    const m = manual[g.k] || {}, hasManual = Object.values(m).some(v => v!=="" && v!==null && v!==undefined);
    let raw = null, src = "";
    if(hasManual){ raw = m; src = "수동";
      // 순위로 입력하는 게임(작을수록 높음)은 부호를 바꿔 같은 방식으로 계산
      if(g.low){ raw = {}; for(let t=1;t<=6;t++){ const v = m[t]; raw[t] = (v===""||v===null||v===undefined||isNaN(v)||Number(v)<=0) ? "" : -Number(v); } } }
    else if(g.k==="balance" && auto.balance){ raw = auto.balance; src = "자동"; }
    else if(g.k==="selta" && auto.selta){ raw = auto.selta.raw; src = "자동"; }
    const r = rankPoints(raw); const mul = (g.k==="selta" && w15) ? 1.5 : 1;
    const pts = {}; for(let t=1;t<=6;t++){ pts[t] = r ? r.pts[t]*mul : null; if(r) total[t] += pts[t]; }
    games.push({k:g.k, name:g.name, src, done: !!r, pts, rank: r ? r.rank : {}, raw});
  });
  const sg = games.find(g => g.k==="selta");
  const order = [1,2,3,4,5,6].sort((a,b) => total[b]-total[a] || ((sg.rank[a]||9)-(sg.rank[b]||9)) || a-b);
  const place = {}; order.forEach((t,i) => { const prev = order[i-1]; place[t] = (i && total[prev]===total[t] && (sg.rank[prev]||9)===(sg.rank[t]||9)) ? place[prev] : i+1; });
  return {games, total, order, place};
}
window.SCORE = {RANK_PTS, GAMES, kstDay, dayStart, seltaRaw, rankPoints, compute};
})();
