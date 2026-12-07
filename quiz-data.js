// 퀴즈 문제 데이터 (quiz.html TV 화면과 assist.html 보조 진행 화면이 같이 씀)
(function(){
// ===== 문제 데이터 (여기만 고치면 됨) =====
// 노래: 4분할 그림(위 NotebookLM·Firefly / 아래 FLUX·GPT). 다이너마이트를 1번으로(12/4).
const SONGS = [
  // yt: 정답 화면에서 재생할 유튜브 영상 id, start: 하이라이트 시작(초), len: 재생 길이(초)
  {img:"quiz/song1.jpg", title:"Dynamite", sub:"BTS (2020)", yt:"gdZLi9oWNZg", start:23},
  {img:"quiz/song2.jpg", title:"빨간 맛", sub:"레드벨벳 (2017)", yt:"WyiIGEHQP8o", start:14},
  {img:"quiz/song3.jpg", title:"붉은 노을", sub:"이문세 (1988) · 빅뱅 (2008)", yt:"oJIWY9W5WAM", start:10},
  {img:"quiz/song4.jpg", title:"아로하", sub:"쿨 (2001) · 조정석 (2020)", yt:"004x09gOAJI", start:155},
  {img:"quiz/song5.jpg", title:"응급실", sub:"izi (2005)", yt:"k-mOS0kWsMI", start:92},
];
// 포스터: quiz/movie1.jpg … movie8.jpg (정답 화면), more: 같이 보여 줄 작은 포스터
// 이모지 영화: 메인 이모지 → 힌트 1(이모지만 TV에) → 힌트 2(사회자가 말로 설명, TV엔 안 나옴) → 정답. 빨리 맞힐수록 3·2·1점.
// 3~5번은 영화를 정하면 같은 형식으로 추가하면 돼요.
const MOVIES = [  // 쉬움 → 어려움 (12/7 시트 '사용' 표시 기준, 왕과 사는 남자 제외)
  {emo:"🦁👑", h1:"🌅🐗🐒", h2:"아기 사자가 아빠를 잃고 쫓겨났다가 돌아와 왕이 되는 디즈니 애니메이션이에요. \"하쿠나 마타타!\"", title:"라이언 킹", sub:""},
  {emo:"🧟🚆", h1:"🚄➡️🌊", h2:"서울에서 출발한 KTX 안에 좀비가 퍼져요. 공유, 마동석 주연. 종착역은 바다가 있는 도시예요.", title:"부산행", sub:""},
  {emo:"🐟🔍", h1:"🐠👨‍👦🌊", h2:"흰 줄무늬 주황색 물고기 아빠가 잃어버린 아들을 찾아 바다를 건너요. 픽사 애니메이션이에요.", title:"니모를 찾아서", sub:""},
  {emo:"🔍🥰", h1:"🐹🐱🐰", h2:"제목은 \"작고 귀여운\"이라는 일본어의 줄임말이에요.", title:"치이카와", sub:"치이카와 극장판도 정답"},
  {emo:"🐼🥋", h1:"🥟🐉📜", h2:"국수 가게 아들인 판다가 뜻밖에 용의 전사로 뽑혀 무술을 배워요. 잭 블랙 목소리.", title:"쿵푸 팬더", sub:""},
  {emo:"🚀👨‍🚀🌽", h1:"🕳️⏳📚", h2:"옥수수밭만 남은 지구를 떠나 블랙홀 너머로 가는 아빠, 책장 뒤에서 딸에게 신호를 보내요. 크리스토퍼 놀란 감독.", title:"인터스텔라", sub:""},
  {emo:"🏃‍♂️🍫🪶", h1:"🏓🦐🪑", h2:"\"인생은 초콜릿 상자와 같아.\" 벤치에 앉아 자기 인생을 이야기하는 남자, 톰 행크스 주연이에요.", title:"포레스트 검프", sub:""},
  {emo:"🐢⛵🔥", h1:"🌊⚔️1️⃣2️⃣", h2:"\"신에게는 아직 열두 척의 배가 남아 있사옵니다.\" 최민식이 이순신으로 나와요.", title:"명량", sub:"한산·노량도 정답 인정", more:["quiz/movie8b.jpg","quiz/movie8c.jpg"]},
];

// ===== 진행 순서 만들기 =====
// 단계(step): 표지 → 노래 문제마다 [그림, 정답] → 이모지 문제마다 [메인, 힌트1, 힌트2, 정답] → 끝
const steps = [{k:"cover", part:"song"}];
SONGS.forEach((s,i) => { steps.push({k:"song", i, ans:false}); steps.push({k:"song", i, ans:true}); });
steps.push({k:"cover", part:"movie"});
MOVIES.forEach((m,i) => [0,1,2,3].forEach(h => steps.push({k:"movie", i, h})));
steps.push({k:"cover", part:"end"});

// 맞힌 팀 기록: marks = {"s0": {t:팀, p:점수}, "m1": {...}} (s=노래, m=영화, 번호는 0부터)
const YT_LEN = 30, SONG_PTS = 2, keyOf = st => st.k==="song" ? "s"+st.i : st.k==="movie" ? "m"+st.i : null;
function totals(marks){ const out = {}; for(let t=1;t<=6;t++) out[t] = 0;
  Object.values(marks||{}).forEach(x => { if(x && x.t>=1 && x.t<=6) out[x.t] += Number(x.p)||0; }); return out; }
const DOC = ["selta_game","quiz"];
window.QUIZ = {YT_LEN, SONGS, MOVIES, steps, SONG_PTS, keyOf, totals, DOC};
})();
