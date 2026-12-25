function nim(n){ return n.endsWith('님')?n:n+'님'; }
/* =====================================================
   미니게임 5개 (5명이 한 화면에서 함께)
   ===================================================== */
const LVF=()=>[0.75,0.88,1,1.12,1.25][curLevel];
function setupDouble(g){ g.dbl=null; }
function updateDouble(g){ doubleOn=false; }
function drawTimer(g){ const left=Math.max(0,Math.ceil(g.dur-g.el)); panel(W/2-70,8,140,44,'rgba(0,0,0,.55)',14); txt('⏱ '+left,W/2,31,26,left<=5?'#ff6b6b':'#fff'); }
function drawDouble(){ if(doubleOn){ const s=1+Math.sin(performance.now()/120)*0.05; ctx.save(); ctx.translate(W/2,86); ctx.scale(s,s); panel(-150,-24,300,48,'rgba(255,200,0,.9)',24); txt('⭐×2 더블 별!',0,1,28,'#7a1f1f','center',false); ctx.restore(); } }
function spread(js,i,cx=640,gap=170){ return cx+(i-(js.length-1)/2)*gap; }
function endGame(g,title,order,detail,sc){ doubleOn=false; activeQuiz=null; go(RankScene,title,order,detail,sc); }
// RankScene 다음: 마지막 지점이면 엔딩
const _rankNext=RankScene.next; RankScene.next=function(){ if(S.mapMode==='journey'&&journey>=STOPS.length-1){ go(Ending); return; } _rankNext.call(this); };

/* ---------- 1. 설원 산맥 · 스키 ---------- */
function finishLine(g,speed,dt,py,onDone){ if(!g.fl){ g.fl={y:-40}; SFX.bell(); } g.fl.y+=speed*dt; if(g.fl.y>=py-30&&!g.fl.done){ g.fl.done=1; onDone(); } }
function drawFinish(g){ if(!g.fl) return; const y=g.fl.y; for(let x=150;x<1130;x+=28) for(let r=0;r<2;r++){ ctx.fillStyle=((x/28+r)%2|0)?'#222':'#fff'; ctx.fillRect(x,y+r*14,28,14); } txt('🏁 FINISH',W/2,y-24,40,'#c0392b'); }
const SKI_DOORS=[272,517,762,1007];
const Ski={
  enter(){ this.el=0; this.dur=36; this.bgo=0; this.fl=null; this.objs=[]; this.spawn=0.4; this.off=0; this.ps={}; this.msg=null;
    const js=joined(); js.forEach((ci,k)=>this.ps[ci]={x:spread(js,k),vx:0,dir:0,stun:0,shield:0,magnet:0,score:0});
    this.gateTimes=[6,14,22,30].map(t=>t+rand(-0.5,0.5)); this.gi=0; this.gate=null; setupDouble(this); uiAll({mode:'lr',text:'◀ ▶ 로 좌우 이동!'}); },
  get py(){ return 600; },
  update(dt){
    const G0=this.gate;
    if(G0){ G0.obj.y=Math.min(420,G0.obj.y+260*dt); if(activeQuiz===G0.quiz) G0.quiz.update(dt);
      if(G0.quiz.phase==='reveal') for(const ci of joined()){ const p=this.ps[ci]; const a=G0.quiz.ans[ci]; if(p&&a!=null){ const tx=SKI_DOORS[a]; p.vx=(tx-p.x)*4; p.x+=(tx-p.x)*Math.min(1,dt*5); p.dir=p.vx/500; } }
      return; }
    this.el=Math.min(this.el+dt,this.dur); updateDouble(this); const lv=LVF(); const speed=(255+this.el*7)*lv; this.off=(this.off+speed*dt)%160; this.bgo=(this.bgo||0)+speed*dt;
    for(const ci of joined()){ const p=this.ps[ci]; if(!p) continue; const inp=P[ci].input; let d=0;
      if(p.stun>0){ p.stun-=dt; } else d=(inp.L?-1:0)+(inp.R?1:0);
      p.vx+=(d*500-p.vx)*Math.min(1,dt*9); p.x+=p.vx*dt; p.dir=p.vx/500; p.x=clamp(p.x,150,1130); if(p.shield>0)p.shield-=dt; if(p.magnet>0)p.magnet-=dt; }
    // 등장
    this.spawn-=dt; if(this.spawn<=0&&this.el<this.dur-1){ this.spawn=Math.max(0.28,0.75-this.el*0.012)/lv;
      this.objs.push({k:pick(['tree','tree','rock','snowman']),x:rand(160,1120),y:-60,hit:{}});
      const r=Math.random();
      if(Math.random()<0.5) this.objs.push({k:'star',x:rand(160,1120),y:-220,hit:{}});
      if(r<0.55) this.objs.push({k:'star',x:rand(160,1120),y:-140,hit:{}});
      else if(r<0.62) this.objs.push({k:'gold',x:rand(160,1120),y:-140,hit:{}});
      else if(r<0.69) this.objs.push({k:'candle',x:rand(160,1120),y:-140,hit:{}});
      else if(r<0.88){ const low=rankBy(Object.fromEntries(joined().map(c=>[c,this.ps[c]?.score||0]))).slice(-2); const tx=low.length&&Math.random()<0.7?this.ps[pick(low)].x+rand(-60,60):rand(160,1120); this.objs.push({k:'gift',x:clamp(tx,160,1120),y:-140,hit:{}}); } }
    // 퀴즈 문
    if(!this.gate&&this.gi<this.gateTimes.length&&this.el>=this.gateTimes[this.gi]){ this.gi++; SFX.bell(); const q=nextQuiz();
      this.gate={q,obj:{y:-80}}; this.gate.quiz=makeQuiz(q,{kind:'choice',revealTime:2.8,
        reward:(right)=>{},
        onEnd:()=>{ this.gate=null; this.objs=this.objs.filter(o=>o.y>this.py+40); uiAll({mode:'lr',text:'◀ ▶ 로 좌우 이동!'}); }});
      return; }
    for(const o of this.objs){ o.y+=speed*dt;
      for(const ci of joined()){ const p=this.ps[ci]; if(!p||o.hit[ci]) continue;
        if(p.magnet>0&&(o.k==='star'||o.k==='gold')&&Math.abs(o.x-p.x)<170&&o.y>this.py-260&&o.y<this.py){ o.x+=(p.x-o.x)*Math.min(1,dt*6); }
        const good=['star','gold','candle','gift'].includes(o.k); if(Math.abs(o.x-p.x)<(good?56:42)&&Math.abs(o.y-(this.py-40))<(good?48:36)){ o.hit[ci]=1;
          if(o.k==='star'){ p.score+=addStar(ci,1,p.x,this.py-140); o.gone=1; }
          else if(o.k==='gold'){ p.score+=addStar(ci,3,p.x,this.py-140); o.gone=1; }
          else if(o.k==='candle'){ p.shield=3; floatText('🕯️ 무적!',p.x,this.py-140); SFX.star(); o.gone=1; }
          else if(o.k==='gift'){ o.gone=1; const e=pick(['star','magnet','snow']);
            if(e==='star'){ p.score+=addStar(ci,2,p.x,this.py-140); floatText('🎁 별 +2',p.x,this.py-180); }
            else if(e==='magnet'){ p.magnet=5; floatText('🧲 자석 5초',p.x,this.py-160); SFX.star(); }
            else { const lead=rankBy(Object.fromEntries(joined().map(c=>[c,this.ps[c]?.score||0])))[0]; const lp=this.ps[lead]; if(lp&&lp.shield<=0){ lp.stun=1; floatText('☃️ 눈뭉치!',lp.x,this.py-160,'#9fd4ff'); } floatText('🎁 눈뭉치 발사!',p.x,this.py-180,'#9fd4ff'); SFX.hit(); } }
          else { if(p.shield>0) continue; if(p.stun<=0){ p.stun=0.8; p.score+=addStar(ci,-1,p.x,this.py-140); SFX.hit(); } } } } }
    this.objs=this.objs.filter(o=>o.y<H+80&&!o.gone);
    if(this.el>=this.dur) finishLine(this,speed,dt,this.py,()=>{ const sc=Object.fromEntries(joined().map(c=>[c,this.ps[c]?.score||0])); endGame(this,'스키',rankBy(sc),Object.fromEntries(joined().map(c=>[c,'모은 별 '+(this.ps[c]?.score||0)])),sc); });
  },
  draw(){
    if(!drawBg('ski',this.bgo||0)){ const g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'#dbe8f7'); g.addColorStop(1,'#ffffff'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); }
    ctx.strokeStyle='rgba(120,150,200,.22)'; ctx.lineWidth=3; for(let y=-160+this.off;y<H;y+=160){ for(const x of [380,640,900]){ ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+10,y+70); ctx.stroke(); } }
    drawFinish(this);
    for(const o of this.objs){ const em={tree:'🌲',rock:'🪨',snowman:'⛄',star:'⭐',gold:'🌟',candle:'🕯️',gift:'🎁'}[o.k];
      if(o.k==='gold'){ bigStar(o.x,o.y-30,10,0.8); prop('star',o.x,o.y+14,78,false,em); }
      else prop(o.k,o.x,o.y+(o.k==='tree'?30:o.k==='rock'?22:o.k==='snowman'?28:16),{tree:120,rock:72,snowman:96,star:60,candle:64,gift:64}[o.k]||60,false,em); }
    const js=joined().slice().sort((a,b)=>(this.ps[a]?.x||0)-(this.ps[b]?.x||0));
    for(const ci of js){ const p=this.ps[ci]; if(!p) continue;
      if(p.shield>0){ ctx.fillStyle='rgba(255,230,107,.35)'; ctx.beginPath(); ctx.arc(p.x,this.py-55,70,0,7); ctx.fill(); }
      if(p.magnet>0) emoji('🧲',p.x+44,this.py-120,28);
      drawChar(ci,p.x,this.py,110,p.stun>0?'ski:fall':p.dir<-0.3?'ski:left':p.dir>0.3?'ski:right':'ski:neutral',this.el,false,p.stun>0&&Math.floor(p.stun*10)%2?0.5:1);
      nameTag(ci,p.x,this.py+22,16); }
    if(this.gate){ ctx.fillStyle='rgba(255,255,255,.35)'; ctx.fillRect(0,0,W,H); }
    const G=this.gate||{}; if(G.obj){ const y=G.obj.y; const rev=G.quiz.phase==='reveal';
      const DC=['rgba(42,106,216,.28)','rgba(46,139,87,.28)','rgba(230,126,34,.28)','rgba(155,89,182,.28)'];
      SKI_DOORS.forEach((cx,i)=>{ ctx.fillStyle=rev&&i===G.q.a?'rgba(46,204,113,.55)':DC[i]; ctx.fillRect(cx-122,y-100,244,110);
        const L=wrap(G.q.o[i],220,20).slice(0,3); L.forEach((l,k)=>txt(l,cx,y-48+(k-(L.length-1)/2)*24,20,'#1d1d3a','center',false)); if(rev&&i===G.q.a) txt('⭕',cx,y-118,34,'#2e8b57'); });
      ctx.fillStyle='#7a4a1f'; [150,395,640,885,1130].forEach(x=>ctx.fillRect(x-6,y-104,12,114)); ctx.fillRect(150,y-108,980,12);
      panel(200,120,880,110,'rgba(255,250,235,.95)',20); wrap(G.q.q,840,28).slice(0,2).forEach((l,i,a)=>txt(l,W/2,160+(i-(a.length-1)/2)*34,28,'#3a1010','center',false)); txt(rev?'📖 '+(G.q.ref||''):'',W/2,210,19,'#8a5a2a','center',false);
      if(rev) txt('정답: '+G.q.o[G.q.a],W/2,255,30,'#2e8b57');
      else { const r=clamp(1-G.quiz.t/G.quiz.time,0,1); rr(W/2-260,240,520,10,5); ctx.fillStyle='#ddd'; ctx.fill(); rr(W/2-260,240,520*r,10,5); ctx.fillStyle='#2ecc71'; ctx.fill();
        txt('📱 폰에서 답을 골라요 · 모두 고르면 공개 ('+Object.keys(G.quiz.ans).length+'/'+G.quiz.who.length+')',W/2,280,24,'#3a1010'); } }
    scoreBar(); drawTimer(this); 
  }
};

/* ---------- 2. 실크로드 사막 · 그림 갈래길 ---------- */
const Desert={
  enter(){ this.el=0; this.dur=34; this.deco=[]; this.bgo=0; this.fl=null; this.objs=[]; this.spawn=1; this.off=0; this.ps={}; this.fork=null; this.forkTimes=[5,12,19,26].map(t=>t+rand(-0.8,0.8)); this.fi=0;
    const js=joined(); js.forEach((ci,k)=>this.ps[ci]={x:spread(js,k,640,160),vx:0,dir:0,stun:0,score:0,chase:0});
    setupDouble(this); uiAll({mode:'lr',text:'◀ ▶ 로 짐승을 피해요!'}); },
  py:610, paths:[330,640,950],
  update(dt){
    const F=this.fork;
    if(F){ // 갈래길 진행 중: 시간 멈춤
      if(F.quiz&&activeQuiz===F.quiz) F.quiz.update(dt);
      if(F.move){ F.move+=dt; for(const ci of joined()){ const p=this.ps[ci]; const a=F.quiz.ans[ci]; if(p&&a!=null) p.x+=(this.paths[a]-p.x)*Math.min(1,dt*4); } }
      if(F.move>3){ this.fork=null; uiAll({mode:'lr',text:'◀ ▶ 로 짐승을 피해요!'}); }
      return; }
    this.el=Math.min(this.el+dt,this.dur); updateDouble(this); const lv=LVF(); const speed=270*lv; this.off=(this.off+speed*dt)%120; this.bgo=(this.bgo||0)+speed*dt;
    this.deco=this.deco||[]; this.dt2=(this.dt2||0)-dt; if(this.dt2<=0){ this.dt2=rand(2.2,3.6); this.deco.push({k:pick(['manger','magi','shepherd','whale','lionden','sling']),x:Math.random()<0.5?95:W-95,y:-90}); } this.deco.forEach(d=>d.y+=speed*dt); this.deco=this.deco.filter(d=>d.y<H+150);
    for(const ci of joined()){ const p=this.ps[ci]; if(!p) continue; const inp=P[ci].input; let d=0; if(p.stun>0) p.stun-=dt; else d=(inp.L?-1:0)+(inp.R?1:0); p.vx+=(d*470-p.vx)*Math.min(1,dt*9); p.x+=p.vx*dt; p.dir=p.vx/470; p.x=clamp(p.x,220,1060); if(p.chase>0)p.chase-=dt; }
    if(this.fi<this.forkTimes.length&&this.el>=this.forkTimes[this.fi]){ this.fi++; this.startFork(); return; }
    this.spawn-=dt; if(this.spawn<=0&&this.el<this.dur-1){ this.spawn=rand(0.32,0.55)/lv; if(Math.random()<0.6) this.objs.push({k:pick(['wolf','lion','snake']),x:rand(230,1050),y:-60,hit:{}}); else this.objs.push({k:'⭐',x:rand(230,1050),y:-60,hit:{},star:1}); if(Math.random()<0.3) this.objs.push({k:'⭐',x:rand(230,1050),y:-150,hit:{},star:1}); }
    for(const o of this.objs){ o.y+=speed*dt; for(const ci of joined()){ const p=this.ps[ci]; if(!p||o.hit[ci]) continue; if(Math.abs(o.x-p.x)<(o.star?56:42)&&Math.abs(o.y-(this.py-40))<(o.star?48:36)){ o.hit[ci]=1; if(o.star){ p.score+=addStar(ci,1,p.x,this.py-150); o.gone=1; } else if(p.stun<=0){ p.stun=0.8; p.score+=addStar(ci,-1,p.x,this.py-150); SFX.hit(); } } } }
    this.objs=this.objs.filter(o=>o.y<H+80&&!o.gone);
    if(this.el>=this.dur) finishLine(this,speed,dt,this.py,()=>{ const sc=Object.fromEntries(joined().map(c=>[c,this.ps[c]?.score||0])); endGame(this,'사막 갈래길',rankBy(sc),Object.fromEntries(joined().map(c=>[c,'모은 별 '+(this.ps[c]?.score||0)])),sc); });
  },
  startFork(){ const src=nextQuiz(x=>!x.ox&&x.o&&x.o.length>=3); const good=src.o[src.a], bad=shuffle(src.o.filter((_,i)=>i!==src.a)).slice(0,2); const ch=shuffle([good,...bad]).map(l=>({em:'',label:l}));
    const q={q:src.q,ref:src.ref,o:ch.map(c=>c.label),a:ch.findIndex(c=>c.label===good)}; SFX.bell(); this.objs=[];
    this.fork={ch,move:0,quiz:makeQuiz(q,{kind:'choice',choices:ch,revealTime:0.1,
      reward:(right)=>{ for(const ci of joined()){ const p=this.ps[ci]; const a=this.fork.quiz.ans[ci]; if(!p||a==null) continue; if(a!==q.a) p.chase=2.5; } },
      onEnd:()=>{ this.fork.move=0.001; }})}; },
  draw(){
    if(!drawBg('desert',this.bgo||0)){ const g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'#f6c27a'); g.addColorStop(1,'#e9c27e'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); }
    ctx.fillStyle='rgba(200,150,80,.22)'; ctx.beginPath(); ctx.moveTo(200,H); ctx.lineTo(540,0); ctx.lineTo(740,0); ctx.lineTo(1080,H); ctx.fill();
    for(const d of (this.deco||[])) prop(d.k,d.x,d.y,120,d.x>W/2);
    const F=this.fork;
    if(F){ ctx.fillStyle='rgba(0,0,0,.25)'; ctx.fillRect(0,0,W,H);
      panel(80,60,W-160,90,'rgba(255,250,235,.95)',20); { const L=wrap(F.quiz.q.q,W-220,26).slice(0,2); L.forEach((l,i)=>txt(l,W/2,92+(i-(L.length-1)/2)*30+(F.quiz.q.ref?-6:0),26,'#7a1f1f','center',false)); if(F.quiz.q.ref&&F.quiz.phase==='reveal') txt('📖 '+F.quiz.q.ref,W/2,136,18,'#8a5a2a','center',false); }
      F.ch.forEach((c,i)=>{ const x=this.paths[i]; const rev=F.quiz.phase==='reveal'||F.move; const ok=i===F.quiz.q.a;
        ctx.fillStyle='#6d4c2f'; ctx.fillRect(x-6,330,12,120);
        rr(x-140,160,280,190,22); ctx.fillStyle=rev?(ok?'#c8ffd2':'#f3d6d6'):'#fff3d6'; ctx.fill(); ctx.lineWidth=rev&&ok?8:4; ctx.strokeStyle=rev&&ok?'#2e8b57':'#6d4c2f'; ctx.stroke();
        { const fs=c.label.length>16?22:c.label.length>10?26:30; const L=wrap(c.label,250,fs).slice(0,3); L.forEach((l,k)=>txt(l,x,255+(k-(L.length-1)/2)*(fs+6),fs,'#3a1010','center',false)); } if(rev&&!ok) emoji('❌',x+100,180,34); });
      if(F.quiz.phase==='ask'){ const r=clamp(1-F.quiz.t/F.quiz.time,0,1); rr(W/2-260,140,520,10,5); ctx.fillStyle='#2ecc71'; ctx.fillRect(W/2-260,140,520*r,10);
        let bx=W/2-joined().length*35; for(const ci of joined()){ if(F.quiz.ans[ci]!=null) txt('✔',bx+35,470,26,'#2e8b57'); bx+=70; } txt('📱 폰에서 답을 골라요 (모두 고르면 공개)',W/2,500,24,'#fff'); } }
    drawFinish(this);
    for(const o of this.objs){ if(o.star) prop('star',o.x,o.y+14,52,false,'⭐'); else prop(o.k,o.x,o.y+22,84,false,{wolf:'🐺',lion:'🦁',snake:'🐍'}[o.k]); }
    for(const ci of joined()){ const p=this.ps[ci]; if(!p) continue; if(p.chase>0) emoji('🐺',p.x+60,this.py-20+Math.sin(this.el*40)*5,70);
      drawChar(ci,p.x,this.py,110,p.dir<-0.3?'verse:left':p.dir>0.3?'verse:right':'verse:f',this.el,false,p.stun>0&&Math.floor(p.stun*10)%2?0.5:1); nameTag(ci,p.x,this.py+22,16); }
    scoreBar(); drawTimer(this); drawDouble();
  }
};

/* ---------- 3. 예루살렘 · 헤롯왕 병사 피하기 ---------- */
const HEROD_MSG='폰을 흔들면 앞으로 가요!<br>위아래로 다니는 병사를 피해요';
const Herod={
  enter(){ this.el=0; this.dur=30; this.goal=1110; this.banner=null; this.endT=null; this.ps={}; this.order=[]; this.quiz=null; const lv=LVF();
    const js=joined(); const n=js.length; const ys=shuffle(js.map((c,k)=>n===1?520:330+k*(320/Math.max(1,n-1)))); js.forEach((ci,k)=>this.ps[ci]={x:80+rand(0,30),y:ys[k],v:0,stun:0,inv:0,star:0,frz:0,fin:false,taps:P[ci].taps,pose:'run',ph:0,st:null,sn:rand(2,4)});
    const cols=[360,560,760,960]; this.sold=cols.map((x,k)=>({x0:x,x,y:k%2?690:180,dir:k%2?-1:1,wait:0.3+k*0.4,sp:(150+k*10)*lv,zp:rand(0,6),zf:rand(2.2,3.2)}));
    this.quizAt=[5,11,17,23].map(t=>t+rand(-0.5,0.5)); this.qi=0; uiAll({mode:'shake',text:HEROD_MSG}); },
  update(dt){
    if(this.quiz){ if(activeQuiz===this.quiz) this.quiz.update(dt); return; }
    this.el+=dt;
    if(this.qi<this.quizAt.length&&this.el>=this.quizAt[this.qi]){ this.qi++; this.startQuiz(); return; }
    // 병사: 성문(위)에서 나와 아래까지 갔다가 다시 올라가서 잠깐 쉼
    for(const s of this.sold){ if(s.wait>0){ s.wait-=dt; continue; } s.y+=s.dir*s.sp*dt; s.zp+=dt*s.zf; s.x=s.x0+Math.sin(s.zp)*48;   // 지그재그
      if(s.y>=690&&s.dir>0){ s.y=690; s.dir=-1; s.wait=rand(0.3,0.8)/LVF(); } if(s.y<=180&&s.dir<0){ s.y=180; s.dir=1; s.wait=rand(0.3,0.8)/LVF(); } }
    for(const ci of joined()){ const p=this.ps[ci]; if(!p||p.fin) continue;
      const taps=P[ci].taps-p.taps; p.taps=P[ci].taps; const m=shakeLevel(ci,160);
      if(p.star>0) p.star-=dt; if(p.inv>0) p.inv-=dt;
      if(p.frz>0){ p.frz-=dt; p.v=0; p.pose='herod:freeze'; continue; }
      if(p.stun>0){ p.stun-=dt; p.v=0; p.pose='herod:knock'; continue; }
      const on=m>2||taps>0;
      p.v+=taps*16; if(m>2){ if(p.v<32) p.v=32; p.v+=Math.min(m-2,14)*40*dt; } p.v*=Math.exp(-(on?2.5:10)*dt); if(p.v<3) p.v=0; p.v=Math.min(p.v,p.star>0?100:65);
      p.x+=p.v*dt; if(p.v>0) p.ph+=dt*8;
      p.pose=p.v>8?'run':'herod:stop';
      if(p.star<=0&&p.inv<=0) for(const s of this.sold){ if(s.wait>0&&s.y<=182) continue; if(Math.abs(p.x-s.x)<50&&Math.abs(p.y-s.y)<46){ p.x=Math.max(90,p.x-170); p.v=0; p.stun=0.9; p.inv=1.2; vib(ci,250); SFX.hit(); break; } }
      // 잠깐 나타나는 별: 거리·시간 랜덤 (먹을 수 있을 때도, 못 먹을 때도 있음)
      if(p.st){ p.st.t-=dt; if(p.x>=p.st.x-22&&p.x<=p.st.x+30){ p.x=Math.min(this.goal,p.x+80); p.v=Math.max(p.v,60); SFX.star(); vib(ci,60); p.st=null; } else if(p.st.t<=0||p.x>p.st.x+30) p.st=null; }
      else { p.sn-=dt; if(p.sn<=0&&p.x<this.goal-120){ p.sn=rand(3,5.5); const d=rand(65,255); /* 약 50%는 먹을 수 있음 */ p.st={x:Math.min(this.goal-40,p.x+d),t:rand(1.8,3.2),life:0}; p.st.life=p.st.t; } }
      if(p.x>=this.goal){ p.x=this.goal; p.fin=true; p.finT=0; this.order.push(ci); SFX.fanfare(); vib(ci,300); this.banner={t:2.5,s:'🎉 '+this.order.length+'등! '+CHARS[ci].name+' 성문 통과!'}; ui(ci,{mode:'wait',text:'🎉 '+this.order.length+'등으로 성문에 들어갔어요!<br>다른 사람을 기다려요'}); } }
    for(const ci of joined()){ const p=this.ps[ci]; if(p&&p.fin) p.finT+=dt; } if(this.banner) this.banner.t-=dt;
    if(this.order.length&&this.endT==null) this.endT=1.4; if(this.endT!=null) this.endT-=dt;
    if(joined().every(c=>this.ps[c]?.fin)||(this.endT!=null&&this.endT<=0)||this.el>=this.dur){ const sc=Object.fromEntries(joined().map(c=>[c,this.ps[c].fin?1e6-this.order.indexOf(c):Math.round(this.ps[c].x)])); const rest=joined().filter(c=>!this.order.includes(c)).sort((a,b)=>this.ps[b].x-this.ps[a].x); endGame(this,'헤롯왕 병사 피하기',[...this.order,...rest],Object.fromEntries(joined().map(c=>[c,this.ps[c].fin?'성문 도착!':'달린 거리 '+Math.round((this.ps[c].x-80)/(this.goal-80)*100)+'%'])),sc); }
  },
  startQuiz(){ const q=nextQuiz(); this.quiz=makeQuiz(q,{reward:(right)=>{ for(const ci of joined()){ const p=this.ps[ci]; if(!p||p.fin) continue; if(right.includes(ci)) p.star=4; else p.frz=2; } },
    onEnd:()=>{ this.quiz=null; uiAll({mode:'shake',text:HEROD_MSG}); }}); },
  draw(){
    if(!drawBg('herod')){ const g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'#f2a65a'); g.addColorStop(1,'#e2c08a'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); }
    panel(1120,120,180,44,'rgba(0,0,0,.45)',12); txt('예루살렘 성문',1210,142,22,'#fff');
    // 위쪽 성벽의 작은 성문들
    for(const s of this.sold){ ctx.fillStyle='#5a3a22'; ctx.beginPath(); ctx.moveTo(s.x0-42,184); ctx.lineTo(s.x0-42,138); ctx.arc(s.x0,138,42,Math.PI,0); ctx.lineTo(s.x0+42,184); ctx.fill(); ctx.fillStyle='#1c1008'; ctx.beginPath(); ctx.moveTo(s.x0-32,184); ctx.lineTo(s.x0-32,140); ctx.arc(s.x0,140,32,Math.PI,0); ctx.lineTo(s.x0+32,184); ctx.fill(); }
    const items=[]; for(const s of this.sold) items.push({y:s.y,d:()=>drawSoldier(s.x,s.y,false,s.wait<=0,120)});
    for(const ci of joined()){ const p=this.ps[ci]; if(!p) continue; if(p.fin&&p.finT>1.2) continue; items.push({y:p.y,d:()=>{ if(p.fin){ ctx.save(); ctx.globalAlpha=clamp(1-p.finT/1.2,0,1); drawChar(ci,this.goal+Math.min(1,p.finT)*110,p.y,100,'run',this.el); ctx.restore(); return; }
      if(p.star>0){ ctx.save(); ctx.globalAlpha=0.5; ctx.fillStyle=`hsl(${(this.el*400)%360},90%,60%)`; ctx.beginPath(); ctx.arc(p.x,p.y-50,62,0,7); ctx.fill(); ctx.restore(); }
      if(p.st&&!(p.st.t<0.6&&Math.floor(p.st.t*10)%2)){ bigStar(p.st.x,p.y-45,9,0.7); prop('star',p.st.x,p.y-20,46,false,'⭐'); }
      if(p.frz>0){ ctx.fillStyle='rgba(160,220,255,.45)'; rr(p.x-45,p.y-115,90,118,16); ctx.fill(); }
      ctx.save(); if(p.inv>0&&Math.floor(p.inv*10)%2) ctx.globalAlpha=0.4; drawChar(ci,p.x,p.y,100,p.pose,this.el); ctx.restore(); nameTag(ci,p.x,p.y+16,15); if(p.frz>0) emoji('🧊',p.x+40,p.y-110,30); }}); }
    items.sort((a,b)=>a.y-b.y).forEach(o=>o.d());
    txt('📳 흔들어서 앞으로! 병사를 피해요',W/2,H-22,26,'#fff');
    if(this.order.length){ panel(1110,178,170,40+this.order.length*28,'rgba(0,0,0,.55)',12); txt('🏰 도착',1195,198,20,'#ffe66b'); this.order.forEach((c,k)=>txt((k+1)+'등 '+CHARS[c].name,1195,226+k*28,20,CHARS[c].color)); }
    if(this.banner&&this.banner.t>0){ ctx.globalAlpha=clamp(this.banner.t,0,1); panel(W/2-300,250,600,70,'rgba(122,31,31,.9)',20); txt(this.banner.s,W/2,285,34,'#ffe66b'); ctx.globalAlpha=1; }
    scoreBar(); drawTimer(this);
    if(this.quiz){ txt('📖 퀴즈! 맞히면 슈퍼모드 4초, 틀리면 2초 가만히',W/2,60,26,'#ffe66b'); drawQuiz(this.quiz,true); }
  }
};
function drawSoldier(sx,sy,watch,walking=false,h=150){
  if(IMG.props_02){ prop(watch?'soldierAngry':walking?'soldierWalk':'soldier',sx,sy+6,h,!watch&&!walking); return; }
  ctx.save(); ctx.translate(sx,sy); if(!watch) ctx.scale(-1,1);
  ctx.fillStyle='#9b2c2c'; rr(-22,-90,44,64,9); ctx.fill(); ctx.fillStyle=watch?'#ffe0bd':'#7a4a2a'; ctx.beginPath(); ctx.arc(0,-110,19,0,7); ctx.fill();
  ctx.fillStyle='#95a5a6'; ctx.beginPath(); ctx.arc(0,-116,21,Math.PI,0); ctx.fill(); ctx.restore();
}

/* ---------- 4. 베들레헴 · 마굿간 미로 ---------- */
const MC=31, MR=15, TS=36, MOX=(W-MC*TS)/2, MOY=118;
function genMaze(){
  const g=Array.from({length:MR},()=>Array(MC).fill(1));
  const st=[[1,1]]; g[1][1]=0;
  while(st.length){ const [x,y]=st[st.length-1]; const nb=shuffle([[2,0],[-2,0],[0,2],[0,-2]]).filter(([dx,dy])=>{const nx=x+dx,ny=y+dy;return nx>0&&ny>0&&nx<MC-1&&ny<MR-1&&g[ny][nx]===1;});
    if(!nb.length){ st.pop(); continue; } const [dx,dy]=nb[0]; g[y+dy/2][x+dx/2]=0; g[y+dy][x+dx]=0; st.push([x+dx,y+dy]); }
  for(let y=1;y<MR-1;y++) for(let x=1;x<MC-1;x++) if(g[y][x]===1){ const h=g[y][x-1]===0&&g[y][x+1]===0, v=g[y-1][x]===0&&g[y+1][x]===0; if((h||v)&&Math.random()<0.2) g[y][x]=0; }
  for(const r of [3,7,11]){ g[r][0]=0; g[r][MC-1]=0; g[r][1]=0; g[r][MC-2]=0; }   // 양쪽 끝이 이어지는 통로
  return g;
}
function bfs(g,sx,sy){ const d=Array.from({length:MR},()=>Array(MC).fill(-1)); const q=[[sx,sy]]; d[sy][sx]=0; while(q.length){ const [x,y]=q.shift(); for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx=(x+dx+MC)%MC,ny=y+dy; if(g[ny]&&g[ny][nx]===0&&d[ny][nx]<0){ d[ny][nx]=d[y][x]+1; q.push([nx,ny]); } } } return d; }
const DIRS={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]};
const Maze={
  enter(){ this.el=0; this.dur=60; this.g=genMaze(); const g=this.g; this.target=S.mazeTarget; this.winner=null; this.quiz=null; this.endT=-1;
    const starts=[[1,1],[MC-2,1],[1,MR-2],[MC-2,MR-2],[15,1]];
    const dists=starts.map(([x,y])=>bfs(g,x,y));
    const open=[]; for(let y=1;y<MR-1;y++) for(let x=1;x<MC-1;x++) if(g[y][x]===0) open.push([x,y]);
    // 집 6채: 모든 출발점에서 비슷하게 먼 곳
    let cand=open.filter(([x,y])=>dists.every(d=>d[y][x]>=8)); if(cand.length<6) cand=open.slice();
    cand.sort((a,b)=>{ const sa=dists.map(d=>d[a[1]][a[0]]), sb=dists.map(d=>d[b[1]][b[0]]); return (Math.max(...sa)-Math.min(...sa))-(Math.max(...sb)-Math.min(...sb)); });
    cand=cand.slice(0,Math.max(40,Math.floor(cand.length*0.4)));
    const houses=[cand.splice(irand(0,cand.length-1),1)[0]];
    while(houses.length<6&&cand.length){ let best=null,bd=-1; for(const c of cand){ const md=Math.min(...houses.map(h=>Math.abs(h[0]-c[0])+Math.abs(h[1]-c[1]))); if(md>bd){bd=md;best=c;} } houses.push(best); cand.splice(cand.indexOf(best),1); }
    this.houses=houses.map(([x,y])=>({x,y,x2:false})); this.real=irand(0,this.houses.length-1);
    this.hset=new Set(this.houses.map(h=>h.x+','+h.y));
    const js=joined(); this.ps={}; js.forEach((ci,k)=>{ const [x,y]=starts[k]; this.ps[ci]={sx:x,sy:y,x,y,px:x,py:y,dir:null,want:null,frags:0,stun:0,inv:1.5,hint:0}; });
    this.open=open.filter(([x,y])=>!this.hset.has(x+','+y)&&!starts.some(s=>s[0]===x&&s[1]===y));
    this.frags=new Set(); while(this.frags.size<Math.min(80,this.open.length*0.45)){ const [x,y]=pick(this.open); this.frags.add(x+','+y); }
    const sf=[0.45,0.52,0.6,0.7,0.8][curLevel]; this.fright=0;
    // 큰 별·성경책 (먹으면 병사가 도망)
    const pw=[]; let pc=this.open.filter(([x,y])=>dists.every(d=>d[y][x]>=5)); while(pw.length<4&&pc.length){ let best=null,bd=-1; for(const c of pc){ const md=pw.length?Math.min(...pw.map(h=>Math.abs(h[0]-c[0])+Math.abs(h[1]-c[1]))):Math.random()*99; if(md>bd){bd=md;best=c;} } pw.push(best); pc.splice(pc.indexOf(best),1); }
    this.powers=pw.map(([x,y],i)=>({x,y,em:i%2?'📖':'🌟',t:0}));
    this.sold=[[15,7,'chase'],[8,7,'patrol'],[22,7,'patrol']].map(([x,y,m])=>{ while(g[y][x]!==0){ x++; } return {x,y,px:x,py:y,dir:null,m,speed:5*sf}; });
    this.quizAt=[7,15,23,31,39,47]; this.qi=0; setupDouble(this); uiAll({mode:'dpad',text:'화살표로 한 칸씩 · 문제를 맞히면 🔑 열쇠!'}); },
  onBtn(ci,b){ const p=this.ps[ci]; if(p&&DIRS[b]){ if(p.want!==b) p.steps=0; p.want=b; p.steps=Math.min((p.steps||0)+1,2); p.ht=0; } },
  canGo(x,y,d){ const [dx,dy]=DIRS[d]; const nx=(x+dx+MC)%MC; return this.g[y+dy]&&this.g[y+dy][nx]===0; },
  stepActor(a,speed,dt,choose){
    if(a.px===a.x&&a.py===a.y){ const d=choose(a); a.dir=d; if(d){ const [dx,dy]=DIRS[d]; a.tx=a.x+dx; a.ty=a.y+dy; } }
    if(a.dir&&a.tx!=null){ const [dx,dy]=DIRS[a.dir]; let mv=speed*dt; const rem=Math.abs(a.tx-a.px)+Math.abs(a.ty-a.py);
      if(mv>=rem){ a.px=a.tx; a.py=a.ty; a.x=a.tx; a.y=a.ty; a.tx=null; if(a.x<0){a.x+=MC;a.px+=MC;} if(a.x>=MC){a.x-=MC;a.px-=MC;} return true; } a.px+=dx*mv; a.py+=dy*mv; }
    return false; },
  update(dt){
    if(this.quiz){ if(activeQuiz===this.quiz) this.quiz.update(dt); return; }
    if(this.endT>=0){ this.endT+=dt; if(this.endT>2.5) this.finish(); return; }
    this.el+=dt; updateDouble(this);
    if(this.qi<this.quizAt.length&&this.el>=this.quizAt[this.qi]){ this.qi++; this.startQuiz(); return; }
    for(const ci of joined()){ const p=this.ps[ci]; if(!p) continue; if(p.inv>0)p.inv-=dt; if(p.hint>0)p.hint-=dt; if(p.stun>0){ p.stun-=dt; continue; }
      const inp=P[ci].input; if(p.want&&inp[p.want]){ p.ht=(p.ht||0)+dt; if(p.ht>0.4&&!(p.steps>0)){ p.steps=1; p.ht=0.25; } } else p.ht=0;
      const arrived=this.stepActor(p,6,dt,a=>{ if(a.steps>0&&a.want&&this.canGo(a.x,a.y,a.want)){ a.steps--; return a.want; } a.steps=0; return null; });
      if(arrived||(p.px===p.x&&p.py===p.y)) this.onTile(ci,p); }
    if(this.fright>0) this.fright-=dt;
    for(const pw of this.powers) if(pw.t>0) pw.t-=dt;
    for(const s of this.sold){ if(s.dead>0){ s.dead-=dt; if(s.dead<=0){ Object.assign(s,{x:15,y:7,px:15,py:7,dir:null,tx:null}); while(this.g[s.y][s.x]!==0){s.x++;s.px=s.x;} } continue; } this.stepActor(s,s.speed*(this.fright>0?0.7:1),dt,a=>this.soldierDir(a)); }
    for(const s of this.sold){ if(s.dead>0) continue; for(const ci of joined()){ const p=this.ps[ci]; if(!p) continue; if(Math.abs(s.px-p.px)+Math.abs(s.py-p.py)<0.7){ if(this.fright>0){ s.dead=3; addStar(ci,3,MOX+p.x*TS,MOY+p.y*TS-30,true); p.frags+=3; floatText('💂 잡았다! +3',MOX+p.x*TS,MOY+p.y*TS-60,'#7cff9b'); SFX.ok(); } else if(p.inv<=0) this.caught(ci,p); } } }
    if(this.frags.size<60&&Math.random()<dt*2){ const [x,y]=pick(this.open); if(!joined().some(c=>this.ps[c]&&Math.abs(this.ps[c].x-x)+Math.abs(this.ps[c].y-y)<3)) this.frags.add(x+','+y); }
    if(this.el>=this.dur) this.finish();
  },
  soldierDir(s){ const opts=Object.keys(DIRS).filter(d=>this.canGo(s.x,s.y,d)); const back={U:'D',D:'U',L:'R',R:'L'}[s.dir];
    if(this.fright>0){ let best=null,bv=-1; for(const o of opts){ const [dx,dy]=DIRS[o]; const nx=s.x+dx,ny=s.y+dy; const v=Math.min(...joined().map(c=>this.ps[c]?Math.abs(this.ps[c].x-nx)+Math.abs(this.ps[c].y-ny):99)); if(v>bv){bv=v;best=o;} } return best; }
    if(s.m==='chase'&&(this.el%8)<2){ const lead=joined().filter(c=>this.ps[c]).sort((a,b)=>this.ps[b].frags-this.ps[a].frags)[0]; if(lead!=null){ const p=this.ps[lead]; const d=bfs(this.g,p.x,p.y); let best=null,bv=1e9; for(const o of opts){ const [dx,dy]=DIRS[o]; const v=d[s.y+dy][(s.x+dx+MC)%MC]; if(v>=0&&v<bv){bv=v;best=o;} } if(best&&Math.random()<0.6) return best; } }
    const f=opts.filter(o=>o!==back); return pick(f.length?f:opts)||null; },
  onTile(ci,p){
    const k=p.x+','+p.y;
    if(this.frags.has(k)){ this.frags.delete(k); const d=addStar(ci,1,MOX+p.x*TS+TS/2,MOY+p.y*TS-20); p.frags+=d; if(p.frags>=this.target&&p.frags-d<this.target){ floatText('🏮 문을 열 수 있어요!',MOX+p.x*TS,MOY+p.y*TS-50,'#7cff9b'); vib(ci,300); } }
    const pw=this.powers.find(q=>q.x===p.x&&q.y===p.y&&q.t<=0); if(pw){ pw.t=15; this.fright=6; SFX.fanfare(); floatText(pw.em+' 병사들이 도망가요!',MOX+p.x*TS,MOY+p.y*TS-50,'#7cff9b'); }
    const hi=this.houses.findIndex(h=>h.x===p.x&&h.y===p.y);
    if(hi>=0&&!this.winner&&p.frags>=this.target&&!this.houses[hi].x2&&!p.key&&p.lastHouse!==hi){ p.lastHouse=hi; p.needKey=1.8; vib(ci,120); }
    if(hi>=0&&!this.winner&&p.frags>=this.target&&p.key&&!this.houses[hi].x2&&p.lastHouse!==hi){ p.lastHouse=hi;
      if(hi===this.real){ this.winner=ci; this.endT=0; SFX.fanfare(); vib(ci,400); uiAll({mode:'wait',text:'⭕ '+nim(CHARS[ci].name)+'이 진짜 마굿간을 찾았어요!'}); }
      else { this.houses[hi].x2=true; p.stun=3; SFX.bad(); vib(ci,300); floatText('❌ 빈 마굿간!',MOX+p.x*TS,MOY+p.y*TS-40,'#ff8a8a'); } }
    if(hi<0) p.lastHouse=null;
  },
  caught(ci,p){ const drop=Math.min(2,p.frags); p.frags-=drop; addStar(ci,-drop,MOX+p.x*TS,MOY+p.y*TS-30);
    const near=[[1,0],[-1,0],[0,1],[0,-1],[2,0],[0,2],[-2,0],[0,-2]].map(([dx,dy])=>[p.x+dx,p.y+dy]).filter(([x,y])=>this.g[y]&&this.g[y][x]===0&&!this.hset.has(x+','+y));
    for(let i=0;i<drop&&i<near.length;i++) this.frags.add(near[i][0]+','+near[i][1]);
    SFX.hit(); floatText('💂 잡혔다!',MOX+p.x*TS,MOY+p.y*TS-50,'#ff8a8a'); Object.assign(p,{x:p.sx,y:p.sy,px:p.sx,py:p.sy,dir:null,tx:null,want:null,inv:3,stun:0}); },
  startQuiz(){ const q=nextQuiz(); this.quiz=makeQuiz(q,{reward:(right)=>{ right.forEach(ci=>{ const p=this.ps[ci]; if(!p) return; p.hint=2.5; if(!p.key){ p.key=true; } p.lastHouse=-1; }); },
    onEnd:()=>{ this.quiz=null; uiAll(ci=>({mode:'dpad',text:this.ps[ci]?.key?'🔑 열쇠가 있어요! 조각을 모아 마굿간 문을 열어요':'문제를 맞혀야 🔑 열쇠를 받아요 · 화살표로 한 칸씩'})); }}); },
  finish(){ const rest=joined().filter(c=>c!==this.winner).sort((a,b)=>(this.ps[b]?.frags||0)-(this.ps[a]?.frags||0)); const order=this.winner!=null?[this.winner,...rest]:rest;
    const sc=Object.fromEntries(joined().map(c=>[c,c===this.winner?1e6:(this.ps[c]?.frags||0)]));
    endGame(this,'마굿간 미로',order,Object.fromEntries(joined().map(c=>[c,(c===this.winner?'⭐ 진짜 마굿간 발견! · ':'')+'조각 '+(this.ps[c]?.frags||0)+'개'])),sc); },
  draw(){
    if(!drawBg('maze')){ ctx.fillStyle='#2a1f3d'; ctx.fillRect(0,0,W,H); ctx.fillStyle='#d9bd8c'; ctx.fillRect(MOX,MOY,MC*TS,MR*TS); }
    bigStar(W-120,60,14,0.6);
    for(const r of [3,7,11]){ txt('⇆',MOX-26,MOY+r*TS+TS/2,26,'#ffe66b'); txt('⇆',MOX+MC*TS+26,MOY+r*TS+TS/2,26,'#ffe66b'); }
    const g=this.g; for(let y=0;y<MR;y++) for(let x=0;x<MC;x++) if(g[y][x]===1){ rr(MOX+x*TS+1,MOY+y*TS+1,TS-2,TS-2,7); ctx.fillStyle='#8a6a4a'; ctx.fill(); ctx.fillStyle='#a1805c'; ctx.fillRect(MOX+x*TS+5,MOY+y*TS+5,TS-12,6); }
    ctx.fillStyle='#fff3a0'; for(const k of this.frags){ const [x,y]=k.split(',').map(Number); const cx=MOX+x*TS+TS/2, cy=MOY+y*TS+TS/2; ctx.beginPath(); for(let i=0;i<8;i++){ const r=i%2?3:8; const a=i*Math.PI/4; ctx.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);} ctx.fill(); }
    this.houses.forEach((h,i)=>{ const cx=MOX+h.x*TS+TS/2, cy=MOY+h.y*TS+TS/2; emoji('🛖',cx,cy-2,36); if(h.x2) txt('X',cx,cy,44,'#d8322a'); if(this.winner!=null&&i===this.real){ ctx.beginPath(); ctx.arc(cx,cy,30,0,7); ctx.lineWidth=7; ctx.strokeStyle='#2a6ad8'; ctx.stroke(); bigStar(cx,cy-40,22); } });
    for(const pw of this.powers) if(pw.t<=0) emoji(pw.em,MOX+pw.x*TS+TS/2,MOY+pw.y*TS+TS/2+Math.sin(this.el*5)*3,30);
    for(const s of this.sold){ if(s.dead>0) continue; ctx.save(); ctx.translate(MOX+s.px*TS+TS/2,MOY+s.py*TS+TS); if(this.fright>0&&!(this.fright<2&&Math.floor(this.fright*8)%2)) ctx.globalAlpha=0.55; drawSoldier(0,0,this.fright<=0,false,54); ctx.restore(); if(this.fright>0) emoji('😱',MOX+s.px*TS+TS/2,MOY+s.py*TS-14,20); }
    if(this.fright>0) txt('🌟 병사들이 도망가요! '+Math.ceil(this.fright)+'초 — 잡으면 +3',W/2,96,24,'#7cff9b');
    for(const ci of joined()){ const p=this.ps[ci]; if(!p) continue; const cx=MOX+p.px*TS+TS/2, cy=MOY+p.py*TS+TS;
      ctx.beginPath(); ctx.arc(cx,cy-TS/2,TS*0.62,0,7); ctx.fillStyle=CHARS[ci].color+'88'; ctx.fill();
      drawChar(ci,cx,cy+6,62,p.stun>0?'common:lose':'idle',this.el,false,p.inv>0&&Math.floor(p.inv*10)%2?0.5:1);
      if(p.frags>=this.target) emoji('🏮',cx+18,cy-56,22); if(p.key) emoji('🔑',cx-18,cy-56,22);
      if(p.needKey>0){ p.needKey-=1/60; panel(cx-80,cy-104,160,30,'rgba(0,0,0,.7)',10); txt('🔑 열쇠가 필요해요',cx,cy-89,16,'#ffe66b'); }
      if(p.hint>0){ const h=this.houses[this.real]; const a=Math.atan2(h.y-p.y,h.x-p.x); ctx.save(); ctx.translate(cx,cy-70); ctx.rotate(a); ctx.fillStyle='#7cff9b'; ctx.beginPath(); ctx.moveTo(26,0); ctx.lineTo(-10,-14); ctx.lineTo(-10,14); ctx.fill(); ctx.restore(); } }
    scoreBar(ci=>' · 조각 '+(this.ps[ci]?.frags||0)+'/'+this.target+(this.ps[ci]?.key?' 🔑':'')); drawTimer(this); drawDouble();
    txt('조각 '+this.target+'개 🏮 + 문제 맞혀서 받은 🔑 열쇠 → 🛖 마굿간 문 열기 · 🌟📖 먹으면 병사가 도망!',W/2,H-28,20,'#fff');
    if(this.quiz){ drawQuiz(this.quiz,true); txt('📖 퀴즈! 맞히면 🔑 열쇠 + 마굿간 방향 힌트',W/2,60,26,'#ffe66b'); }
    if(this.endT>=0) { panel(W/2-360,H/2-50,720,100,'rgba(0,0,0,.75)',24); txt('⭕ '+nim(CHARS[this.winner].name)+'이 진짜 마굿간을 찾았어요!',W/2,H/2,36,'#ffe66b'); }
  }
};

/* ---------- 5. 마굿간 앞 · 예수님 앞 공연 (저스트댄스 방식) ---------- */
function detectMove(key,smp,t0,t1){
  const w=smp.filter(s=>s.t>=t0&&s.t<=t1); if(w.length<3) return null;
  const A=w.map(s=>s.a); const peak=(f,th)=>{ let b=null,bv=th; for(const s of w){ const v=f(s.a); if(v>bv){bv=v;b=s.t;} } return b; };
  switch(key){
    case 'up': return peak(a=>a[1],4.5);
    case 'down': return peak(a=>-a[1],4.5);
    case 'left': return peak(a=>-a[0],4.5);
    case 'right': return peak(a=>a[0],4.5);
    case 'shake': { const n=A.filter(a=>a[6]>3).length, pos=A.some(a=>a[0]>3), neg=A.some(a=>a[0]<-3); return n>=4&&pos&&neg?peak(a=>a[6],3):null; }
    case 'still': { const still=A.filter(a=>a[6]<1.3).length/A.length; return still>0.75?w[Math.floor(w.length/2)].t:null; }
  } return null;
}
// 춤 그림 (화면 속 사람은 거울처럼: 폰 든 손이 화면 오른쪽)
function drawPicto(x,y,s,key,amt,t,color='#fff'){
  const P0={ r:[[18,-118],[40,-75],[48,-40]], l:[[-18,-118],[-40,-75],[-48,-40]], lean:0, knee:0 };
  const POSES={
    up:   { r:[[18,-118],[30,-170],[36,-222]], l:[[-18,-118],[-46,-88],[-22,-60]], lean:0, knee:0 },
    down: { r:[[18,-112],[50,-70],[70,-30]],  l:[[-18,-112],[-40,-70],[-30,-40]], lean:0.18, knee:16 },
    left: { r:[[18,-118],[-30,-120],[-85,-118]], l:[[-18,-118],[-46,-88],[-22,-60]], lean:-0.15, knee:0 },
    right:{ r:[[18,-118],[70,-122],[122,-125]], l:[[-18,-118],[-46,-88],[-22,-60]], lean:0.15, knee:0 },
    shake:{ r:[[18,-118],[44,-165],[58+Math.sin(t*22)*22,-210]], l:[[-18,-118],[-44,-165],[-58,-205]], lean:Math.sin(t*22)*0.05, knee:6 },
    still:{ r:[[18,-118],[30,-80],[6,-98]], l:[[-18,-118],[-30,-80],[-6,-98]], lean:0, knee:0 },
  };
  const T=POSES[key]||P0, e=clamp(amt,0,1), L=(a,b)=>a+(b-a)*e;
  const arm=side=>T[side].map((p,i)=>[L(P0[side][i][0],p[0]),L(P0[side][i][1],p[1])]);
  ctx.save(); ctx.translate(x,y); ctx.scale(s,s); ctx.rotate(L(0,T.lean));
  ctx.shadowColor=color==='#1a1030'?'rgba(255,255,255,.95)':color; ctx.shadowBlur=26; ctx.strokeStyle=color; ctx.fillStyle=color; ctx.lineCap='round'; ctx.lineJoin='round'; ctx.lineWidth=22;
  const k=L(0,T.knee);
  ctx.beginPath(); ctx.moveTo(-14,-48); ctx.lineTo(-24-k,-20+k*0.5); ctx.lineTo(-26,0); ctx.moveTo(14,-48); ctx.lineTo(24+k,-20+k*0.5); ctx.lineTo(26,0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0,-122); ctx.lineTo(0,-50); ctx.lineWidth=34; ctx.stroke(); ctx.lineWidth=20;
  for(const side of ['l','r']){ const a=arm(side); ctx.beginPath(); ctx.moveTo(a[0][0],a[0][1]); ctx.lineTo(a[1][0],a[1][1]); ctx.lineTo(a[2][0],a[2][1]); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0,-152,24,0,7); ctx.fill(); ctx.shadowBlur=0;
  const h=arm('r')[2]; ctx.fillStyle='#2b2b3d'; ctx.save(); ctx.translate(h[0],h[1]); ctx.fillRect(-7,-14,14,24); ctx.restore();
  if(key==='still'&&e>0.5) emoji('💗',0,-98,40);
  ctx.restore();
}
const PUMP_PERFECT=0.13, PUMP_GOOD=0.28;   // 판정 범위(초): 앞뒤로 PERFECT ±0.13, GOOD ±0.28
const PUMP_KEYS=['L','D','U','R'], PUMP_COL={L:'#ff6fae',D:'#3fa9ff',U:'#38d26b',R:'#ffc43d'}, PUMP_ROT={L:-Math.PI/2,D:Math.PI,U:0,R:Math.PI/2};
function drawPumpArrow(x,y,s,key,fill,glow){ ctx.save(); ctx.translate(x,y); ctx.rotate(PUMP_ROT[key]); ctx.scale(s,s);
  ctx.beginPath(); ctx.moveTo(0,-40); ctx.lineTo(38,0); ctx.lineTo(16,0); ctx.lineTo(16,38); ctx.lineTo(-16,38); ctx.lineTo(-16,0); ctx.lineTo(-38,0); ctx.closePath();
  if(glow){ ctx.shadowColor=PUMP_COL[key]; ctx.shadowBlur=24; }
  if(fill){ ctx.fillStyle=PUMP_COL[key]; ctx.fill(); ctx.lineWidth=5; ctx.strokeStyle='#fff'; ctx.stroke(); } else { ctx.lineWidth=6; ctx.strokeStyle='rgba(255,255,255,.85)'; ctx.stroke(); }
  ctx.restore(); }
const Dance={   // 펌프 방식 공연 (1분 30초)
  enter(){ this.el=0; this.song=pick(SONGS); this.rate=S.songSpeed==='auto'?this.song.speed:+S.songSpeed; this.total=90;
    stopBgm(); this.audio=new Audio(this.song.file); this.audio.playbackRate=this.rate; this.audio.preservesPitch=true; this.audio._base=0.5*S.volume; this.audio.volume=this.audio._base; duckers=[this.audio]; this.audio.play().catch(()=>{}); this.reveal=null;
    this.ended=false; this.audio.onended=()=>{ this.ended=true; };
    this.beat=60/this.song.bpm; this.pts={}; this.combo={}; this.maxc={}; this.cnt={}; this.fb={}; this.lane={};
    joined().forEach(c=>{ this.pts[c]=0; this.combo[c]=0; this.maxc[c]=0; this.cnt[c]={PERFECT:0,GOOD:0,MISS:0}; });
    const total=this.total, tq=[total*0.34,total*0.68], qlen=10; this.notes=[]; this.quizzes=[];
    let step=2; const pairs=[['L','R'],['U','D'],['L','U'],['D','R'],['L','D'],['U','R']]; let last=null;
    for(let b=8;b*this.beat+this.song.offset<total-3;b+=step){ const t=b*this.beat+this.song.offset; step=t<total*0.15?2:(Math.random()<0.4?1:2);
      if(tq.length&&t>=tq[0]){ this.quizzes.push({t,end:t+qlen,q:nextQuiz(),ans:{},order:[],done:false,shown:false}); tq.shift(); }
      let keys; if(t>total*0.15&&step===2&&Math.random()<0.2) keys=pick(pairs); else { let k; do{ k=pick(PUMP_KEYS); }while(k===last); last=k; keys=[k]; }
      this.notes.push({t,keys,hit:{},res:{}}); }
    setupDouble(this); this.dur=total/this.rate; uiAll({mode:'pump'}); this.chartT=0; },
  sendChart(){ if(!this.audio) return; const hostStart=performance.now()-this.audio.currentTime*1000/this.rate; const notes=this.notes.map(n=>[+n.t.toFixed(3),n.keys.join('')]);
    for(const ci of joined()){ const c=P[ci].conn; if(!c) continue; send(ci,{t:'chart',hstart:hostStart,start:c.dmin!=null?hostStart-c.dmin:null,rate:this.rate,notes,pw:PUMP_PERFECT,gw:PUMP_GOOD}); } },
  pauseAudio(p){ if(this.audio){ if(p) this.audio.pause(); else this.audio.play().catch(()=>{}); } },
  stop(){ if(this.audio){ this.audio.pause(); this.audio=null; } duckers=[]; },
  songTimeOf(perfT){ const now=performance.now(); return this.audio.currentTime-(now-perfT)/1000*this.rate; },
  judge(ci,res){ this.cnt[ci][res]++; if(res==='MISS'){ this.combo[ci]=0; } else { this.combo[ci]++; this.maxc[ci]=Math.max(this.maxc[ci],this.combo[ci]); this.pts[ci]+=res==='PERFECT'?2:1; if(this.combo[ci]%10===0) this.pts[ci]+=2; }
    this.fb[ci]={j:res,t:0.9}; send(ci,{t:'judge',j:res,c:this.combo[ci]}); if(res==='PERFECT'){ this.pf=0.35; } },
  onBtn(ci,b){ const dq=this.curQuiz; if(dq){ if(P[ci].kb&&({L:0,U:1,D:2,R:3}[b]!=null)) this.answerDQ(ci,{L:0,U:1,D:2,R:3}[b]); return; }
    if(!this.audio||!PUMP_KEYS.includes(b)) return; this.lane[b]=0.15;
    const st=this.songTimeOf(P[ci].pressT||performance.now()); const W2=PUMP_GOOD*this.rate;
    let best=null,bd=1e9; for(const n of this.notes){ if(n.skip||n.res[ci]||!n.keys.includes(b)||(n.hit[ci]&&n.hit[ci][b]!=null)) continue; const d=Math.abs(n.t-st); if(d<bd&&d<=W2){ bd=d; best=n; } if(n.t>st+W2) break; }
    if(!best) return; (best.hit[ci]=best.hit[ci]||{})[b]=bd;
    if(best.keys.every(k=>best.hit[ci][k]!=null)){ const worst=Math.max(...best.keys.map(k=>best.hit[ci][k])); best.res[ci]=worst<=PUMP_PERFECT*this.rate?'PERFECT':'GOOD'; this.judge(ci,best.res[ci]); } },
  onAns(ci,i){ if(this.curQuiz) this.answerDQ(ci,padIdx(this.curQuiz.perm,ci,i)); },
  answerDQ(ci,i){ const dq=this.curQuiz; if(!dq||dq.done||dq.fast) return; if(dq.ans[ci]===i) return; dq.ans[ci]=i; dq.order=dq.order.filter(c=>c!==ci); dq.order.push(ci); SFX.tick(); const pm=dq.perm[ci]||[0,1,2,3]; ui(ci,{mode:'pump',quiz:{q:dq.q.q,opts:pm.map(j=>({label:dq.q.o[j]})),picked:pm.indexOf(i)}}); },
  update(dt){
    if(!this.audio) return;
    const at=this.audio.currentTime; this.el=at; updateDouble(this);
    this.chartT-=dt; if(this.chartT<=0&&at>0.2){ this.chartT=6; this.sendChart(); }
    for(const k in this.lane) this.lane[k]-=dt; this.flash=this.flash||{}; for(const k in this.flash) this.flash[k]-=dt;
    for(const n of this.notes){ if(n.t>at) break; if(!n.fl&&!n.skip){ n.fl=1; n.keys.forEach(k=>this.flash[k]=0.3); } }
    for(const n of this.notes){ if(n.t+(PUMP_GOOD+0.6)*this.rate>at) break; if(n.skip) continue; for(const ci of joined()) if(!n.res[ci]){ n.res[ci]='MISS'; this.judge(ci,'MISS'); } }   // 늦게 도착하는 신호를 0.6초 더 기다린 뒤 MISS
    this.curQuiz=null;
    for(const q of this.quizzes){ if(at>=q.t&&at<q.end){ this.curQuiz=q; if(!q.shown){ q.shown=true; speak(q.q.q); q.perm={}; uiAll(ci=>{ const pm=q.perm[ci]=shufIdx(q.q.o.length); return {mode:'pump',quiz:{q:q.q.q,opts:pm.map(j=>({label:q.q.o[j]})),picked:null}}; }); } }
      if(this.curQuiz===q&&!q.fast&&joined().every(c=>q.ans[c]!=null)){ q.fast=1; q.end=Math.min(q.end,at+0.6); }
      if(!q.done&&at>=q.end){ q.done=true; const right=joined().filter(c=>q.ans[c]===q.q.a); for(const c of joined()) addTotal(c,right.includes(c)?QUIZ_RIGHT:QUIZ_WRONG); right.length?SFX.ok():SFX.bad(); padResult(joined(),right); this.reveal={t:3,right,q}; uiAll({mode:'pump'}); } }
    // 문제·정답 화면 동안 나올 화살표는 없앰 → 정답 화면이 사라지면 바로 다음 화살표가 올라옴 (MISS 아님, 콤보 유지)
    if(this.curQuiz||this.reveal){ const ahead=at+1.5*this.rate; for(const n of this.notes){ if(n.t>ahead) break; if(!n.skip&&joined().some(c=>!n.res[c])) n.skip=true; } }
    if(this.reveal){ this.reveal.t-=dt; if(this.reveal.t<=0) this.reveal=null; }
    for(const ci in this.fb) this.fb[ci].t-=dt;
    if(this.audio&&at>this.total-2) this.audio.volume=Math.max(0,this.audio._base*(this.total-at)/2);
    if(this.ended||at>=this.total){ this.stop();
      endGame(this,'예수님 앞 공연',rankBy(this.pts),Object.fromEntries(joined().map(c=>[c,'점수 '+this.pts[c]+' · 최고 '+this.maxc[c]+' COMBO'])),this.pts); }
  },
  draw(){
    drawStable(this.el,1); ctx.fillStyle='rgba(8,8,24,.62)'; ctx.fillRect(0,0,W,H);
    const at=this.el, LX=W/2-150, TY=150, PX=430/this.rate;   // 1초에 430px 올라옴
    // 가운데 화살표 길
    ctx.fillStyle='rgba(0,0,0,.45)'; rr(LX-60,70,420,H-80,24); ctx.fill();
    ctx.save(); ctx.shadowColor='#ffe66b'; ctx.shadowBlur=18+(this.pf>0?30:0); ctx.fillStyle=this.pf>0?'rgba(255,240,150,.9)':'rgba(255,230,107,.55)'; ctx.fillRect(LX-58,TY-3,416,6); ctx.restore(); if(this.pf>0) this.pf-=1/60;
    PUMP_KEYS.forEach((k,i)=>{ const x=LX+i*100; if((this.lane[k]||0)>0){ ctx.fillStyle=PUMP_COL[k]+'55'; ctx.fillRect(x-48,80,96,H-100); } const f=Math.max(0,(this.flash&&this.flash[k])||0);
      if(f>0){ ctx.save(); ctx.globalAlpha=f/0.3; ctx.shadowColor=PUMP_COL[k]; ctx.shadowBlur=40; ctx.beginPath(); ctx.arc(x,TY,56*(1.25-f),0,7); ctx.fillStyle=PUMP_COL[k]+'88'; ctx.fill(); ctx.restore(); drawPumpArrow(x,TY,1.12,k,true,true); }
      else drawPumpArrow(x,TY,1,k,false,false); });
    for(const n of this.notes){ const y=TY+(n.t-at)*PX; if(y>H+60) break; if(y<TY-80||n.skip) continue;
      const done=joined().length&&joined().every(c=>n.res[c]&&n.res[c]!=='MISS'); if(done&&y<TY+10) continue;
      if(n.keys.length>1){ ctx.strokeStyle='rgba(255,255,255,.6)'; ctx.lineWidth=6; const xs=n.keys.map(k=>LX+PUMP_KEYS.indexOf(k)*100); ctx.beginPath(); ctx.moveTo(Math.min(...xs),y); ctx.lineTo(Math.max(...xs),y); ctx.stroke(); }
      n.keys.forEach(k=>drawPumpArrow(LX+PUMP_KEYS.indexOf(k)*100,y,0.95,k,true,Math.abs(y-TY)<40)); }
    // 양옆 플레이어 점수판
    const js=joined(); js.forEach((ci,k)=>{ const left=k<3, x=left?20:W-360, y=90+(left?k:k-3)*200; panel(x,y,340,180,'rgba(0,0,0,.55)',20);
      drawChar(ci,x+70,y+165,130,'idle',at); txt(CHARS[ci].name,x+215,y+30,24,CHARS[ci].color); txt(String(this.pts[ci]),x+215,y+75,44,'#fff');
      txt(this.combo[ci]>1?this.combo[ci]+' COMBO':'',x+215,y+118,24,'#ffe66b');
      const f=this.fb[ci]; if(f&&f.t>0){ ctx.globalAlpha=clamp(f.t*1.6,0,1); const sc=1+Math.max(0,f.t-0.7)*1.5; ctx.save(); ctx.translate(x+215,y+156); ctx.scale(sc,sc); txt(f.j,0,0,30,{PERFECT:'#7ff3ff',GOOD:'#ffe66b',MISS:'#ff8a8a'}[f.j]); ctx.restore(); ctx.globalAlpha=1; } });
    // 퀴즈
    const q=this.curQuiz;
    if(q){ ctx.fillStyle='rgba(8,8,24,.88)'; ctx.fillRect(0,0,W,H); panel(140,90,W-280,140,'rgba(255,250,235,.97)',22); wrap(q.q.q,W-340,30).slice(0,2).forEach((l,i)=>txt(l,W/2,130+i*36,30,'#3a1010','center',false)); 
      txt('📱 보기는 각자 폰에서 — 폰마다 순서가 달라요!',W/2,330,34,'#ffe66b');
      txt('📱 폰에서 답을 골라요 ('+Object.keys(q.ans).length+'/'+joined().length+')',W/2,500,32,'#fff');
      const r=clamp(1-(at-q.t)/(q.end-q.t),0,1); rr(W/2-260,540,520,12,6); ctx.fillStyle='#555'; ctx.fill(); rr(W/2-260,540,520*r,12,6); ctx.fillStyle='#2ecc71'; ctx.fill(); }
    if(this.reveal){ ctx.fillStyle='rgba(10,10,30,.92)'; ctx.fillRect(0,0,W,H); { const ans=this.reveal.q.q.o[this.reveal.q.q.a]; txt('정답: '+ans,W/2,200,ans.length>20?36:50,'#ffe66b'); if(this.reveal.q.q.ref) txt('📖 '+this.reveal.q.q.ref,W/2,255,24,'#dde'); }
      js.forEach((ci,k)=>{ const x=W/2+(k-(js.length-1)/2)*220; const ok=this.reveal.right.includes(ci); drawChar(ci,x,640,170,ok?'perform:ok':'perform:bad',at); nameTag(ci,x,656,18); txt(ok?'⭕':'❌',x,360,120,ok?'#2a6ad8':'#d8322a'); }); }
    const pr=clamp(at/this.total,0,1); rr(W/2-200,52,400,8,4); ctx.fillStyle='rgba(255,255,255,.25)'; ctx.fill(); rr(W/2-200,52,400*pr,8,4); ctx.fillStyle='#ffe66b'; ctx.fill();
    txt('🎵 '+this.song.title+(this.rate!==1?' ×'+this.rate:''),W/2,32,22,'#fff'); drawDouble();
  }
};
