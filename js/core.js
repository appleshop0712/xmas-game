/* ===================== 기본 ===================== */
const W=1280,H=720;
const cv=document.getElementById('c'), ctx=cv.getContext('2d');
cv.width=W; cv.height=H;
function fit(){ const s=Math.min(innerWidth/W,innerHeight/H); cv.style.width=W*s+'px'; cv.style.height=H*s+'px'; }
addEventListener('resize',fit); fit();
const FONT='"NanumSquareRoundGame","Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",sans-serif';
try{ ['400','bold','800'].forEach(w=>document.fonts.load(w+' 20px NanumSquareRoundGame')); }catch(e){}
const rand=(a,b)=>a+Math.random()*(b-a), irand=(a,b)=>Math.floor(rand(a,b+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let S=Object.assign({},DEFAULT_SETTINGS,JSON.parse(localStorage.getItem('xmas_settings')||'{}'));
if(S.qv!==31&&S.qv!==55&&S.qv!==58){ S.level=2; S.levelMode='fixed'; } if(S.qv!==58){ S.quizPerBreak=5; S.qv=58; }
function saveS(){ localStorage.setItem('xmas_settings',JSON.stringify(S)); }

function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function txt(s,x,y,size=32,color='#fff',align='center',stroke=true,bold=true){
  ctx.font=(bold?'bold ':'')+size+'px '+FONT; ctx.textAlign=align; ctx.textBaseline='middle';
  if(stroke){ctx.lineWidth=Math.max(3,size/7);ctx.strokeStyle='rgba(0,0,0,.55)';ctx.lineJoin='round';ctx.strokeText(s,x,y);}
  ctx.fillStyle=color; ctx.fillText(s,x,y);
}
function wrap(s,maxW,size,bold=true){ ctx.font=(bold?'bold ':'')+size+'px '+FONT; const words=String(s).split(' '); const L=[]; let c='';
  for(const w of words){ const t=c?c+' '+w:w; if(ctx.measureText(t).width>maxW&&c){L.push(c);c=w;} else c=t; } if(c)L.push(c); return L; }
function emoji(e,x,y,size){ctx.font=size+'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#000';ctx.fillText(e,x,y);}
function inBox(p,b){return p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h;}
function panel(x,y,w,h,fill='rgba(0,0,0,.55)',r=18){ rr(x,y,w,h,r); ctx.fillStyle=fill; ctx.fill(); }
function iconFor(s){ for(const k in ICONS) if(String(s).includes(k)) return ICONS[k]; return ''; }

/* ===================== 그림 ===================== */
const IMG={};
function loadImg(key,src){ const im=new Image(); im.onload=()=>IMG[key]=im; im.src=src; }
CHARS.forEach((c,i)=>{ loadImg('idle'+i,'assets/chars/'+c.file+'.png'); if(c.sprites) for(const k in SHEETS) loadImg('s'+i+'_'+k,c.sprites+SHEETS[k].file+'?v=40'); });
['title','intro','map','ski','desert','herod','maze','stage'].forEach(k=>loadImg('bg_'+k,'assets/bg/'+k+'.jpg?v=40'));
['props_01','props_02','props_03'].forEach(k=>loadImg(k,'assets/props/'+k+'.png?v=46'));
// 배경 그림 (없으면 밤하늘)
function drawBg(k,oy=0){ const im=IMG['bg_'+k]; if(!im){ nightSky(); return false; } if(!oy){ ctx.drawImage(im,0,0,W,H); return true; }
  const y=((oy%H)+H)%H; ctx.drawImage(im,0,y,W,H); ctx.drawImage(im,0,y-H,W,H); return true; }
// 소품 시트: 3열×2행, 칸 256px. y = 바닥 기준
const PROP={ tree:['props_01',0], rock:['props_01',1], snowman:['props_01',2], star:['props_01',3], candle:['props_01',4], gift:['props_01',5],
  wolf:['props_02',0], lion:['props_02',1], snake:['props_02',2], soldier:['props_02',3], soldierWalk:['props_02',4], soldierAngry:['props_02',5],
  manger:['props_03',0], magi:['props_03',1], shepherd:['props_03',2], whale:['props_03',3], lionden:['props_03',4], sling:['props_03',5] };
function prop(k,x,y,h,flip=false,fallback=''){ const d=PROP[k], im=d&&IMG[d[0]]; if(!im){ if(fallback) emoji(fallback,x,y-h/2,h*0.8); return; }
  const f=d[1], sx=(f%3)*256, sy=Math.floor(f/3)*256, s=h/236; ctx.save(); ctx.translate(x,y); if(flip) ctx.scale(-1,1); ctx.drawImage(im,sx,sy,256,256,-128*s,-246*s,256*s,256*s); ctx.restore(); }
const SNOW=Array.from({length:90},()=>({x:rand(0,W),y:rand(0,H),r:rand(1.5,3.5),v:rand(25,60),d:rand(0,6)}));
function snow(dt){for(const s of SNOW){s.y+=s.v*dt;s.x+=Math.sin(s.d+=dt)*0.4;if(s.y>H){s.y=-5;s.x=rand(0,W);}}}
function drawSnow(a=0.85){ctx.fillStyle=`rgba(255,255,255,${a})`;for(const s of SNOW){ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,7);ctx.fill();}}
function nightSky(){ const g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'#0b1a45'); g.addColorStop(1,'#2c4a8a'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#fff'; for(let i=0;i<60;i++){const x=(i*197)%W,y=(i*113)%(H*0.6);ctx.globalAlpha=0.25+((i*37)%10)/16;ctx.fillRect(x,y,2,2);} ctx.globalAlpha=1; }
function bigStar(x,y,r,a=1){ ctx.save(); ctx.globalAlpha=a; ctx.translate(x,y);
  const g=ctx.createRadialGradient(0,0,0,0,0,r*3); g.addColorStop(0,'rgba(255,240,150,.8)'); g.addColorStop(1,'rgba(255,240,150,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,r*3,0,7); ctx.fill();
  ctx.fillStyle='#ffe66b'; ctx.beginPath(); for(let i=0;i<10;i++){const q=i%2?r*0.45:r;const a2=i*Math.PI/5-Math.PI/2;ctx.lineTo(Math.cos(a2)*q,Math.sin(a2)*q);} ctx.fill(); ctx.restore(); }

// 캐릭터 그리기: pose = 'idle' | 'run' | 'ski:left' | 'herod:freeze' | 'common:win' | 'verse:f' ...
function drawChar(ci,x,y,h,pose='idle',t=0,flip=false,alpha=1){
  const c=CHARS[ci]; let [sheet,fr]=pose.split(':');
  ctx.save(); ctx.globalAlpha=alpha; ctx.translate(x,y); if(flip) ctx.scale(-1,1);
  const sh=c.sprites&&IMG['s'+ci+'_'+(sheet==='idle'?'common':sheet)];
  if(sh){
    let f=0; const cols=(SHEETS[sheet==='idle'?'common':sheet]||{}).cols||3;
    if(sheet==='idle') f=SHEETS.common.idle;
    else if(sheet==='run') f=Math.floor(t*10)%6;
    else if(sheet==='verse') f=fr==='f'?(Math.floor(t*8)%2):(SHEETS.verse[fr]??0);
    else f=SHEETS[sheet][fr]??0;
    if(sheet==='verse'&&f>3) f=0;   // 빈 칸(4·5) 절대 사용 안 함
    const s=h/220; ctx.drawImage(sh,(f%cols)*256,Math.floor(f/cols)*256,256,256,-128*s,-250*s,256*s,256*s);
  } else {
    const im=IMG['idle'+ci];
    let rot=0,bob=0;
    if(sheet==='run'||(sheet==='verse'&&fr==='f')){ bob=-Math.abs(Math.sin(t*12))*h*0.06; rot=Math.sin(t*12)*0.06; }
    if(fr==='left') rot=-0.22; if(fr==='right') rot=0.22;
    if(fr==='hit'||fr==='knock'||fr==='surprise') rot=-0.35;
    if(fr==='fall') { rot=1.2; }
    if(fr==='win'||fr==='wave') bob=-Math.abs(Math.sin(t*8))*h*0.12;
    if(fr==='lose') rot=0.15;
    ctx.translate(0,bob); ctx.rotate(rot);
    if(im){ const w=h*im.width/im.height; ctx.drawImage(im,-w/2,-h,w,h); }
    else { ctx.fillStyle=c.color; ctx.beginPath(); ctx.ellipse(0,-h*0.45,h*0.28,h*0.42,0,0,7); ctx.fill(); }
  }
  ctx.restore();
}
function nameTag(ci,x,y,size=16){ const c=CHARS[ci]; ctx.font='bold '+size+'px '+FONT; const w=ctx.measureText(c.name).width+16;
  rr(x-w/2,y-size*0.75,w,size*1.5,size*0.6); ctx.fillStyle=c.color; ctx.fill(); txt(c.name,x,y+1,size,'#fff','center',true); }

/* ===================== 소리 ===================== */
let actx=null;
function au(){ if(!actx) actx=new (window.AudioContext||window.webkitAudioContext)(); return actx; }
function tone(f,d=0.15,type='sine',v=0.15,delay=0){ try{ const a=au(),o=a.createOscillator(),g=a.createGain(); o.type=type; o.frequency.value=f; const t0=a.currentTime+delay;
  g.gain.setValueAtTime(v*S.volume,t0); g.gain.exponentialRampToValueAtTime(0.0005,t0+d); o.connect(g).connect(a.destination); o.start(t0); o.stop(t0+d+0.02);}catch(e){} }
const SFX={
  star:()=>{tone(1318,0.12,'triangle',0.12);tone(1760,0.18,'triangle',0.1,0.06);},
  hit:()=>tone(150,0.3,'square',0.08),
  ok:()=>{[784,988,1175].forEach((f,i)=>tone(f,0.2,'triangle',0.13,i*0.08));},
  bad:()=>{tone(300,0.18,'sawtooth',0.06);tone(220,0.25,'sawtooth',0.06,0.12);},
  tick:()=>tone(880,0.05,'square',0.04),
  bell:()=>{[1568,2093].forEach((f,i)=>tone(f,0.6,'sine',0.08,i*0.02));},
  fanfare:()=>{[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,0.22,'triangle',0.13,i*0.12));},
  step:()=>tone(440,0.04,'triangle',0.04),
  join:()=>{tone(1047,0.1,'sine',0.12);tone(1568,0.25,'sine',0.1,0.08);},
};
// 배경음악 (공연 노래를 작게)
const bgm=new Audio(); bgm.loop=true; let bgmWant=null;
function playBgm(i,vol=0.18){ bgmWant=i; if(S.bgm===false) return; const src=SONGS[i].file; if(!bgm.src.endsWith(src)) bgm.src=src; bgm.playbackRate=1; bgm.volume=vol*S.volume; bgm.play().catch(()=>{}); bgmWant=i; }
function stopBgm(){ bgm.pause(); bgmWant=null; }
function toggleBgm(){ S.bgm=S.bgm===false; saveS(); if(!S.bgm) bgm.pause(); else if(bgmWant!=null) playBgm(bgmWant,0.18); }
// 읽어 주기
let koVoice=null;
function loadVoice(){ const v=speechSynthesis.getVoices().filter(x=>x.lang&&x.lang.toLowerCase().startsWith('ko')); const pr=[/sunhi.*natural|sunhi.*online/i,/natural|online/i,/google/i,/yuna|sora|heami/i]; koVoice=null; for(const r of pr){ koVoice=v.find(x=>r.test(x.name)); if(koVoice) break; } koVoice=koVoice||v[0]||null; }
if('speechSynthesis' in window){ loadVoice(); speechSynthesis.onvoiceschanged=loadVoice; }
let duckers=[];
function duck(on){ const f=on?0.25:1; if(!bgm.paused) bgm.volume=(S.bgm===false?0:0.18*S.volume)*f; for(const a of duckers) if(a&&a._base!=null) a.volume=a._base*f; }
function speak(t,opt={}){ try{ speechSynthesis.cancel(); t=String(t).replace(/[^\p{L}\p{N}\s.,!?~()]/gu,' '); const u=new SpeechSynthesisUtterance(t); u.lang='ko-KR';
  let v=koVoice; u.pitch=1;
  if(v) u.voice=v; u.rate=opt.rate||1.15; u.volume=S.volume; u.onstart=()=>duck(true); u.onend=()=>duck(false); u.onerror=()=>duck(false); speechSynthesis.speak(u);}catch(e){} }

/* ===================== 플레이어 / 연결 ===================== */
const P={};                 // ci -> {ci,pid,conn,kb,stars,input,mot,taps,connected}
let pending=[];            // 아직 캐릭터를 안 고른 연결
const room=Array.from({length:5},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[irand(0,31)]).join('');
let netStatus='연결 준비 중…', netOk=0;
const BROKERS=['wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt','wss://test.mosquitto.org:8081/mqtt'];
const conns={}, mqs=[];
function players(){ return CHARS.map((c,i)=>P[i]).filter(Boolean); }
function joined(){ return players().map(p=>p.ci); }
function joinAllowed(){ return [Lobby,MapScene].includes(scene)||paused; }
function getConn(pid){ if(!conns[pid]) conns[pid]={pid,open:true,last:performance.now(),via:null,dc:null,send(o){ if(this.dc&&this.dc.open){ try{ this.dc.send(o); return; }catch(e){} } const c=this.via||mqs.find(Boolean); if(c) c.publish('xg/'+room+'/p/'+pid,JSON.stringify(o)); }}; return conns[pid]; }
let peer=null;
function startPeer(){ if(typeof Peer==='undefined') return; try{ peer=new Peer('xgparty-'+room); peer.on('connection',dc=>{ dc.on('data',m=>{ if(!m||!m.pid) return; const conn=getConn(m.pid); conn.dc=dc; conn.last=performance.now(); clockSample(conn,m); if(m.t==='ping'){ conn.send({t:'pong',ts:m.ts,ht:performance.now()}); return; } onMsg(conn,m); }); dc.on('close',()=>{ for(const k in conns) if(conns[k].dc===dc) conns[k].dc=null; }); }); peer.on('error',()=>{}); }catch(e){} }
function startNet(){ startPeer(); if(typeof mqtt==='undefined'){ netStatus='인터넷 연결이 없어 폰을 쓸 수 없어요 (키보드로는 가능)'; return; } netStatus='서버에 연결하는 중…'; BROKERS.forEach((u,i)=>connectBroker(i));
  setTimeout(()=>{ if(!netOk) netStatus='서버에 연결하지 못했어요. 인터넷을 확인하고 새로고침 해 주세요'; },9000); }
function connectBroker(i){
  let c; try{ c=mqtt.connect(BROKERS[i],{clientId:'xgh_'+room+'_'+i+'_'+Math.random().toString(16).slice(2,6),clean:true,connectTimeout:8000,reconnectPeriod:4000}); }catch(e){ return; }
  c.on('connect',()=>{ if(!mqs[i]){ mqs[i]=c; netOk++; } c.subscribe('xg/'+room+'/h'); netStatus='폰으로 QR을 찍거나 주소에 들어와 방 번호를 넣어요'; if(!qrImg) makeQR(); });
  c.on('message',(t,buf)=>{ let m; try{ m=JSON.parse(buf.toString()); }catch(e){ return; } if(!m.pid) return; const conn=getConn(m.pid); conn.via=c; conn.last=performance.now(); clockSample(conn,m); if(m.t==='ping'){ conn.send({t:'pong',ts:m.ts,ht:performance.now()}); return; } onMsg(conn,m); });
}
function isOnline(p){ return p.kb||(p.conn&&performance.now()-p.conn.last<9000); }
function send(ci,o){ const p=P[ci]; if(p&&p.conn&&p.conn.open) p.conn.send(o); }
let curUI={};
function ui(ci,o){ curUI[ci]=o; send(ci,Object.assign({t:'ui',you:ci},o)); }
setInterval(()=>{ for(const ci of joined()) if(curUI[ci]&&P[ci].conn) send(ci,Object.assign({t:'ui',you:ci},curUI[ci])); },2500);   // 중계에서 빠진 화면 신호 다시 보내기
function uiAll(fn){ for(const ci of joined()) ui(ci,typeof fn==='function'?fn(ci):fn); }
function lobbyUI(conn,you=null){ if(conn&&conn.open) conn.send({t:'ui',mode:'lobby',you,taken:joined()}); }
function refreshLobby(){ for(const c of pending) lobbyUI(c); if(joinAllowed()) for(const ci of joined()) if(!P[ci].kb&&[Lobby,MapScene].includes(scene)) lobbyUI(P[ci].conn,ci); }
function sendStars(ci){ if(P[ci]) send(ci,{t:'stars',v:P[ci].stars}); }
function vib(ci,ms){ send(ci,{t:'vib',ms}); }
// 폰 시계 ↔ TV 시계 맞추기 (가장 빨리 도착한 메시지 기준)
function clockSample(conn,m){ if(typeof m.ts!=='number') return; const d=performance.now()-m.ts; conn.ds=(conn.ds||[]); conn.ds.push(d); if(conn.ds.length>40) conn.ds.shift(); conn.dmin=Math.min(...conn.ds); }
function onMsg(conn,m){
  if(m.t==='hello'){
    const ex=players().find(p=>p.pid===m.pid);
    if(ex){ ex.conn=conn; ex.connected=true; ex.input={}; if([Lobby,MapScene].includes(scene)) lobbyUI(conn,ex.ci); else send(ex.ci,Object.assign({t:'ui',you:ex.ci},curUI[ex.ci]||{mode:'wait',text:'TV를 봐요!'})); sendStars(ex.ci); return; }
    conn.pid=m.pid;
    if(joinAllowed()){ pending.push(conn); lobbyUI(conn); }
    else { conn.send({t:'ui',mode:'wait',you:null,text:'지금은 게임 중이에요.<br>지도 화면이 되면 들어갈 수 있어요!'}); pending.push(conn); }
    return;
  }
  if(m.t==='pick'){
    if(!joinAllowed()){ conn.send({t:'ui',mode:'wait',you:null,text:'지금은 게임 중이에요.<br>지도 화면이 되면 들어갈 수 있어요!'}); return; }
    const old=players().find(p=>p.conn===conn); const i=m.char;
    if(P[i]&&P[i].conn!==conn) return;
    if(old&&old.ci!==i){ delete P[old.ci]; }
    if(!P[i]) { P[i]={ci:i,pid:conn.pid,conn,kb:0,stars:0,input:{},mot:[],taps:0,connected:true}; SFX.join(); }
    pending=pending.filter(c=>c!==conn); refreshLobby(); lobbyUI(conn,i); sendStars(i); return;
  }
  const p=players().find(p=>p.conn===conn); if(!p) return;
  if(m.t==='btn'){ p.input[m.b]=!!m.d; p.pressT=typeof m.hts==='number'?Math.min(performance.now(),m.hts):((typeof m.ts==='number'&&conn.dmin!=null)?Math.min(performance.now(),m.ts+conn.dmin):performance.now()); if(m.d&&scene.onBtn) scene.onBtn(p.ci,m.b); }
  if(m.t==='ans'){ if(activeQuiz) activeQuiz.answer(p.ci,padIdx(activeQuiz.perm,p.ci,m.i)); else if(scene.onAns) scene.onAns(p.ci,m.i); }
  if(m.t==='tap'){ p.taps++; }
  if(m.t==='level'){ if(scene.onLevel) scene.onLevel(p.ci,m.i); }
  if(m.t==='mot'){ const now=performance.now(), n=m.s.length; m.s.forEach((s,k)=>p.mot.push({t:now-(n-1-k)*(60/Math.max(1,n)),a:s})); while(p.mot.length&&p.mot[0].t<now-4000) p.mot.shift(); }
}
function shakeLevel(ci,ms=300){ const p=P[ci]; if(!p) return 0; const now=performance.now(); let m=0; for(let k=p.mot.length-1;k>=0&&p.mot[k].t>now-ms;k--) m=Math.max(m,p.mot[k].a[6]); return m; }
// 키보드 플레이어 (폰 없을 때 / 시험용): K = WASD, L = 방향키
const KB=[null,{U:'KeyW',L:'KeyA',D:'KeyS',R:'KeyD'},{U:'ArrowUp',L:'ArrowLeft',D:'ArrowDown',R:'ArrowRight'}];
function addKB(n){ if(players().some(p=>p.kb===n)) return; const free=CHARS.map((c,i)=>i).find(i=>!P[i]); if(free==null) return; P[free]={ci:free,pid:'kb'+n,conn:null,kb:n,stars:0,input:{},mot:[],taps:0,connected:true}; SFX.join(); refreshLobby(); }
const keys={};
addEventListener('keydown',e=>{
  if(panelOpen()) return;
  if(e.code.startsWith('Arrow')||e.code==='Space') e.preventDefault();
  if(e.repeat) return; keys[e.code]=true; au();
  for(const p of players()) if(p.kb){ for(const b in KB[p.kb]) if(KB[p.kb][b]===e.code){ p.input[b]=true; p.taps++; p.pressT=performance.now(); kbAnswer(p.ci,b); if(scene.onBtn) scene.onBtn(p.ci,b); } }
  if(e.code==='KeyF'){ if(!document.fullscreenElement) document.documentElement.requestFullscreen().catch(()=>{}); else document.exitFullscreen(); return; }
  if(e.code==='KeyP'||e.code==='Escape'){ togglePause(); return; }
  if(e.code==='KeyB'){ toggleBgm(); return; }
  if(paused){ if(e.code==='KeyM') goMap(); return; }
  if(e.code==='KeyM'&&gameScenes().includes(scene)){ askMap=!askMap; return; }
  if(askMap){ if(e.code==='Enter') goMap(); return; }
  scene.key&&scene.key(e.code);
});
addEventListener('keyup',e=>{ keys[e.code]=false; for(const p of players()) if(p.kb) for(const b in KB[p.kb]) if(KB[p.kb][b]===e.code) p.input[b]=false; });
// 키보드 플레이어의 퀴즈 답: 위=1번, 왼쪽=2번, 오른쪽=3번, 아래=4번 / OX: 왼쪽=O, 오른쪽=X / 그림 3개: 왼쪽·위·오른쪽
function kbAnswer(ci,b){
  const q=activeQuiz; if(!q) return;
  if(q.kind==='ox') { if(b==='L') q.answer(ci,0); if(b==='R') q.answer(ci,1); }
  else if(q.kind==='pics') { const m={L:0,U:1,R:2}; if(b in m) q.answer(ci,m[b]); }
  else { const m={U:0,L:1,R:2,D:3}; if(b in m) q.answer(ci,m[b]); }
}
const mouse={x:0,y:0};
function toGame(e){const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};}
cv.addEventListener('mousemove',e=>Object.assign(mouse,toGame(e)));
cv.addEventListener('mousedown',e=>{ Object.assign(mouse,toGame(e)); au();
  for(const b of topButtons()) if(inBox(mouse,b)){ b.fn(); return; }
  if(paused){ for(const b of pauseButtons()) if(inBox(mouse,b)){ b.fn(); return; } return; }
  if(askMap){ goMap(); return; }
  if(scene.btns) for(const b of scene.btns) if(inBox(mouse,b)){ b.fn(); return; }
  scene.click&&scene.click(mouse.x,mouse.y);
});

/* ===================== 화면 위 버튼 (일시정지·맵·설정) ===================== */
let paused=false, askMap=false;
function gameScenes(){ return [GameIntro,Ski,Desert,Herod,Maze,Dance,QuizBreak]; }
function topButtons(){
  const b=[{x:W-58,y:8,w:48,h:44,label:'⚙',fn:openPanel},{x:W-112,y:8,w:48,h:44,label:S.bgm===false?'🔇':'🔊',fn:toggleBgm}];
  if(scene!==Lobby) b.push({x:W-166,y:8,w:48,h:44,label:paused?'▶':'⏸',fn:togglePause});
  if(gameScenes().includes(scene)) b.push({x:W-220,y:8,w:48,h:44,label:'🗺',fn:()=>{askMap=true;}});
  return b;
}
function drawTopButtons(){ for(const b of topButtons()){ const on=inBox(mouse,b); rr(b.x,b.y,b.w,b.h,12); ctx.fillStyle=on?'rgba(255,230,107,.95)':'rgba(0,0,0,.45)'; ctx.fill(); emoji(b.label,b.x+b.w/2,b.y+b.h/2+2,24); } }
function togglePause(){ if(scene===Lobby) return; paused=!paused; if(paused){ speechSynthesis.cancel(); if(scene.pauseAudio) scene.pauseAudio(true); refreshLobby(); } else { if(scene.pauseAudio) scene.pauseAudio(false); } }
function pauseButtons(){ return [
  {x:W/2-170,y:330,w:340,h:62,label:'▶ 계속 (P)',fn:togglePause},
  {x:W/2-170,y:405,w:340,h:62,label:'🗺 지도로 (M)',fn:goMap},
  {x:W/2-170,y:480,w:340,h:62,label:'⚙ 설정',fn:openPanel}]; }
function drawPause(){ ctx.fillStyle='rgba(0,0,0,.7)'; ctx.fillRect(0,0,W,H); txt('⏸ 일시정지',W/2,250,64,'#ffe66b');
  for(const b of pauseButtons()){ rr(b.x,b.y,b.w,b.h,16); ctx.fillStyle=inBox(mouse,b)?'#ffe66b':'#fff'; ctx.fill(); txt(b.label,b.x+b.w/2,b.y+b.h/2+2,26,'#7a1f1f','center',false); }
  txt('일시정지 중에는 늦게 온 사람도 QR로 들어올 수 있어요',W/2,590,20,'#dde'); }
function drawAskMap(){ ctx.fillStyle='rgba(0,0,0,.7)'; ctx.fillRect(0,0,W,H); panel(W/2-320,H/2-110,640,220,'#fff',24);
  txt('🗺 지금 게임을 멈추고 지도로 갈까요?',W/2,H/2-40,32,'#7a1f1f','center',false); txt('예: Enter / 클릭     아니오: M',W/2,H/2+30,24,'#444','center',false,false); }
function goMap(){ paused=false; askMap=false; activeQuiz=null; speechSynthesis.cancel(); if(scene.pauseAudio) scene.pauseAudio(true); if(scene.stop) scene.stop(); go(MapScene); }

/* ===================== 설정 패널 ===================== */
const panelEl=document.getElementById('panel');
const panelOpen=()=>panelEl.style.display==='flex';
function openPanel(){ for(const k of ['mapMode','levelMode','level','quizTime','quizPerBreak','mazeTarget','songSpeed','volume']) document.getElementById('s_'+k).value=S[k];
  document.getElementById('s_doubleStar').value=S.doubleStar?'1':'0';
  const sc=document.getElementById('scores'); sc.innerHTML=players().map(p=>`<span class="sc"><b style="color:${CHARS[p.ci].color}">${CHARS[p.ci].name}</b><input type="number" data-ci="${p.ci}" value="${p.stars}"></span>`).join('')||'아직 참가자가 없어요';
  panelEl.style.display='flex'; }
document.getElementById('p_save').onclick=()=>{ for(const k of ['mapMode','levelMode','songSpeed']) S[k]=document.getElementById('s_'+k).value;
  for(const k of ['level','quizTime','quizPerBreak','mazeTarget','volume']) S[k]=+document.getElementById('s_'+k).value;
  S.quizTime=clamp(S.quizTime,7,15); S.doubleStar=document.getElementById('s_doubleStar').value==='1'; saveS();
  document.querySelectorAll('#scores input').forEach(el=>{ const p=P[+el.dataset.ci]; if(p){ p.stars=Math.max(0,+el.value||0); sendStars(p.ci);} });
  panelEl.style.display='none'; };
document.getElementById('p_reset').onclick=()=>{ document.querySelectorAll('#scores input').forEach(el=>el.value=0); };

/* ===================== 점수 / 공통 연출 ===================== */
const floats=[];
function floatText(s,x,y,color='#ffe66b',size=28){ if(!/^[+-]\d+⭐$/.test(s)) return;   // 별 숫자만 표시
  for(const f of floats) if(Math.abs(f.x-x)<70&&Math.abs(f.y-y)<30) y=f.y-32;   // 겹치지 않게 위로 쌓기
  floats.push({s,x,y,color,size,t:1.2}); }
function drawFloats(dt){ for(const f of floats){ f.t-=dt; f.y-=40*dt; ctx.globalAlpha=clamp(f.t,0,1); txt(f.s,f.x,f.y,f.size,f.color); } ctx.globalAlpha=1; for(let i=floats.length-1;i>=0;i--) if(floats[i].t<=0) floats.splice(i,1); }
let doubleOn=false;
function inGame(){ return typeof Ski!=='undefined'&&[Ski,Desert,Herod,Maze,Dance].includes(scene); }
// 게임 중 별 = 그 게임 등수용(gstars). 총점(stars)은 등수 점수와 성경 문제로만 바뀜
function addTotal(ci,n){ const p=P[ci]; if(!p) return 0; p.stars+=n; sendStars(ci); return n; }
function addStar(ci,n,x,y,noDouble){ const p=P[ci]; if(!p) return 0; if(n>0&&doubleOn&&!noDouble) n*=2; let d;
  if(inGame()){ const b=p.gstars||0; p.gstars=Math.max(0,b+n); d=p.gstars-b; } else { p.stars+=n; d=n; sendStars(ci); }
  if(x!=null&&d!==0) floatText((d>0?'+':'')+d+'⭐',x,y,d>0?'#ffe66b':'#ff8a8a'); if(d>0){SFX.star();vib(ci,40);} else if(d<0){vib(ci,160);} return d; }
function sbLabel(ci,extra){ return (extra?'':(inGame()?'🌟'+(P[ci].gstars||0)+' · ':''))+'총 '+P[ci].stars+'점'+(extra?extra(ci):''); }
function scoreBar(extra){ // 화면 위쪽 실시간 순위 — 가운데 시간(⏱)과 오른쪽 버튼을 피해서 배치
  const list=joined().slice().sort((a,b)=>P[b].stars-P[a].stars); if(!list.length) return;
  ctx.font='bold 16px '+FONT;
  const ws=list.map(ci=>Math.max(130,Math.max(ctx.measureText(sbLabel(ci,extra)).width,ctx.measureText(CHARS[ci].name).width)+66));
  const areas=[[12,W/2-80],[W/2+80,W-232]], gap=8, avail=(areas[0][1]-areas[0][0])+(areas[1][1]-areas[1][0]);
  const layout=sc=>{ const pos=[]; let ai=0,x=areas[0][0]; for(const w0 of ws){ const w=w0*sc; if(x+w>areas[ai][1]){ if(ai===1) return null; ai=1; x=areas[1][0]; if(x+w>areas[1][1]) return null; } pos.push(x); x+=w+gap*sc; } return pos; };
  let sc=1, pos=layout(1); while(!pos&&sc>0.4){ sc-=0.05; pos=layout(sc); } if(!pos) pos=layout(sc=0.4)||ws.map((w,k)=>12+k*140);
  list.forEach((ci,k)=>{ const x=pos[k];
    ctx.save(); ctx.translate(x,8); ctx.scale(sc,sc); panel(0,0,ws[k],44,'rgba(0,0,0,.5)',14); drawChar(ci,24,42,40,'idle',0); txt(CHARS[ci].name,50,16,15,CHARS[ci].color,'left'); txt(sbLabel(ci,extra),50,34,16,'#ffe66b','left'); ctx.restore();
  });
}
function rankBy(scores){ // scores: ci->value (클수록 좋음) → 순위 배열
  return joined().slice().sort((a,b)=>(scores[b]??-1e9)-(scores[a]??-1e9)); }

/* ===================== 퀴즈 엔진 (모두 동시에 고르고 한꺼번에 공개) ===================== */
let activeQuiz=null;
function padResult(who,right){ for(const ci of who){ const ok=right.includes(ci); send(ci,{t:'sfx',ok}); vib(ci,ok?120:300); } }
/* 폰마다 보기 순서를 다르게 (커닝 방지) — perm[폰 위치]=원래 보기 번호 */
function shufIdx(n){ const a=[...Array(n).keys()]; for(let i=n-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function padIdx(perm,ci,i){ return perm&&perm[ci]&&!P[ci].kb?perm[ci][i]:i; }
function makeQuiz(q,opts={}){
  const kind=opts.kind||(q.ox?'ox':'choice');
  const o={ pts:{}, q, kind, t:0, time:opts.time||S.quizTime, phase:'ask', ans:{}, order:[], reveal:0, onEnd:opts.onEnd, reward:opts.reward,
    who:joined(), choices: kind==='ox'?[{label:'O',em:''},{label:'X',em:''}]:(opts.choices||q.o.map(s=>({label:s,em:''}))),
    answer(ci,i){ if(this.phase!=='ask'||!this.who.includes(ci)||this.ans[ci]===i) return; this.ans[ci]=i; this.order=this.order.filter(c=>c!==ci); this.order.push(ci); SFX.tick(); padUI(ci); if(this.who.every(c=>this.ans[c]!=null)) this.doReveal(); },
    doReveal(){ if(this.phase!=='ask') return; this.phase='reveal'; this.reveal=0; const right=this.who.filter(c=>this.ans[c]===this.q.a);
      if(right.length) SFX.ok(); else SFX.bad();
      const firsts=this.order.filter(c=>right.includes(c)); if(this.reward) this.reward(right,firsts); for(const c of this.who) this.pts[c]=addTotal(c,right.includes(c)?QUIZ_RIGHT:QUIZ_WRONG);
      uiAll(c=>({mode:'wait',text:(this.ans[c]===this.q.a?'⭕ 정답!':'❌ 아쉬워요')+'<br><small>'+(this.q.ref||'')+'</small>'})); padResult(this.who,right); },
    update(dt){ if(this.phase==='ask'){ this.t+=dt; if(this.t>=this.time) this.doReveal(); } else { this.reveal+=dt; if(this.reveal>(opts.revealTime||5)){ if(activeQuiz===this) activeQuiz=null; this.onEnd&&this.onEnd(); } } },
  };
  if(kind==='choice') o.perm=Object.fromEntries(o.who.map(ci=>[ci,shufIdx(o.choices.length)]));
  o.hideTV=kind==='choice'&&!opts.choices;   // 스키·사막은 화면에 답이 있어야 해서 TV에 보기 표시
  function padUI(ci){ const pm=o.perm&&o.perm[ci]; ui(ci,{mode:'quiz',q:q.q,ox:kind==='ox',opts:pm?pm.map(j=>o.choices[j]):o.choices,picked:o.ans[ci]==null?null:(pm?pm.indexOf(o.ans[ci]):o.ans[ci])}); }
  if(kind==='pics') o.who.forEach(ci=>ui(ci,{mode:'pics',q:q.q,opts:o.choices,picked:null}));
  else o.who.forEach(padUI);
  if(kind==='pics') o.answer=function(ci,i){ if(this.phase!=='ask'||!this.who.includes(ci)||this.ans[ci]===i) return; this.ans[ci]=i; this.order=this.order.filter(c=>c!==ci); this.order.push(ci); SFX.tick(); ui(ci,{mode:'pics',q:q.q,opts:this.choices,picked:i}); if(this.who.every(c=>this.ans[c]!=null)) this.doReveal(); };
  speak(q.q);
  activeQuiz=o; return o;
}
function drawQuiz(o,compact=false){
  const y0=compact?90:110;
  panel(60,y0,W-120,compact?470:540,'rgba(255,250,235,.97)',24);
  ctx.save(); const L=wrap(o.q.q,W-220,compact?34:40); L.forEach((l,i)=>txt(l,W/2,y0+50+i*48,compact?34:40,'#3a1010','center',false)); ctx.restore();
  let ty=y0+50+L.length*48; if(o.q.ref){ if(o.phase==='reveal') txt('📖 '+o.q.ref,W/2,ty-6,22,'#8a5a2a','center',false); ty+=30; }   // 구절은 정답 공개 때만
  if(o.phase==='ask'){ const r=clamp(1-o.t/o.time,0,1); rr(W/2-300,ty-10,600,12,6); ctx.fillStyle='#ddd'; ctx.fill(); rr(W/2-300,ty-10,600*r,12,6); ctx.fillStyle=r<0.3?'#e74c3c':'#2ecc71'; ctx.fill(); }
  if(o.hideTV&&o.phase==='ask'){ txt('📱 보기는 각자 폰에서 골라요',W/2,ty+90,40,'#7a1f1f','center',false); txt('폰마다 보기 순서가 달라요 — 옆 사람 따라 누르면 틀려요! 😉',W/2,ty+150,26,'#8a5a2a','center',false); }
  else {
  const n=o.choices.length, cols=o.kind==='ox'?2:(n===3?3:2), bw=o.kind==='ox'?360:(cols===3?340:500), bh=o.kind==='ox'?170:(compact?92:100);
  const gx=(W-cols*bw-(cols-1)*24)/2;
  o.choices.forEach((c,i)=>{ const col=i%cols,row=Math.floor(i/cols); const x=gx+col*(bw+24), y=ty+20+row*(bh+18);
    const correct=o.phase==='reveal'&&i===o.q.a;
    rr(x,y,bw,bh,18); ctx.fillStyle=correct?'#c8ffd2':(o.phase==='reveal'?'#eee':'#fff'); ctx.fill(); ctx.lineWidth=correct?6:3; ctx.strokeStyle=correct?'#2e8b57':'#7a1f1f'; ctx.stroke();
    if(o.kind==='ox') txt(c.label,x+bw/2,y+bh/2,120,i===0?'#2a6ad8':'#d8322a','center',false);
    else { if(c.em) emoji(c.em,x+40,y+bh/2,40); const ls=wrap(c.label,bw-(c.em?110:50),26).slice(0,2); ls.forEach((l,k)=>txt(l,x+(c.em?bw/2+25:bw/2),y+bh/2+(k-(ls.length-1)/2)*30,26,'#222','center',false)); }
    if(o.phase==='reveal'){ const who=o.who.filter(ci=>o.ans[ci]===i); who.forEach((ci,k)=>drawChar(ci,x+bw-30-k*40,y+bh-4,52,correct?'common:win':'common:lose',o.reveal)); }
  }); }
  // 답한 사람 표시
  const by=y0+(compact?470:540)-34; let bx=W/2-joined().length*70/2;
  for(const ci of o.who){ drawChar(ci,bx+35,by+22,46,'idle',0,false,o.ans[ci]!=null||o.phase==='reveal'?1:0.35); if(o.phase==='reveal'){ const v=o.pts[ci]||0; txt((v>0?'+':'')+v,bx+58,by-8,22,v>0?'#2e8b57':'#c0392b','center',false); } else if(o.ans[ci]!=null) txt('✔',bx+58,by-8,22,'#2e8b57','center',false); bx+=70; }
}

/* ===================== 장면 관리 ===================== */
let scene=null;
function go(s,...a){ scene=s; s.btns=null; if(typeof Ski!=='undefined'&&[Ski,Desert,Herod,Maze,Dance].includes(s)) for(const c of joined()) P[c].gstars=0; s.enter&&s.enter(...a); }
let journey=0;     // 지금 있는 지점 번호
let lastGameAt=0;

// ---------- 로비 ----------
let qrImg=null;
const VER='58';
function padBase(){ return location.href.split('?')[0].split('#')[0].replace(/[^/]*$/,'')+'pad.html'; }
function padURL(){ return padBase()+'?r='+room+'&v='+VER; }
function makeQR(){ try{ const q=qrcode(0,'M'); q.addData(padURL()); q.make(); const im=new Image(); im.src=q.createDataURL(8,2); qrImg=im; }catch(e){} }
const Lobby={
  enter(){ this.t=0; uiAll(()=>({mode:'lobby',taken:joined()})); refreshLobby(); playBgm(0,0.18);
    this.btns=[{x:W/2+60,y:600,w:400,h:76,label:'▶ 시작하기 (Enter)',fn:()=>this.start()},{x:W/2+60,y:60,w:300,h:52,size:22,label:'🔊 배경음악 켜기/끄기 (B)',fn:toggleBgm}]; },
  start(){ if(!joined().length){ this.warn=2; SFX.bad(); return; } stopBgm(); journey=0; go(Intro); },
  update(dt){ this.t+=dt; if(this.warn>0) this.warn-=dt; },
  key(k){ if(k==='Enter') this.start(); if(k==='KeyK') addKB(1); if(k==='KeyL') addKB(2); },
  draw(){
    drawBg('title'); drawSnow(0.6); txt('v'+VER,W-20,H-14,16,'rgba(255,255,255,.6)','right');
    txt('🎁 아기 예수님께 선물 배달',W/2+260,175,46,'#ffe66b'); txt('Happy Birthday, Jesus!',W/2+260,228,34,'#fff'); txt(S.bgm===false?'배경음악 꺼짐':'배경음악 켜짐',W/2+380,86,18,'#ccd','left');
    panel(40,60,440,600,'rgba(255,255,255,.95)',24);
    txt('📱 폰으로 QR을 찍어요',260,105,28,'#7a1f1f','center',false);
    if(qrImg&&qrImg.complete) ctx.drawImage(qrImg,90,135,340,340); else txt('QR 준비 중…',260,300,24,'#555','center',false,false);
    txt('방 번호 '+room,260,505,30,'#a8242b','center',false);
    txt('QR이 안 되면 폰에서 이 주소로:',260,540,15,'#444','center',false,false); txt(padBase().replace(/^https?:\/\//,''),260,560,15,'#1f3c7a','center',false);
    wrap(netStatus,400,15,false).forEach((l,i)=>txt(l,260,585+i*20,15,'#666','center',false,false));
    if(location.protocol==='file:') txt('※ 파일로 열면 폰 연결이 안 돼요 (GitHub 주소로)',260,625,15,'#c0392b','center',false);
    txt('폰 없을 때: K = 키보드(WASD) · L = 키보드(방향키)',260,645,13,'#666','center',false,false);
    // 자리
    const xs=[560,700,840,980,1120];
    CHARS.forEach((c,i)=>{ const on=!!P[i]; const x=xs[i];
      ctx.save(); if(!on) ctx.globalAlpha=0.3; drawChar(i,x,500,170,on?'common:wave':'idle',this.t); ctx.restore();
      nameTag(i,x,530,20); txt(on?(P[i].kb?'⌨ 키보드':(isOnline(P[i])?(P[i].conn&&P[i].conn.dc&&P[i].conn.dc.open?'⚡ 직접':'📡 중계'):'📵 끊김')):'대기',x,565,18,on?'#7cff9b':'#99a'); });
    txt(`참가 ${joined().length}명 / 최대 5명`,W/2+260,290,24,'#fff');
    if(this.warn>0) txt('먼저 한 명 이상 들어와야 해요!',W/2+260,330,24,'#ff8a8a');
  }
};

// ---------- 하늘의 말씀 ----------
const Intro={
  enter(){ this.t=0; this.i=-1; this.lt=0; uiAll({mode:'wait',text:'☁️ 하늘을 봐요!'}); SFX.bell(); },
  update(dt){ this.t+=dt; this.lt+=dt; if(this.i===-1&&this.t>1.4){ this.i=0; this.lt=0; speak(GOD_LINES[0],{rate:1}); }
    if(this.i>=0&&this.i<GOD_LINES.length&&this.lt>3.2&&(!speechSynthesis.speaking||this.lt>9)) this.next(); if(this.i===GOD_LINES.length&&this.lt>2.8) this.done(); },
  next(){ if(this.i<0) return; this.i++; this.lt=0; if(this.i<GOD_LINES.length){ speak(GOD_LINES[this.i],{rate:1}); SFX.bell(); } else if(this.i===GOD_LINES.length){ speak(MANDU_GO,{rate:1.05}); SFX.join(); } else this.done(); },
  done(){ go(MapScene,true); },
  key(k){ if(k==='Enter'||k==='Space') this.next(); },
  click(){ this.next(); },
  draw(){
    const open=clamp((this.t-0.3)/1.2,0,1);
    if(!drawBg('intro')){ const g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'#0b1a45'); g.addColorStop(0.6,'#2c4a8a'); g.addColorStop(1,'#6b7fb8'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); }
    ctx.save(); ctx.globalAlpha=open; const rg=ctx.createRadialGradient(W/2,-40,20,W/2,-40,520); rg.addColorStop(0,'rgba(255,248,210,1)'); rg.addColorStop(1,'rgba(255,248,210,0)'); ctx.fillStyle=rg; ctx.fillRect(0,0,W,H);
    for(let i=0;i<9;i++){ const a=(i-4)*0.16+Math.sin(this.t*0.6+i)*0.02; ctx.fillStyle='rgba(255,245,200,0.10)'; ctx.beginPath(); ctx.moveTo(W/2,-40); ctx.lineTo(W/2+Math.sin(a)*900-50,H); ctx.lineTo(W/2+Math.sin(a)*900+50,H); ctx.fill(); } ctx.restore();
    const cloud=(x,y,s)=>{ ctx.fillStyle='rgba(235,240,255,.92)'; [[0,0,1],[0.7,0.1,0.8],[-0.7,0.12,0.75],[0.35,-0.35,0.7],[-0.3,-0.3,0.65]].forEach(([dx,dy,r])=>{ctx.beginPath();ctx.arc(x+dx*s,y+dy*s,r*s*0.6,0,7);ctx.fill();}); };
    const sp=open*220; cloud(W/2-200-sp,90,120); cloud(W/2+200+sp,90,120); cloud(W/2-460-sp*0.5,150,90); cloud(W/2+460+sp*0.5,150,90);
    ctx.fillStyle='#e8eefc'; ctx.beginPath(); ctx.ellipse(W/2,H+140,W*0.75,250,0,0,7); ctx.fill();
    const xs=[W/2-360,W/2-180,W/2,W/2+180,W/2+360];
    CHARS.forEach((c,i)=>{ const hop=(i===2&&this.i===GOD_LINES.length)?Math.abs(Math.sin(this.lt*9))*-22:0; ctx.save(); if(!P[i]) ctx.globalAlpha=0.35; drawChar(i,xs[i],H-40+hop,150,i===2&&this.i===GOD_LINES.length?'common:win':'idle',this.t); ctx.restore(); });
    if(this.i>=0&&this.i<GOD_LINES.length){ const a=clamp(this.lt*2,0,1); const ls=wrap(GOD_LINES[this.i],1000,54);
      ctx.save(); ctx.globalAlpha=a*0.55; rr(W/2-560,190,1120,90+ls.length*66,30); ctx.fillStyle='#1a2a5a'; ctx.fill(); ctx.restore();
      txt('하나님 아버지의 말씀',W/2,222,24,'#ffe9a0'); ctx.save(); ctx.globalAlpha=a; ctx.shadowColor='rgba(255,220,100,.9)'; ctx.shadowBlur=24; ls.forEach((l,j)=>txt(l,W/2,290+j*66,54,'#fffbe6')); ctx.restore(); }
    if(this.i===GOD_LINES.length){ const bx=xs[2], by=H-260; panel(bx-240,by-55,480,86,'#fff',24); ctx.fillStyle='#fff'; ctx.beginPath(); ctx.moveTo(bx-20,by+30); ctx.lineTo(bx,by+58); ctx.lineTo(bx+20,by+30); ctx.fill(); txt(MANDU_GO,bx,by-12,34,'#c0392b','center',false); }
    txt('Enter / 클릭 ▶',W-180,H-24,18,'#fff','right');
  }
};

// ---------- 지도 ----------
const MapScene={
  enter(fromIntro){ this.t=0; this.walk=null; this.auto=-1; activeQuiz=null; doubleOn=false; refreshLobby();
    uiAll(ci=>({mode:'wait',text:'🗺 지도를 봐요!'})); for(const c of pending) lobbyUI(c);
    if(bgm.paused) playBgm(irand(0,SONGS.length-1));
    if(S.mapMode==='journey'){ if(journey<STOPS.length-1){ this.walk={from:journey,to:journey+1,t:0}; } else this.auto=-1; }
    this.btns=[{x:20,y:H-70,w:230,h:54,size:20,label:'🏠 처음 화면으로',fn:()=>go(Lobby)}]; if(S.mapMode==='journey') this.btns.push({x:W/2-170,y:640,w:340,h:60,label:journey>=STOPS.length-1?'🎁 엔딩 보기 (Enter)':'▶ 다음으로 (Enter)',fn:()=>this.next()});
  },
  next(){ if(this.walk&&this.walk.t<1) { this.walk.t=1; return; } if(journey>=STOPS.length-1){ stopBgm(); go(Ending); return; } if(this.walk){ journey=this.walk.to; this.walk=null; } go(GameIntro,STOPS[journey].id); },
  update(dt){ this.t+=dt; if(this.walk&&this.walk.t<1){ this.walk.t=Math.min(1,this.walk.t+dt/2.4); if(Math.floor(this.t*4)!==Math.floor((this.t-dt)*4)) SFX.step(); if(this.walk.t>=1){ this.auto=4; } }
    if(this.auto>0){ this.auto-=dt; if(this.auto<=0) this.next(); } },
  key(k){ if(k==='Enter'||k==='Space') this.next(); const n=['Digit1','Digit2','Digit3','Digit4','Digit5'].indexOf(k); if(n>=0) this.pick(n+1); if(k==='KeyE'){ stopBgm(); go(Ending);} },
  pick(i){ this.walk=null; this.auto=-1; journey=i; SFX.ok(); go(GameIntro,STOPS[i].id); },
  hitStop(x,y){ return STOPS.findIndex((s,i)=>i>0&&(Math.hypot(x-s.x,y-s.y)<46||(Math.abs(x-s.x)<82&&y>s.y+36&&y<s.y+96))); },
  click(x,y){ const i=this.hitStop(x,y); if(i>0) this.pick(i); },
  draw(){
    if(!drawBg('map')) drawMapBg(this.t);
    // 길
    if(!IMG.bg_map){ ctx.save(); ctx.setLineDash([14,12]); ctx.lineWidth=7; ctx.strokeStyle='rgba(122,60,20,.75)'; ctx.beginPath(); STOPS.forEach((s,i)=>i?ctx.lineTo(s.x,s.y):ctx.moveTo(s.x,s.y)); ctx.stroke(); ctx.restore(); }
    STOPS.forEach((s,i)=>{ const done=i<=journey; const cur=i===journey; ctx.beginPath(); ctx.arc(s.x,s.y,cur?34:28,0,7); ctx.fillStyle=done?'#ffe66b':'#fff'; ctx.fill(); ctx.lineWidth=5; ctx.strokeStyle='#7a1f1f'; ctx.stroke();
      const hov=i>0&&this.hitStop(mouse.x,mouse.y)===i; if(hov){ ctx.save(); ctx.shadowColor='#ffe66b'; ctx.shadowBlur=30; ctx.beginPath(); ctx.arc(s.x,s.y,42,0,7); ctx.fillStyle='rgba(255,230,107,.6)'; ctx.fill(); ctx.restore(); }
      emoji(['🏠','⛷️','🐫','👑','🏘️','⭐'][i],s.x,s.y+2,30); panel(s.x-80,s.y+40,160,52,hov?'rgba(122,31,31,.85)':'rgba(0,0,0,.55)',14); txt(s.name,s.x,s.y+58,20,'#fff'); txt(s.sub,s.x,s.y+80,15,'#ffe66b'); if(i>0) txt(String(i),s.x+30,s.y-30,20,'#fff'); });
    // 캐릭터 무리
    let pos; if(this.walk){ const a=STOPS[this.walk.from], b=STOPS[this.walk.to], e=this.walk.t; pos={x:a.x+(b.x-a.x)*e,y:a.y+(b.y-a.y)*e}; } else pos=STOPS[journey];
    const js=joined(); js.forEach((ci,k)=>drawChar(ci,pos.x-((js.length-1)*26)/2+k*26,pos.y-30,70,this.walk&&this.walk.t<1?'run':'idle',this.t+k,this.walk&&STOPS[this.walk.to].x<STOPS[this.walk.from].x));
    // 순위표
    const ry=H-80-joined().length*52; panel(W-300,ry,280,60+joined().length*52,'rgba(255,250,235,.95)',20); txt('🏆 지금 순위',W-160,ry+30,24,'#7a1f1f','center',false);
    rankBy(Object.fromEntries(joined().map(c=>[c,P[c].stars]))).forEach((ci,k)=>{ const y=ry+75+k*52; txt((k+1)+'',W-275,y,22,'#a8242b','center',false); drawChar(ci,W-235,y+22,46,'idle',0); txt(CHARS[ci].name,W-205,y,22,'#222','left',false); txt('⭐ '+P[ci].stars,W-40,y,22,'#b8860b','right',false); });
    if(!paused){ panel(W/2-290,12,580,38,'rgba(0,0,0,.5)',14); txt('👆 장소를 누르면 그 게임을 바로 해요 (숫자키 1~5 · E = 엔딩)',W/2,31,19,'#fff'); }
    if(pending.length&&!paused) txt('📱 새로 들어온 사람은 폰에서 캐릭터를 골라요',W/2,70,20,'#7cff9b');
  }
};
function drawMapBg(t){
  const g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'#9fd3f0'); g.addColorStop(1,'#cfe9f7'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#f3e2b3'; ctx.beginPath(); ctx.moveTo(0,330); ctx.bezierCurveTo(200,260,380,120,620,150); ctx.bezierCurveTo(820,100,950,60,1060,120); ctx.lineTo(1080,330); ctx.bezierCurveTo(900,420,700,470,500,560); ctx.bezierCurveTo(300,650,120,700,0,720); ctx.fill();
  ctx.fillStyle='#e9d08f'; ctx.beginPath(); ctx.ellipse(650,330,230,110,-0.2,0,7); ctx.fill();
  ctx.fillStyle='#f7fbff'; ctx.beginPath(); ctx.moveTo(840,230); ctx.lineTo(900,110); ctx.lineTo(950,190); ctx.lineTo(1000,100); ctx.lineTo(1060,230); ctx.fill();
  ctx.fillStyle='#bfe3a5'; ctx.beginPath(); ctx.ellipse(1170,260,90,130,0.2,0,7); ctx.fill();
  emoji('🌵',600,360,30); emoji('🐪',720,280,30); emoji('🌴',380,430,30); emoji('🏔️',980,150,40); emoji('🌊',1080,420,40);
}

// ---------- 게임 소개 (난이도 정하기) ----------
const GAME_INFO={
  ski:   {title:'설원 산맥 · 스키', how:['📱 ◀ ▶ 버튼으로 좌우 이동','⭐ 별을 많이 모을수록 높은 등수','중간에 문 4개 퀴즈 (정답 +3점 · 오답 -2점)'], pad:'lr'},
  desert:{title:'실크로드 사막 · 그림 갈래길', how:['📱 ◀ ▶ 로 짐승 피하고 ⭐ 모으기','갈래길이 나오면 폰에서 정답 고르기','틀린 길로 가면 짐승이 쫓아와요'], pad:'lr'},
  herod: {title:'예루살렘 · 헤롯왕 병사 피하기', how:['📱 폰을 흔들면 앞으로 달려요 (세게 = 빨리)','💂 병사를 피해요 · ⭐ 잠깐 나타나는 별을 먹으면 앞으로 쭉!','한 명이 성문에 들어가면 끝! 나머지는 달린 거리로 등수'], pad:'shake'},
  maze:  {title:'베들레헴 · 마굿간 미로', how:['📱 화살표를 누를 때마다 한 칸씩 움직여요','별빛 조각을 모으고, 문제를 맞혀 🔑 열쇠를 받아야 마굿간 문이 열려요','⭐ 큰 별이나 📖 성경책을 먹으면 병사가 도망가요'], pad:'dpad'},
  dance: {title:'마굿간 앞 · 예수님 앞 공연', how:['🎵 아래에서 올라오는 화살표가 위 선에 닿을 때','📱 폰에서 같은 화살표 버튼을 눌러요 (두 개는 동시에!)','PERFECT · GOOD · COMBO로 점수를 모아요'], pad:'pump'},
};
let curLevel=2;
const GameIntro={
  enter(id){ this.id=id; this.t=0; this.info=GAME_INFO[id]; this.phase='show'; this.picker=null; SFX.bell(); if(bgm.paused) playBgm(irand(0,SONGS.length-1));
    curLevel=S.level; uiAll({mode:'wait',text:this.info.title+'<br>곧 시작해요!'}); },
  setLevel(i){ if(this.phase!=='pick') return; curLevel=i; S.level=i; saveS(); this.phase='show'; this.t=2; this.btns=[]; SFX.ok(); uiAll({mode:'wait',text:'난이도: '+LEVELS[i]+'<br>곧 시작해요!'}); },
  onLevel(ci,i){ this.setLevel(i); },
  update(dt){ this.t+=dt; if(this.phase==='pick') return; if(this.t>5) this.start(); },
  start(){ go({ski:Ski,desert:Desert,herod:Herod,maze:Maze,dance:Dance}[this.id]); },
  key(k){ if(this.phase==='pick'){ const n=+String(k).replace('Digit','').replace('Numpad',''); if(n>=1&&n<=5) this.setLevel(n-1); else if(k==='Enter') this.setLevel(S.level); return; } if(k==='Enter') this.start(); },
  draw(){
    if(!drawBg('map')) drawMapBg(this.t); ctx.fillStyle='rgba(10,20,50,.78)'; ctx.fillRect(0,0,W,H);
    txt(this.info.title,W/2,150,56,'#ffe66b'); this.info.how.forEach((l,i)=>txt(l,W/2,250+i*56,34));
    if(this.phase==='pick'){ txt('난이도를 골라요! (화면 클릭 · 숫자키 1~5 · 아무 폰에서나)',W/2,440,30,'#7cff9b'); }
    else { txt('난이도: '+LEVELS[curLevel],W/2,450,32,'#7cff9b'); const c=Math.ceil(5-this.t); txt(c>3?'준비!':String(Math.max(1,c)),W/2,560,80,'#fff'); }
    const js=joined(); js.forEach((ci,k)=>drawChar(ci,W/2-(js.length-1)*80+k*160,H-10,110,'common:wave',this.t));
  }
};

// ---------- 지점 사이 퀴즈 ----------
let quizBag=[];
function topicOf(q){ const t=(q.ref||'')+' '+q.q+' '+(q.o||[]).join(' '); return TOPICS.find(k=>t.includes(k))||'기타'; }
let usedTopics=new Set();
// 문제 고르기: 이 PC 브라우저에 '이미 낸 문제'를 기억해서, 다음에 열어도 안 푼 문제부터. 같은 성경 장은 연달아 안 나오게.
let qMem=(()=>{ try{ return JSON.parse(localStorage.getItem('xg_usedQ')||'[]'); }catch(e){ return []; } })(); const recentCh=[];
function chOf(q){ const m=(q.ref||'').match(/^\s*([^\s\d:]+)\s*(\d+)/); return m?m[1]+m[2]:'?'+q.q.slice(0,8); }
function nextQuiz(filter){ const pool=QUIZZES.filter(q=>!filter||filter(q)); let fresh=pool.filter(q=>!qMem.includes(q.q));
  if(!fresh.length){ qMem=qMem.filter(t=>!pool.some(q=>q.q===t)); fresh=pool; }
  const cand=shuffle(fresh); const pick=cand.find(q=>!recentCh.includes(chOf(q)))||cand[0];
  qMem.push(pick.q); try{ localStorage.setItem('xg_usedQ',JSON.stringify(qMem)); }catch(e){}
  recentCh.push(chOf(pick)); if(recentCh.length>4) recentCh.shift(); return pick; }
function resetQuizMemory(){ qMem=[]; recentCh.length=0; try{ localStorage.removeItem('xg_usedQ'); }catch(e){} }
// 가장 먼저 맞힌 사람 알림
let fastMsg=null;
function drawFastMsg(dt){ if(!fastMsg) return; fastMsg.t-=dt; if(fastMsg.t<=0){ fastMsg=null; return; } ctx.globalAlpha=clamp(fastMsg.t,0,1); panel(W/2-270,58,540,46,'rgba(122,31,31,.92)',16); txt(fastMsg.s,W/2,81,24,'#ffe66b'); ctx.globalAlpha=1; }
function firstBonus(ci){ /* 가장 먼저 맞힌 사람 +1 → 없앰 */ }
function nextQuizOld(filter){ if(!quizBag.length) quizBag=shuffle(QUIZZES.map((q,i)=>i)); let idx=quizBag.findIndex(i=>!filter||filter(QUIZZES[i])); if(idx<0){ quizBag=shuffle(QUIZZES.map((q,i)=>i)); idx=quizBag.findIndex(i=>!filter||filter(QUIZZES[i])); } const qi=quizBag.splice(idx,1)[0]; return QUIZZES[qi]; }
const QuizBreak={
  enter(after){ this.after=after; this.n=0; this.total=S.quizPerBreak; this.t=0; if(this.total<=0){ after(); return; } this.ask(); },
  ask(){ this.n++; const q=nextQuiz(); this.quiz=makeQuiz(q,{noFirst:true,reward:(right,order)=>{ this.fast=null; },
    onEnd:()=>{ if(this.n<this.total) this.ask(); else this.after(); }}); this.fast=null; },
  update(dt){ this.t+=dt; if(this.quiz&&activeQuiz===this.quiz) this.quiz.update(dt); },
  draw(){ drawBg('intro'); drawSnow(0.5); txt('📖 성경 퀴즈 '+this.n+'/'+this.total+'  ·  정답 +3점, 틀리거나 안 고르면 -2점',W/2,40,24,'#ffe66b'); if(this.quiz) drawQuiz(this.quiz);
    if(this.quiz&&this.quiz.phase==='reveal'&&this.fast!=null) txt('⚡ 가장 빨리 맞힌 사람: '+CHARS[this.fast].name,W/2,H-24,22,'#7cff9b'); }
};

// ---------- 순위 (게임 끝) ----------
const RankScene={
  enter(title,order,detail,sc){ this.t=0; this.title=title; this.order=order; this.detail=detail||{}; this.bonus={}; this.place={};
    // 같은 기록이면 같은 등수
    order.forEach((ci,k)=>{ let pl=k; if(sc&&k>0&&sc[ci]===sc[order[k-1]]) pl=this.place[order[k-1]]; this.place[ci]=pl; const b=RANK_BONUS[pl]||0; this.bonus[ci]=b; addTotal(ci,b); }); SFX.fanfare();
    uiAll(ci=>({mode:'wait',text:(this.place[ci]+1)+'등! 등수 점수 +'+(this.bonus[ci]||0)+'점'})); },
  update(dt){ this.t+=dt; if(this.t>7) this.next(); },
  next(){ if(S.mapMode==='journey'&&journey<STOPS.length-1) go(QuizBreak,()=>go(MapScene)); else go(MapScene); },
  key(k){ if(k==='Enter'&&this.t>1.5) this.next(); },
  draw(){ drawBg('intro'); drawSnow();
    txt('🏁 '+this.title+' 결과',W/2,80,46,'#ffe66b');
    this.order.forEach((ci,k)=>{ const y=160+k*95; panel(W/2-420,y,840,82,k===0?'rgba(255,230,107,.3)':'rgba(255,255,255,.1)',20);
      const pl=this.place[ci]??k; txt((pl+1)+'등',W/2-370,y+41,36,pl===0?'#ffe66b':'#fff'); drawChar(ci,W/2-280,y+80,76,pl===0?'common:win':'idle',this.t);
      txt(CHARS[ci].name,W/2-220,y+30,30,CHARS[ci].color,'left'); txt(this.detail[ci]||'',W/2-220,y+60,20,'#dde','left');
      txt('+'+(this.bonus[ci]||0)+'점',W/2+250,y+41,32,'#7cff9b','right'); txt('총점 '+P[ci].stars,W/2+400,y+41,26,'#ffe66b','right'); });
    txt('Enter ▶',W-120,H-30,20,'#ccd'); }
};

// ---------- 엔딩 / 시상 ----------
const Ending={
  enter(){ this.t=0; SFX.bell(); speak('아기 예수님께 선물을 드렸어요. 메리 크리스마스!'); uiAll({mode:'wait',text:'🎁 아기 예수님께 선물을 드려요'}); playBgm(0,0.25); },
  update(dt){ this.t+=dt; if(this.t>8) go(Awards); },
  key(k){ if(k==='Enter'&&this.t>2) go(Awards); },
  draw(){ drawStable(this.t,1);
    const js=joined(), n=js.length;
    if(this.t>3.2) js.forEach((ci,k)=>{ const gx=W/2+(k-(n-1)/2)*44; const drop=clamp((this.t-3.2-k*0.25)*3,0,1); if(drop>0) emoji('🎁',gx,560-(1-drop)*60,38); });
    js.forEach((ci,k)=>{ const tx=W/2+(k-(n-1)/2)*150; const from=tx<W/2?-120:W+120; const e=clamp(this.t/2.6,0,1); const x=from+(tx-from)*e;
      drawChar(ci,x,690,130,e<1?'run':(this.t>3?'common:give':'common:gift'),this.t+k,from>W/2&&e<1); nameTag(ci,x,700,14); });
    if(this.t>3.4){ txt('다 함께 아기 예수님께 선물을 드렸어요!',W/2,110,46,'#ffe66b'); txt('메리 크리스마스! 🎄',W/2,175,40,'#fff'); } }
};
function drawStable(t,glow){
  if(drawBg('stage')){ const g=ctx.createRadialGradient(W/2,470,10,W/2,470,240); g.addColorStop(0,`rgba(255,235,160,${0.35*glow})`); g.addColorStop(1,'rgba(255,235,160,0)'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); return; }
  nightSky(); bigStar(W/2+40,70,34+Math.sin(t*3)*3);
  ctx.fillStyle='rgba(255,240,150,.12)'; ctx.beginPath(); ctx.moveTo(W/2+40,70); ctx.lineTo(W/2-260,560); ctx.lineTo(W/2+340,560); ctx.fill();
  ctx.fillStyle='#c9a96e'; ctx.fillRect(0,560,W,H-560);
  ctx.fillStyle='#6d4c2f'; ctx.fillRect(W/2-300,290,600,270); ctx.fillStyle='#4a2f1a'; ctx.beginPath(); ctx.moveTo(W/2-360,300); ctx.lineTo(W/2,170); ctx.lineTo(W/2+360,300); ctx.fill();
  ctx.fillStyle='#2b1d10'; ctx.fillRect(W/2-240,340,480,220);
  const g=ctx.createRadialGradient(W/2,500,10,W/2,500,200); g.addColorStop(0,`rgba(255,240,170,${0.9*glow})`); g.addColorStop(1,'rgba(255,240,170,0)'); ctx.fillStyle=g; ctx.fillRect(W/2-240,340,480,220);
  ctx.fillStyle='#a0703c'; ctx.fillRect(W/2-70,500,140,50); ctx.fillStyle='#f1d27a'; ctx.fillRect(W/2-76,490,152,14);
  emoji('👶',W/2,480,56); emoji('🐑',W/2-170,520,56); emoji('🫏',W/2+170,515,60);
}
const Awards={
  enter(){ this.t=0; SFX.fanfare(); this.order=rankBy(Object.fromEntries(joined().map(c=>[c,P[c].stars])));
    if(this.order[0]!=null) speak('우승은 '+CHARS[this.order[0]].name+'님!');
    uiAll(ci=>({mode:'wait',text:'🏆 '+(this.order.indexOf(ci)+1)+'등<br>⭐ '+P[ci].stars})); this.conf=Array.from({length:120},()=>({x:rand(0,W),y:rand(-H,0),v:rand(80,200),r:rand(0,6),c:pick(['#ffe66b','#ff6b8a','#7cff9b','#6bc8ff','#fff'])}));
    this.btns=[{x:W/2-360,y:640,w:340,h:60,label:'🔁 처음부터 (점수 0)',fn:()=>{ players().forEach(p=>{p.stars=0;sendStars(p.ci);}); journey=0; go(Lobby);} },{x:W/2+20,y:640,w:340,h:60,label:'🗺 지도로',fn:()=>go(MapScene)}]; },
  update(dt){ this.t+=dt; for(const p of this.conf){ p.y+=p.v*dt; p.r+=dt*4; if(p.y>H) p.y=-10; } },
  draw(){ nightSky(); for(const p of this.conf){ ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.r); ctx.fillStyle=p.c; ctx.fillRect(-6,-3,12,6); ctx.restore(); }
    txt('🏆 시상식',W/2,50,50,'#ffe66b');
    const podium=[[W/2,340,0],[W/2-300,390,1],[W/2+300,430,2]];
    podium.forEach(([x,y,k])=>{ const ci=this.order[k]; if(ci==null) return; ctx.fillStyle=['#f1c40f','#bdc3c7','#cd7f32'][k]; ctx.fillRect(x-110,y+10,220,600-y); txt((k+1)+'등',x,y+50,40,'#fff');
      drawChar(ci,x,y+10,k===0?200:160,'common:win',this.t+k); if(k===0) emoji('👑',x,y-200,60); nameTag(ci,x,y+95,24); txt(P[ci].stars+'점',x,y+140,30,'#fff'); });
    const rest=this.order.slice(3).map((ci,k)=>(k+4)+'등 '+CHARS[ci].name+' ⭐ '+P[ci].stars).join('    '); if(rest) txt(rest,W/2,615,22,'#fff'); }
};
function drawBtns(){ if(scene.btns) for(const b of scene.btns){ const on=inBox(mouse,b); rr(b.x,b.y,b.w,b.h,16); ctx.fillStyle=on?'#ffe66b':'#fff'; ctx.fill(); ctx.lineWidth=4; ctx.strokeStyle='#7a1f1f'; ctx.stroke(); txt(b.label,b.x+b.w/2,b.y+b.h/2+2,b.size||26,'#7a1f1f','center',false); } }

/* ===================== 메인 루프 ===================== */
let last=performance.now();
function loop(now){
  const dt=Math.min(0.05,(now-last)/1000); last=now;
  snow(dt);
  if(!paused&&!askMap&&!panelOpen()&&scene.update) scene.update(dt);
  ctx.save(); scene.draw(); drawBtns(); drawFloats(paused?0:dt); drawFastMsg(paused?0:dt); ctx.restore();
  if(askMap) drawAskMap(); if(paused) drawPause(); drawTopButtons();
  requestAnimationFrame(loop);
}
addEventListener('load',()=>{ startNet(); go(Lobby); requestAnimationFrame(loop); });
