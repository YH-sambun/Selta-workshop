// 행사 진행 순서 (show.html TV 화면과 console.html 진행 화면이 같이 씀)
// src 가 있으면 그 페이지를 TV에 띄우고, card 면 show.html 안의 안내 화면을 띄운다.
(function(){
const SEGMENTS = [
  {k:"reg",     time:"13:20 전", name:"착석·이름 등록",   src:"roster.html",        tip:"등록 QR과 팀 명단이 실시간으로 떠요. 틀린 사람은 '팀 명단' 탭에서 중복 지우기."},
  {k:"open",    time:"13:20~13:35", name:"오프닝",          card:"agenda",            tip:"오늘 일정 화면. 빙고판 배부."},
  {k:"quiz",    time:"13:35~13:55", name:"퀴즈 (노래·영화)", src:"quiz.html",          tip:"'퀴즈 집계' 탭에서 문제 넘기기와 맞힌 팀 기록. 점수표에 자동 반영."},
  {k:"draw",    time:"13:55~14:25", name:"이어 그리기",      src:"draw.html",          tip:"아래 버튼으로 단계를 넘기고, 끝나면 바로 아래에서 팀별 맞힌 개수(0~3)를 눌러요."},
  {k:"bingo",   time:"14:25",       name:"빙고 안내",        card:"bingo",             tip:"휴먼 빙고 규칙 화면. 첫 휴식은 다른 팀 사람 스티커만. 설명이 끝나면 '다음 게임으로'를 눌러 휴식 화면으로."},
  {k:"break1",  time:"14:25~14:40", name:"휴식 (빙고)",      src:"index.html#lobby",   tip:"빙고 진행 중. 3줄 완성해 가져온 순서대로 아래에서 팀별 순위를 눌러요."},
  {k:"balance", time:"14:40~15:15", name:"밸런스 게임",      src:"balance.html#host",  tip:"아래 진행 화면(또는 TV 화면)의 버튼으로 진행. 점수는 자동 집계."},
  {k:"bingoB",  time:"15:15",       name:"빙고 안내 (계속)",  card:"bingo",             tip:"두 번째 휴식도 첫 휴식과 같이 다른 팀 사람 스티커만. 안내 후 '다음 게임으로'를 눌러 휴식 화면으로."},
  {k:"breakB",  time:"15:15~15:30", name:"휴식 (빙고)",      src:"index.html#lobby",   tip:"빙고 진행 중(다른 팀 사람만). 3줄 완성해 가져온 순서대로 아래에서 팀별 순위를 눌러요."},
  {k:"thread",  time:"15:30~16:15", name:"마음의 실타래",    card:"thread",            tip:"'주제 보기'를 누를 때마다 라운드 주제가 하나씩 TV에 떠요. 끝나면 아래에서 팀별 성공 라운드 수를 눌러요."},
  {k:"bingo2",  time:"16:15",       name:"빙고 2라운드 안내", card:"bingo2",            tip:"마지막 휴식: 이제 우리 팀원 스티커도 OK. 안내 후 '다음 게임으로'."},
  {k:"break2",  time:"16:15~16:25", name:"휴식 (빙고)",      src:"index.html#lobby",   tip:"앞선 휴식에 빙고 성공 팀이 없었다면 빙고 계속. 끝나면 아래에서 팀별 순위를 눌러요."},
  {k:"aiquiz",  time:"",            name:"AI 그림 작품 맞히기", src:"aiquiz.html",      tip:"TV에서 →/스페이스(또는 클릭)로 그림 → 정답 순서로 넘겨요. 콘솔 버튼은 다음 게임으로만. 점수는 수기."},
  {k:"selta",   time:"16:25~16:45", name:"셀타 해독",        src:"index.html#board",   tip:"아래 '해독 시작'(또는 TV 현황판 버튼)으로 시작. 점수는 자동 집계."},
  {k:"seltaEnd", time:"16:45",       name:"해독 완료",        card:"seltaEnd",          tip:"셀타 해독이 끝나면 해독된 문구를 TV에 띄워요. 다음은 캡슐 추첨."},
  {k:"lucky",   time:"16:45",       name:"행운의 캡슐 추첨", card:"lucky",             tip:"등록한 참가자와 진행자 2명 중 3명 추첨(상품권). '캡슐 3개 뽑기'로 캡슐이 하나씩 굴러 나오고(팀만 보임), '캡슐 열기'를 3번 눌러 한 명씩 공개. TV에서 →도 돼요."},
  {k:"dress",   time:"16:50",       name:"오늘의 베스트 드레서", card:"dress",         tip:"드레스코드 베스트 드레서 발표. 다음을 누르면 시상(순위)으로 넘어가요."},
  {k:"award",   time:"16:50~17:05", name:"시상·마무리",      card:"award",             tip:"'공동 3위 공개'(3~6위 팀) → '1·2위 공개' 순서. TV에서 →도 돼요."},
  {k:"photo",   time:"17:05",       name:"기념촬영",         card:"photo",             tip:"모두 앞으로 모여 단체 사진."},
  {k:"thanks",  time:"17:15",       name:"감사합니다",       card:"thanks",            tip:"마무리 인사. 다음을 누르면 회식 장소 안내."},
  {k:"dinner",  time:"17:30",       name:"회식장소 안내",      card:"dinner",            tip:"회식 장소 규돈까지 걸어서 약 3분."},
];
const DOC = ["selta_game","show"];
// 콘솔·TV·폰은 지금 순서를 번호가 아니라 이름(k)으로 주고받는다. 순서표가 바뀐 뒤에 한쪽만 옛 화면을 열어 둔 채여도
// 엉뚱한 순서가 뜨지 않게 하기 위해서다. 모르는 이름이나 예전 방식(숫자)이면 -1 → 화면을 바꾸지 않고 새로고침을 안내한다.
const segIndex = v => typeof v === "string" ? SEGMENTS.findIndex(x => x.k === v) : -1;
const SEG_STALE = "콘솔과 TV의 버전이 달라요. 둘 다 새로 고쳐 주세요 (Ctrl+Shift+R)";
// 이어 그리기 제시어와 화면 단계 (draw.html 과 같은 순서)
const DRAW_WORDS = ["잠수함", "나무늘보", "왕과 사는 남자"];
const DRAW_STEPS = ["규칙", "맞히는 사람 퇴장"].concat(DRAW_WORDS.map((w,i) => "제시어 "+(i+1)+" · "+w), ["맞히는 사람 입장 (제시어 가림)"], [0,1,2,3].map(r => r<3 ? "정답 공개 "+r+"/3" : "정답 모두 공개"));
// 다른 게임에서 넘어와 이 게임에 들어갈 때 첫 화면부터 시작하게 한다(지난번 마지막 화면·정답이 바로 보이지 않게).
// 퀴즈는 맞힌 팀 기록(marks)은 두고 문제 단계만 처음으로. 이어 그리기는 show 문서의 drawStep 을 0 으로.
const RESET_KEYS = {quiz: "quiz-step", draw: "draw-step"};
function resetGame(db, k, day){
  try{ if(RESET_KEYS[k]) sessionStorage.removeItem(RESET_KEYS[k]); }catch(e){}
  if(!db || k!=="quiz") return;
  const r = db.collection("selta_game").doc("quiz");
  r.get().then(d => { const x = d.exists ? d.data() : {};
    return x.day===day ? r.set({step: 0, updatedAt: Date.now()}, {merge: true}) : r.set({day, step: 0, marks: {}, updatedAt: Date.now()}); })
   .catch(e => console.warn(e));
}
// TV(show.html)·콘솔(console.html) 로그인: 이 두 페이지는 안에 다른 게임 페이지(iframe)를 여러 개 띄워서
// 같은 브라우저 저장소(IndexedDB)를 동시에 쓰다가 로그인이 멈출 수 있다 → 저장하지 않는 로그인(메모리)으로 하고, 8초 안에 안 되면 다시 시도.
async function signIn(onTry){
  const auth = firebase.auth();
  try{ await auth.setPersistence(firebase.auth.Auth.Persistence.NONE); }catch(e){ console.warn(e); }
  for(let i=1;i<=4;i++){ if(onTry) onTry(i);
    try{ if(auth.currentUser) return auth.currentUser;
      const r = await Promise.race([auth.signInAnonymously(), new Promise((_,rej) => setTimeout(() => rej(new Error("timeout")), 8000))]); return r.user; }
    catch(e){ console.warn("signIn", i, e); if(i===4) throw e; await new Promise(r => setTimeout(r, 1500)); } }
}
// 행운의 캡슐 추첨: 등록 명단(PEOPLE.numbered 결과) + 진행자에서 seed 로 3명을 고른다. TV와 콘솔이 같은 결과를 낸다.
// 사람마다 (seed, 문서 id)로 점수를 매겨 높은 순 3명 → 명단 순서와 상관없이 같고, 나중에 한 명 늘어도 거의 안 바뀐다.
const LUCKY_N = 3, LUCKY_STEPS = 1 + LUCKY_N; // 1단계: 캡슐 3개가 하나씩 굴러 나옴(팀만 보임), 2~4단계: 하나씩 열어 이름 공개
// 진행자는 팀이 없어서 팀 글자 없는 구슬(team 0)로 항상 넣는다. 같은 이름으로 팀 등록을 했으면 그 구슬만 쓴다(중복 방지).
const LUCKY_HOSTS = ["박성진", "김종하"];
function luckyPool(byTeam){
  const all = []; for(let t=1;t<=6;t++) (byTeam[t]||[]).forEach(p => all.push({id: p.id, name: p.name, team: t, no: p.no}));
  const norm = s => String(s||"").replace(/\s/g, "");
  LUCKY_HOSTS.forEach(n => { if(!all.some(p => norm(p.name) === n)) all.push({id: "host-"+n, name: n, team: 0, no: 0}); });
  return all;
}
const luckyTeam = t => t ? t+"팀" : "진행자";
function luckyPick(byTeam, seed){
  const all = luckyPool(byTeam);
  const h = str => { let x = (seed>>>0) ^ 0x9E3779B9; for(let i=0;i<str.length;i++){ x = Math.imul(x ^ str.charCodeAt(i), 0x85EBCA6B); x ^= x>>>13; } x = Math.imul(x ^ (x>>>16), 0xC2B2AE35); return (x ^ (x>>>16))>>>0; };
  return all.map(p => Object.assign(p, {h: h(p.id)})).sort((a,b) => b.h-a.h || (a.id<b.id?-1:1)).slice(0, LUCKY_N);
}
const newSeed = () => 1 + Math.floor(Math.random()*2e9);
window.SHOW = {SEGMENTS, DOC, segIndex, SEG_STALE, DRAW_WORDS, DRAW_STEPS, RESET_KEYS, resetGame, signIn, LUCKY_N, LUCKY_STEPS, LUCKY_HOSTS, luckyPool, luckyTeam, luckyPick, newSeed};
})();
