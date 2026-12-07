// 익명 로그인. TV(show.html)·진행 콘솔(console.html) 안에 들어간 화면(iframe)은 여러 화면이 같은 브라우저 저장소를
// 동시에 쓰다가 로그인이 멈출 수 있어서, 저장하지 않는 로그인(메모리) + 8초 안에 안 되면 다시 시도한다.
// 폰처럼 단독으로 열린 화면은 지금처럼 저장되는 로그인(같은 폰은 같은 사람)으로 둔다.
window.fbSignIn = async function(){
  const auth = firebase.auth();
  let embedded = false; try{ embedded = window.parent !== window; }catch(e){ embedded = true; }
  if(!embedded) return auth.signInAnonymously();
  try{ await auth.setPersistence(firebase.auth.Auth.Persistence.NONE); }catch(e){ console.warn(e); }
  let last = null;
  for(let i=1;i<=5;i++){
    try{ if(auth.currentUser) return {user: auth.currentUser};
      return await Promise.race([auth.signInAnonymously(), new Promise((_,rej) => setTimeout(() => rej(new Error("timeout")), 8000))]); }
    catch(e){ last = e; console.warn("sign-in retry", i, e); await new Promise(r => setTimeout(r, 800)); }
  }
  throw last;
};
