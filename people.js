// 착석 등록 명단 (me.html, balance.html, team.html 이 같이 씀)
// selta_people/{uid} = {team, name, day, teamAt, updatedAt}
// 팀 안 번호 = 지금 팀에 들어온 순서(teamAt). 이름만 고치면 번호 유지, 팀을 옮기면 새 팀의 마지막 번호.
(function(){
const COL = "selta_people";
const kstDay = t => new Date((t||Date.now())+9*3600e3).toISOString().slice(0,10);
const ms = v => v && v.toMillis ? v.toMillis() : (Number(v) || 0);

async function upsert(db, uid, team, name){
  const ref = db.collection(COL).doc(uid), day = kstDay();
  let cur = null; try{ const d = await ref.get(); cur = d.exists ? d.data() : null; }catch(e){}
  const FV = firebase.firestore.FieldValue;
  const keep = cur && cur.day === day && cur.team === team && cur.teamAt;
  await ref.set({team, name: String(name).slice(0,12), day, teamAt: keep ? cur.teamAt : FV.serverTimestamp(), updatedAt: FV.serverTimestamp()});
}

// 스냅샷 문서들 → {1..6: [{id, name, no, at}]}
function numbered(docs){
  const day = kstDay(), out = {};
  for(let t=1;t<=6;t++) out[t] = [];
  docs.forEach(d => { const x = d.data({serverTimestamps: "estimate"}); const t = Number(x.team);
    if(x.day !== day || !(t>=1 && t<=6) || !x.name) return;
    out[t].push({id: d.id, name: x.name, at: ms(x.teamAt) || Date.now()}); });
  for(let t=1;t<=6;t++){ out[t].sort((a,b) => a.at-b.at || (a.id<b.id?-1:1)); out[t].forEach((p,i) => p.no = i+1); }
  return out;
}

// 이어 그리기: r라운드는 r번이 맞히고, 그다음 번호부터 차례로 그린다.
function drawPlan(n, rounds){
  const out = []; if(n < 2) return out;
  for(let r=1;r<=rounds;r++){ const g = ((r-1)%n)+1, order = [];
    for(let k=1;k<n;k++) order.push(((g-1+k)%n)+1);
    out.push({round: r, guess: g, order}); }
  return out;
}
// 빙고: 칸 번호(왼쪽 위부터 1~9) → 담당 번호. 팀원이 9명보다 적으면 1번부터 한 칸씩 더 맡는다.
function bingoPlan(n){ const cells = []; for(let k=1;k<=9;k++) cells.push(n ? ((k-1)%n)+1 : 0); return cells; }

window.PEOPLE = {COL, kstDay, upsert, numbered, drawPlan, bingoPlan, DRAW_ROUNDS: 4};
})();
