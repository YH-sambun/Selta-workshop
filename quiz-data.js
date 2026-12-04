// 퀴즈 문제 데이터 (quiz.html TV 화면과 assist.html 보조 진행 화면이 같이 씀)
(function(){
// ===== 문제 데이터 (여기만 고치면 됨) =====
// 노래: 4분할 그림(위 NotebookLM·Firefly / 아래 FLUX·GPT). 다이너마이트를 1번으로(12/4).
const SONGS = [
  {img:"quiz/song1.jpg", title:"Dynamite", sub:"BTS (2020)"},
  {img:"quiz/song2.jpg", title:"빨간 맛", sub:"레드벨벳 (2017)"},
  {img:"quiz/song3.jpg", title:"붉은 노을", sub:"이문세 (1988) · 빅뱅 (2008)"},
  {img:"quiz/song4.jpg", title:"아로하", sub:"쿨 (2001) · 조정석 (2020)"},
  {img:"quiz/song5.jpg", title:"바보 (제목 확인 필요)", sub:"\"이 바보야 진짜 아니야…\""},
];
// 이모지 영화: 메인 이모지 → 보조 힌트 1 → 보조 힌트 2 → 정답. 빨리 맞힐수록 3·2·1점.
// 3~5번은 영화를 정하면 같은 형식으로 추가하면 돼요.
const MOVIES = [
  {emo:"👑🏠🧔", h1:"왕위를 빼앗긴 어린 왕이 강원도 산골 마을로 유배를 갑니다. 👑➡️⛰️", h2:"그 마을 촌장이 어린 왕을 돌보며 한집에서 함께 지내게 돼요. 2026년 개봉, 유해진 주연", title:"왕과 사는 남자", sub:""},
  {emo:"🔍🥰", h1:"작고 하얀 친구, 고양이 친구, 토끼 친구가 나와요. 🐹🐱🐰", h2:"제목은 \"작고 귀여운\"이라는 일본어의 줄임말이에요.", title:"치이카와", sub:"치이카와 극장판도 정답"},
];

// ===== 진행 순서 만들기 =====
// 단계(step): 표지 → 노래 문제마다 [그림, 정답] → 이모지 문제마다 [메인, 힌트1, 힌트2, 정답] → 끝
const steps = [{k:"cover", part:"song"}];
SONGS.forEach((s,i) => { steps.push({k:"song", i, ans:false}); steps.push({k:"song", i, ans:true}); });
steps.push({k:"cover", part:"movie"});
MOVIES.forEach((m,i) => [0,1,2,3].forEach(h => steps.push({k:"movie", i, h})));
steps.push({k:"cover", part:"end"});

// 맞힌 팀 기록: marks = {"s0": {t:팀, p:점수}, "m1": {...}} (s=노래, m=영화, 번호는 0부터)
const SONG_PTS = 2, keyOf = st => st.k==="song" ? "s"+st.i : st.k==="movie" ? "m"+st.i : null;
function totals(marks){ const out = {}; for(let t=1;t<=6;t++) out[t] = 0;
  Object.values(marks||{}).forEach(x => { if(x && x.t>=1 && x.t<=6) out[x.t] += Number(x.p)||0; }); return out; }
const DOC = ["selta_game","quiz"];
window.QUIZ = {SONGS, MOVIES, steps, SONG_PTS, keyOf, totals, DOC};
})();
