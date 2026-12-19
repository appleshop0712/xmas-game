/* =====================================================
   미니게임 5개 (5명이 한 화면에서 함께)
   ===================================================== */
const LVF=()=>[0.75,0.88,1,1.12,1.25][curLevel];
function setupDouble(g){ g.dbl=S.doubleStar?{start:rand(g.dur*0.25,g.dur*0.55),len:10}:null; g.dblShown=false; }
function updateDouble(g,extra=false){ const on=extra||(g.dbl&&g.el>=g.dbl.start&&g.el<g.dbl.start+g.dbl.len); if(on&&!doubleOn){ SFX.fanfare(); speak('더블 별!'); } doubleOn=!!on; }
function drawTimer(g){ const left=Math.max(0,Math.ceil(g.dur-g.el)); panel(W/2-70,8,140,44,'rgba(0,0,0,.55)',14); txt('⏱ '+left,W/2,31,26,left<=5?'#ff6b6b':'#fff'); }
function drawDouble(){ if(doubleOn){ const s=1+Math.sin(performance.now()/120)*0.05; ctx.save(); ctx.translate(W/2,86); ctx.scale(s,s); panel(-150,-24,300,48,'rgba(255,200,0,.9)',24); txt('⭐×2 더블 별!',0,1,28,'#7a1f1f','center',false); ctx.restore(); } }
function spread(js,i,cx=640,gap=170){ return cx+(i-(js.length-1)/2)*gap; }
function endGame(g,title,order,detail){ doubleOn=false; activeQuiz=null; go(RankScene,title,order,detail); }
// RankScene 다음: 마지막 지점이면 엔딩
const _rankNext=RankScene.next; RankScene.next=function(){ if(S.mapMode==='journey'&&journey>=STOPS.length-1){ go(Ending); return; } _rankNext.call(this); };

/* ---------- 1. 설원 산맥 · 스키 ---------- */
const Ski={
  enter(){ this.el=0; this.dur=30; this.objs=[]; this.spawn=0.4; this.off=0; this.ps={}; this.msg=null;
    const js=joined(); js.forEach((ci,k)=>this.ps[ci]={x:spread(js,k),dir:0,stun:0,shield:0,magnet:0,score:0});
    this.gate={at:rand(12,15),obj:null,q:null,res:null}; setupDouble(this); uiAll({mode:'lr',text:'◀ ▶ 로 좌우 이동!'}); },
  get py(){ return 600; },
  update(dt){
    this.el+=dt; updateDouble(this,this.el>this.dur-5); const lv=LVF(); const speed=(300+this.el*8)*lv; this.off=(this.off+speed*dt)%160;
    for(const ci of joined()){ const p=this.ps[ci]; if(!p) continue; const inp=P[ci].input; let d=0;
      if(p.stun>0){ p.stun-=dt; } else { d=(inp.L?-1:0)+(inp.R?1:0); p.x+=d*540*dt; }
      p.dir=p.dir*0.8+d*0.2; p.x=clamp(p.x,150,1130); if(p.shield>0)p.shield-=dt; if(p.magnet>0)p.magnet-=dt; }
    // 등장
    this.spawn-=dt; if(this.spawn<=0&&this.el<this.dur-1){ this.spawn=Math.max(0.28,0.75-this.el*0.012)/lv;
      this.objs.push({k:pick(['tree','tree','rock','snowman']),x:rand(160,1120),y:-60,hit:{}});
      const r=Math.random();
      if(r<0.45) this.objs.push({k:'star',x:rand(160,1120),y:-140,hit:{}});
      else if(r<0.5) this.objs.push({k:'gold',x:rand(160,1120),y:-140,hit:{}});
      else if(r<0.56) this.objs.push({k:'candle',x:rand(160,1120),y:-140,hit:{}});
      else if(r<0.68){ const low=rankBy(Object.fromEntries(joined().map(c=>[c,this.ps[c]?.score||0]))).slice(-2); const tx=low.length&&Math.random()<0.7?this.ps[pick(low)].x+rand(-60,60):rand(160,1120); this.objs.push({k:'gift',x:clamp(tx,160,1120),y:-140,hit:{}}); } }
    // 퀴즈 문
    const G=this.gate; if(!G.obj&&this.el>=G.at){ G.q=nextQuiz(q=>q.ox); G.obj={y:-80}; speak(G.q.q+' 맞으면 오, 틀리면 엑스 문으로!'); SFX.bell(); }
    if(G.obj&&!G.res){ G.obj.y+=110*dt; if(G.obj.y>=this.py){ G.res={t:0,right:[]}; for(const ci of joined()){ const p=this.ps[ci]; if(!p) continue; const a=p.x<640?0:1; if(a===G.q.a){ G.res.right.push(ci); addStar(ci,3,p.x,this.py-140,true); p.score+=3; } } speak('정답은 '+(G.q.a===0?'오':'엑스')); G.res.right.length?SFX.ok():SFX.bad(); } }
    if(G.res){ G.res.t+=dt; }
    for(const o of this.objs){ o.y+=speed*dt;
      for(const ci of joined()){ const p=this.ps[ci]; if(!p||o.hit[ci]) continue;
        if(p.magnet>0&&(o.k==='star'||o.k==='gold')&&Math.abs(o.x-p.x)<170&&o.y>this.py-260&&o.y<this.py){ o.x+=(p.x-o.x)*Math.min(1,dt*6); }
        if(Math.abs(o.x-p.x)<52&&Math.abs(o.y-(this.py-40))<44){ o.hit[ci]=1;
          if(o.k==='star'){ p.score+=addStar(ci,1,p.x,this.py-140); o.gone=1; }
          else if(o.k==='gold'){ p.score+=addStar(ci,3,p.x,this.py-140); o.gone=1; }
          else if(o.k==='candle'){ p.shield=3; floatText('🕯️ 무적!',p.x,this.py-140); SFX.star(); o.gone=1; }
          else if(o.k==='gift'){ o.gone=1; const e=pick(['star','magnet','snow']);
            if(e==='star'){ p.score+=addStar(ci,2,p.x,this.py-140); floatText('🎁 별 +2',p.x,this.py-180); }
            else if(e==='magnet'){ p.magnet=5; floatText('🧲 자석 5초',p.x,this.py-160); SFX.star(); }
            else { const lead=rankBy(Object.fromEntries(joined().map(c=>[c,this.ps[c]?.score||0])))[0]; const lp=this.ps[lead]; if(lp&&lp.shield<=0){ lp.stun=1; floatText('☃️ 눈뭉치!',lp.x,this.py-160,'#9fd4ff'); } floatText('🎁 눈뭉치 발사!',p.x,this.py-180,'#9fd4ff'); SFX.hit(); } }
          else { if(p.shield>0) continue; if(p.stun<=0){ p.stun=0.8; p.score+=addStar(ci,-1,p.x,this.py-140); SFX.hit(); } } } } }
    this.objs=this.objs.filter(o=>o.y<H+80&&!o.gone);
    if(this.el>=this.dur){ const sc=Object.fromEntries(joined().map(c=>[c,this.ps[c]?.score||0])); endGame(this,'스키',rankBy(sc),Object.fromEntries(joined().map(c=>[c,'모은 별 '+(this.ps[c]?.score||0)]))); }
  },
  draw(){
    const g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'#dbe8f7'); g.addColorStop(1,'#ffffff'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    ctx.strokeStyle='rgba(120,150,200,.25)'; ctx.lineWidth=3; for(let y=-160+this.off;y<H;y+=160){ for(const x of [380,640,900]){ ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+10,y+70); ctx.stroke(); } }
    for(let y=-160+this.off;y<H+160;y+=160){ emoji('🌲',60,y,80); emoji('🌲',W-60,y+80,80); emoji('🌲',120,y+80,56); emoji('🌲',W-120,y,56); }
    const G=this.gate; if(G.obj&&(!G.res||G.res.t<2.5)){ const y=Math.min(G.obj.y,this.py);
      ctx.fillStyle='rgba(42,106,216,.25)'; ctx.fillRect(150,y-60,490,70); ctx.fillStyle='rgba(216,50,42,.25)'; ctx.fillRect(640,y-60,490,70);
      ctx.fillStyle='#7a4a1f'; [150,636,1126].forEach(x=>ctx.fillRect(x-6,y-100,12,110)); ctx.fillRect(150,y-104,980,12);
      txt('O',395,y-30,70,'#2a6ad8'); txt('X',885,y-30,70,'#d8322a');
      panel(200,120,880,90,'rgba(255,250,235,.95)',20); wrap(G.q.q,840,28).slice(0,2).forEach((l,i,a)=>txt(l,W/2,165+(i-(a.length-1)/2)*34,28,'#3a1010','center',false));
      if(G.res) txt('정답은 '+(G.q.a===0?'O':'X')+'!  📖 '+G.q.ref,W/2,235,28,'#2e8b57'); }
    for(const o of this.objs){ const em={tree:'🌲',rock:'🪨',snowman:'⛄',star:'⭐',gold:'🌟',candle:'🕯️',gift:'🎁'}[o.k]; if(o.k==='rock'){ ctx.fillStyle='#7f8c8d'; ctx.beginPath(); ctx.ellipse(o.x,o.y,44,30,0,0,7); ctx.fill(); ctx.fillStyle='#fff'; ctx.beginPath(); ctx.ellipse(o.x-6,o.y-18,30,10,0,0,7); ctx.fill(); } else emoji(em,o.x,o.y-10,o.k==='tree'?84:o.k==='snowman'?72:52); }
    const js=joined().slice().sort((a,b)=>(this.ps[a]?.x||0)-(this.ps[b]?.x||0));
    for(const ci of js){ const p=this.ps[ci]; if(!p) continue;
      if(p.shield>0){ ctx.fillStyle='rgba(255,230,107,.35)'; ctx.beginPath(); ctx.arc(p.x,this.py-55,70,0,7); ctx.fill(); }
      if(p.magnet>0) emoji('🧲',p.x+44,this.py-120,28);
      drawChar(ci,p.x,this.py,110,p.stun>0?'ski:fall':p.dir<-0.3?'ski:left':p.dir>0.3?'ski:right':'ski:neutral',this.el,false,p.stun>0&&Math.floor(p.stun*10)%2?0.5:1);
      nameTag(ci,p.x,this.py+22,16); }
    scoreBar(); drawTimer(this); drawDouble(); if(this.el>this.dur-5) txt('마지막 5초 별 2배!',W/2,130,30,'#e67e22');
  }
};

/* ---------- 2. 실크로드 사막 · 그림 갈래길 ---------- */
const Desert={
  enter(){ this.el=0; this.dur=45; this.objs=[]; this.spawn=1; this.off=0; this.ps={}; this.fork=null; this.forkTimes=[rand(6,9),rand(19,22),rand(32,35)]; this.fi=0;
    const js=joined(); js.forEach((ci,k)=>this.ps[ci]={x:spread(js,k,640,160),dir:0,stun:0,score:0,chase:0});
    setupDouble(this); uiAll({mode:'lr',text:'◀ ▶ 로 짐승을 피해요!'}); },
  py:610, paths:[330,640,950],
  update(dt){
    const F=this.fork;
    if(F){ // 갈래길 진행 중: 시간 멈춤
      if(F.quiz&&activeQuiz===F.quiz) F.quiz.update(dt);
      if(F.move){ F.move+=dt; for(const ci of joined()){ const p=this.ps[ci]; const a=F.quiz.ans[ci]; if(p&&a!=null) p.x+=(this.paths[a]-p.x)*Math.min(1,dt*4); } }
      if(F.move>3){ this.fork=null; uiAll({mode:'lr',text:'◀ ▶ 로 짐승을 피해요!'}); }
      return; }
    this.el+=dt; updateDouble(this); const lv=LVF(); const speed=320*lv; this.off=(this.off+speed*dt)%120;
    for(const ci of joined()){ const p=this.ps[ci]; if(!p) continue; const inp=P[ci].input; let d=0; if(p.stun>0) p.stun-=dt; else { d=(inp.L?-1:0)+(inp.R?1:0); p.x+=d*500*dt; } p.dir=p.dir*0.8+d*0.2; p.x=clamp(p.x,220,1060); if(p.chase>0)p.chase-=dt; }
    if(this.fi<this.forkTimes.length&&this.el>=this.forkTimes[this.fi]){ this.fi++; this.startFork(); return; }
    this.spawn-=dt; if(this.spawn<=0&&this.el<this.dur-1){ this.spawn=rand(0.45,0.8)/lv; if(Math.random()<0.62) this.objs.push({k:pick(['🐺','🦁','🐍','🐗']),x:rand(230,1050),y:-60,hit:{}}); else this.objs.push({k:'⭐',x:rand(230,1050),y:-60,hit:{},star:1}); }
    for(const o of this.objs){ o.y+=speed*dt; for(const ci of joined()){ const p=this.ps[ci]; if(!p||o.hit[ci]) continue; if(Math.abs(o.x-p.x)<56&&Math.abs(o.y-(this.py-40))<46){ o.hit[ci]=1; if(o.star){ p.score+=addStar(ci,1,p.x,this.py-150); o.gone=1; } else if(p.stun<=0){ p.stun=0.8; p.score+=addStar(ci,-1,p.x,this.py-150); SFX.hit(); } } } }
    this.objs=this.objs.filter(o=>o.y<H+80&&!o.gone);
    if(this.el>=this.dur){ const sc=Object.fromEntries(joined().map(c=>[c,this.ps[c]?.score||0])); endGame(this,'그림 갈래길',rankBy(sc),Object.fromEntries(joined().map(c=>[c,'모은 별 '+(this.ps[c]?.score||0)]))); }
  },
  startFork(){ const good=pick(FORK_PICS.filter(f=>f.ok)), bad=shuffle(FORK_PICS.filter(f=>!f.ok)).slice(0,2); const ch=shuffle([good,...bad]);
    const q={q:'예수님 탄생과 관련된 길은?',a:ch.indexOf(good)}; SFX.bell(); this.objs=[];
    this.fork={ch,move:0,quiz:makeQuiz(q,{kind:'pics',choices:ch.map(c=>({em:c.em,label:c.label})),revealTime:0.1,
      reward:(right)=>{ for(const ci of joined()){ const p=this.ps[ci]; const a=this.fork.quiz.ans[ci]; if(!p||a==null) continue; if(a===q.a) p.score+=addStar(ci,3,this.paths[a],this.py-170); else { p.chase=2.5; p.score+=addStar(ci,-1,this.paths[a],this.py-170); } } },
      onEnd:()=>{ this.fork.move=0.001; }})}; },
  draw(){
    const g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'#f6c27a'); g.addColorStop(0.35,'#f8dca0'); g.addColorStop(1,'#e9c27e'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#d9a960'; ctx.beginPath(); ctx.moveTo(200,H); ctx.lineTo(540,0); ctx.lineTo(740,0); ctx.lineTo(1080,H); ctx.fill();
    for(let y=-120+this.off;y<H+120;y+=120){ emoji('🌵',90,y,56); emoji('🌴',W-90,y+60,60); emoji('🪨',150,y+70,34); }
    const F=this.fork;
    if(F){ ctx.fillStyle='rgba(0,0,0,.25)'; ctx.fillRect(0,0,W,H);
      panel(W/2-300,70,600,60,'rgba(255,250,235,.95)',20); txt('🎄 예수님 탄생과 관련된 길은?',W/2,101,30,'#7a1f1f','center',false);
      F.ch.forEach((c,i)=>{ const x=this.paths[i]; const rev=F.quiz.phase==='reveal'||F.move; const ok=i===F.quiz.q.a;
        ctx.fillStyle='#6d4c2f'; ctx.fillRect(x-6,330,12,120);
        rr(x-140,160,280,190,22); ctx.fillStyle=rev?(ok?'#c8ffd2':'#f3d6d6'):'#fff3d6'; ctx.fill(); ctx.lineWidth=rev&&ok?8:4; ctx.strokeStyle=rev&&ok?'#2e8b57':'#6d4c2f'; ctx.stroke();
        emoji(c.em,x,230,90); txt(c.label,x,315,22,'#3a1010','center',false); if(rev&&!ok) emoji('❌',x+100,180,34); });
      if(F.quiz.phase==='ask'){ const r=clamp(1-F.quiz.t/F.quiz.time,0,1); rr(W/2-260,140,520,10,5); ctx.fillStyle='#2ecc71'; ctx.fillRect(W/2-260,140,520*r,10);
        let bx=W/2-joined().length*35; for(const ci of joined()){ if(F.quiz.ans[ci]!=null) txt('✔',bx+35,470,26,'#2e8b57'); bx+=70; } txt('📱 폰에서 그림을 골라요 (모두 고르면 공개)',W/2,500,24,'#fff'); } }
    for(const o of this.objs) emoji(o.k,o.x,o.y-10,o.star?50:70);
    for(const ci of joined()){ const p=this.ps[ci]; if(!p) continue; if(p.chase>0) emoji('🐺',p.x+60,this.py-20+Math.sin(this.el*40)*5,70);
      drawChar(ci,p.x,this.py,110,p.dir<-0.3?'verse:left':p.dir>0.3?'verse:right':'verse:f',this.el,false,p.stun>0&&Math.floor(p.stun*10)%2?0.5:1); nameTag(ci,p.x,this.py+22,16); }
    scoreBar(); drawTimer(this); drawDouble();
  }
};

/* ---------- 3. 예루살렘 · 헤롯왕 병사 피하기 ---------- */
const Herod={
  enter(){ this.el=0; this.dur=35; this.goal=1110; this.ps={}; this.phase='safe'; this.pt=rand(2.5,4); this.order=[]; this.quiz=null;
    const js=joined(); const top=300, gap=Math.min(90,360/Math.max(1,js.length-1)); js.forEach((ci,k)=>this.ps[ci]={x:90,y:top+k*gap,v:0,stun:0,star:0,fin:false,taps:P[ci].taps,pose:'run'});
    this.quizAt=curLevel>=2?[rand(10,13),rand(22,25)]:[rand(12,16)]; this.qi=0; uiAll({mode:'shake',text:'폰을 흔들면 달려요!<br>병사가 보면 가만히!'}); },
  update(dt){
    if(this.quiz){ if(activeQuiz===this.quiz) this.quiz.update(dt); return; }
    this.el+=dt; const lv=LVF(); this.pt-=dt;
    if(this.phase==='safe'&&this.pt<=0){ this.phase='warn'; this.pt=1.0; SFX.tick(); speak('병사가 온다!'); }
    else if(this.phase==='warn'&&this.pt<=0){ this.phase='watch'; this.pt=rand(2,3)*lv; SFX.bell(); }
    else if(this.phase==='watch'&&this.pt<=0){ this.phase='safe'; this.pt=rand(2.4,4.2)/lv; }
    if(this.qi<this.quizAt.length&&this.el>=this.quizAt[this.qi]&&this.phase==='safe'){ this.qi++; this.startQuiz(); return; }
    for(const ci of joined()){ const p=this.ps[ci]; if(!p||p.fin) continue;
      const taps=P[ci].taps-p.taps; p.taps=P[ci].taps; const m=shakeLevel(ci,250);
      if(p.star>0) p.star-=dt;
      if(p.stun>0){ p.stun-=dt; p.v=0; continue; }
      p.v+=taps*19; if(m>3) p.v+=(m-3)*12.5*dt*10; p.v*=Math.exp(-2.5*dt); p.v=Math.min(p.v,95);
      const moving=taps>0||m>4.5;
      if(this.phase==='watch'&&moving&&p.star<=0){ p.x=Math.max(90,p.x-70); p.v=0; p.stun=1.2; addStar(ci,0); vib(ci,250); SFX.hit(); floatText('😱 들켰다!',p.x,p.y-150,'#ff8a8a'); continue; }
      p.x+=p.v*dt*1.0;
      p.pose=this.phase==='watch'?(moving?'herod:surprise':'herod:freeze'):(p.v>8?'run':'herod:stop');
      if(p.x>=this.goal){ p.x=this.goal; p.fin=true; this.order.push(ci); SFX.ok(); vib(ci,200); floatText(this.order.length===1?'🥇 1등 도착!':'도착!',p.x-80,p.y-150); } }
    if(joined().every(c=>this.ps[c]?.fin)||this.el>=this.dur){ const rest=joined().filter(c=>!this.order.includes(c)).sort((a,b)=>this.ps[b].x-this.ps[a].x); endGame(this,'헤롯왕 병사 피하기',[...this.order,...rest],Object.fromEntries(joined().map(c=>[c,this.ps[c].fin?'성문 도착 '+(this.order.indexOf(c)+1)+'번째':'간 거리 '+Math.round((this.ps[c].x-90)/10.2)+'%']))); }
  },
  startQuiz(){ const q=nextQuiz(); this.quiz=makeQuiz(q,{reward:(right)=>{ right.forEach(ci=>{ if(this.ps[ci]) this.ps[ci].star=3+0.0; }); },
    onEnd:()=>{ this.quiz=null; uiAll({mode:'shake',text:'폰을 흔들면 달려요!<br>병사가 보면 가만히!'}); for(const ci of joined()){ const p=this.ps[ci]; if(p&&p.star>0) floatText('🌟 3초 무적!',p.x,p.y-150); } }}); },
  draw(){
    const g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'#f2a65a'); g.addColorStop(0.5,'#f7cf8d'); g.addColorStop(1,'#e2c08a'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#d1b07a'; ctx.fillRect(0,90,W,140); for(let x=0;x<W;x+=60){ ctx.fillStyle='#c39f68'; ctx.fillRect(x,70,40,30); }
    ctx.fillStyle='#b98a52'; ctx.fillRect(1140,110,140,560); ctx.fillStyle='#3a2410'; ctx.beginPath(); ctx.moveTo(1160,670); ctx.lineTo(1160,330); ctx.arc(1210,330,50,Math.PI,0); ctx.lineTo(1260,670); ctx.fill(); txt('예루살렘 성문',1210,140,22,'#fff');
    for(const ci of joined()){ const p=this.ps[ci]; if(!p) continue; ctx.fillStyle='rgba(120,80,40,.18)'; ctx.fillRect(60,p.y-8,1080,14); }
    // 병사
    const watch=this.phase==='watch';
    [[1000,300],[1060,450],[1000,600]].forEach(([sx,sy])=>{ drawSoldier(sx,sy,watch); });
    for(const ci of joined()){ const p=this.ps[ci]; if(!p) continue;
      if(p.star>0){ ctx.save(); ctx.globalAlpha=0.5; ctx.fillStyle=`hsl(${(this.el*400)%360},90%,60%)`; ctx.beginPath(); ctx.arc(p.x,p.y-50,62,0,7); ctx.fill(); ctx.restore(); }
      drawChar(ci,p.x,p.y,100,p.stun>0?'herod:knock':p.pose,this.el); nameTag(ci,p.x-70,p.y-20,15); }
    if(watch){ const s=1+Math.sin(this.el*10)*0.04; ctx.save(); ctx.translate(W/2,170); ctx.scale(s,s); txt('🧊 멈춰라! 폰을 가만히!',0,0,60,'#7fd3ff'); ctx.restore(); }
    else if(this.phase==='warn') txt('⚠️ 헤롯왕의 병사가 돌아본다!',W/2,170,50,'#ff9f43');
    else txt('📳 폰을 흔들어 달려요!',W/2,170,40,'#fff');
    scoreBar(); drawTimer(this);
    if(this.quiz){ txt('📖 퀴즈! 맞히면 3초 무적',W/2,60,26,'#ffe66b'); drawQuiz(this.quiz,true); }
  }
};
function drawSoldier(sx,sy,watch){
  ctx.save(); ctx.translate(sx,sy); if(!watch) ctx.scale(-1,1);
  ctx.fillStyle='#9b2c2c'; rr(-22,-90,44,64,9); ctx.fill(); ctx.fillStyle=watch?'#ffe0bd':'#7a4a2a'; ctx.beginPath(); ctx.arc(0,-110,19,0,7); ctx.fill();
  ctx.fillStyle='#95a5a6'; ctx.beginPath(); ctx.arc(0,-116,21,Math.PI,0); ctx.fill(); ctx.fillStyle='#c0392b'; ctx.fillRect(-4,-146,8,18);
  if(watch){ ctx.fillStyle='#222'; ctx.beginPath(); ctx.arc(-10,-110,3,0,7); ctx.arc(-2,-110,3,0,7); ctx.fill(); }
  ctx.strokeStyle='#5d4037'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(-30,-8); ctx.lineTo(-30,-150); ctx.stroke(); ctx.fillStyle='#bdc3c7'; ctx.beginPath(); ctx.moveTo(-37,-150); ctx.lineTo(-23,-150); ctx.lineTo(-30,-172); ctx.fill();
  ctx.fillStyle='#5d4037'; ctx.fillRect(-16,-26,11,26); ctx.fillRect(5,-26,11,26); ctx.restore();
}

/* ---------- 4. 베들레헴 · 마굿간 미로 ---------- */
const MC=31, MR=15, TS=36, MOX=(W-MC*TS)/2, MOY=118;
function genMaze(){
  const g=Array.from({length:MR},()=>Array(MC).fill(1));
  const st=[[1,1]]; g[1][1]=0;
  while(st.length){ const [x,y]=st[st.length-1]; const nb=shuffle([[2,0],[-2,0],[0,2],[0,-2]]).filter(([dx,dy])=>{const nx=x+dx,ny=y+dy;return nx>0&&ny>0&&nx<MC-1&&ny<MR-1&&g[ny][nx]===1;});
    if(!nb.length){ st.pop(); continue; } const [dx,dy]=nb[0]; g[y+dy/2][x+dx/2]=0; g[y+dy][x+dx]=0; st.push([x+dx,y+dy]); }
  for(let y=1;y<MR-1;y++) for(let x=1;x<MC-1;x++) if(g[y][x]===1){ const h=g[y][x-1]===0&&g[y][x+1]===0, v=g[y-1][x]===0&&g[y+1][x]===0; if((h||v)&&Math.random()<0.16) g[y][x]=0; }
  return g;
}
function bfs(g,sx,sy){ const d=Array.from({length:MR},()=>Array(MC).fill(-1)); const q=[[sx,sy]]; d[sy][sx]=0; while(q.length){ const [x,y]=q.shift(); for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx=x+dx,ny=y+dy; if(g[ny]&&g[ny][nx]===0&&d[ny][nx]<0){ d[ny][nx]=d[y][x]+1; q.push([nx,ny]); } } } return d; }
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
    const sf=[0.55,0.68,0.8,0.9,1.0][curLevel];
    this.sold=[[15,7,'chase'],[8,7,'patrol'],[22,7,'patrol']].map(([x,y,m])=>{ while(g[y][x]!==0){ x++; } return {x,y,px:x,py:y,dir:null,m,speed:5*sf}; });
    this.quizAt=[15,35]; this.qi=0; setupDouble(this); uiAll({mode:'dpad',text:'별빛 조각 '+this.target+'개를 모아 진짜 마굿간을 찾아요!'}); },
  onBtn(ci,b){ const p=this.ps[ci]; if(p&&DIRS[b]) p.want=b; },
  canGo(x,y,d){ const [dx,dy]=DIRS[d]; return this.g[y+dy]&&this.g[y+dy][x+dx]===0; },
  stepActor(a,speed,dt,choose){
    if(a.px===a.x&&a.py===a.y){ const d=choose(a); a.dir=d; if(d){ const [dx,dy]=DIRS[d]; a.tx=a.x+dx; a.ty=a.y+dy; } }
    if(a.dir&&a.tx!=null){ const [dx,dy]=DIRS[a.dir]; let mv=speed*dt; const rem=Math.abs(a.tx-a.px)+Math.abs(a.ty-a.py);
      if(mv>=rem){ a.px=a.tx; a.py=a.ty; a.x=a.tx; a.y=a.ty; a.tx=null; return true; } a.px+=dx*mv; a.py+=dy*mv; }
    return false; },
  update(dt){
    if(this.quiz){ if(activeQuiz===this.quiz) this.quiz.update(dt); return; }
    if(this.endT>=0){ this.endT+=dt; if(this.endT>2.5) this.finish(); return; }
    this.el+=dt; updateDouble(this);
    if(this.qi<this.quizAt.length&&this.el>=this.quizAt[this.qi]){ this.qi++; this.startQuiz(); return; }
    for(const ci of joined()){ const p=this.ps[ci]; if(!p) continue; if(p.inv>0)p.inv-=dt; if(p.hint>0)p.hint-=dt; if(p.stun>0){ p.stun-=dt; continue; }
      const inp=P[ci].input; for(const b of ['U','D','L','R']) if(inp[b]) p.want=b;
      const arrived=this.stepActor(p,5.2,dt,a=>{ if(a.want&&this.canGo(a.x,a.y,a.want)) return a.want; if(a.dir&&this.canGo(a.x,a.y,a.dir)) return a.dir; return null; });
      if(arrived||(p.px===p.x&&p.py===p.y)) this.onTile(ci,p); }
    for(const s of this.sold){ this.stepActor(s,s.speed,dt,a=>this.soldierDir(a)); }
    for(const s of this.sold) for(const ci of joined()){ const p=this.ps[ci]; if(!p||p.inv>0) continue; if(Math.abs(s.px-p.px)+Math.abs(s.py-p.py)<0.7) this.caught(ci,p); }
    if(this.frags.size<60&&Math.random()<dt*2){ const [x,y]=pick(this.open); if(!joined().some(c=>this.ps[c]&&Math.abs(this.ps[c].x-x)+Math.abs(this.ps[c].y-y)<3)) this.frags.add(x+','+y); }
    if(this.el>=this.dur) this.finish();
  },
  soldierDir(s){ const opts=Object.keys(DIRS).filter(d=>this.canGo(s.x,s.y,d)); const back={U:'D',D:'U',L:'R',R:'L'}[s.dir];
    if(s.m==='chase'){ const lead=joined().filter(c=>this.ps[c]).sort((a,b)=>this.ps[b].frags-this.ps[a].frags)[0]; if(lead!=null){ const p=this.ps[lead]; const d=bfs(this.g,p.x,p.y); let best=null,bv=1e9; for(const o of opts){ const [dx,dy]=DIRS[o]; const v=d[s.y+dy][s.x+dx]; if(v>=0&&v<bv){bv=v;best=o;} } if(best&&Math.random()<0.85) return best; } }
    const f=opts.filter(o=>o!==back); return pick(f.length?f:opts)||null; },
  onTile(ci,p){
    const k=p.x+','+p.y;
    if(this.frags.has(k)){ this.frags.delete(k); const d=addStar(ci,1,MOX+p.x*TS+TS/2,MOY+p.y*TS-20); p.frags+=d; if(p.frags>=this.target&&p.frags-d<this.target){ floatText('🏮 문을 열 수 있어요!',MOX+p.x*TS,MOY+p.y*TS-50,'#7cff9b'); vib(ci,300); } }
    const hi=this.houses.findIndex(h=>h.x===p.x&&h.y===p.y);
    if(hi>=0&&!this.winner&&p.frags>=this.target&&!this.houses[hi].x2&&p.lastHouse!==hi){ p.lastHouse=hi;
      if(hi===this.real){ this.winner=ci; this.endT=0; SFX.fanfare(); speak(CHARS[ci].name+'님이 진짜 마굿간을 찾았어요!'); uiAll({mode:'wait',text:'⭐ '+CHARS[ci].name+'님이 마굿간을 찾았어요!'}); }
      else { this.houses[hi].x2=true; p.stun=3; SFX.bad(); vib(ci,300); floatText('🙅 방이 없어요!',MOX+p.x*TS,MOY+p.y*TS-40,'#ff8a8a'); } }
    if(hi<0) p.lastHouse=null;
  },
  caught(ci,p){ const drop=Math.min(2,p.frags); p.frags-=drop; addStar(ci,-drop,MOX+p.x*TS,MOY+p.y*TS-30);
    const near=[[1,0],[-1,0],[0,1],[0,-1],[2,0],[0,2],[-2,0],[0,-2]].map(([dx,dy])=>[p.x+dx,p.y+dy]).filter(([x,y])=>this.g[y]&&this.g[y][x]===0&&!this.hset.has(x+','+y));
    for(let i=0;i<drop&&i<near.length;i++) this.frags.add(near[i][0]+','+near[i][1]);
    SFX.hit(); floatText('💂 잡혔다!',MOX+p.x*TS,MOY+p.y*TS-50,'#ff8a8a'); Object.assign(p,{x:p.sx,y:p.sy,px:p.sx,py:p.sy,dir:null,tx:null,want:null,inv:2,stun:0.5}); },
  startQuiz(){ const q=nextQuiz(); this.quiz=makeQuiz(q,{reward:(right)=>{ right.forEach(ci=>{ const p=this.ps[ci]; if(!p) return; p.frags+=addStar(ci,2,null,null,true); p.hint=2.5; }); },
    onEnd:()=>{ this.quiz=null; uiAll({mode:'dpad',text:'별빛 조각 '+this.target+'개를 모아 진짜 마굿간을 찾아요!'}); }}); },
  finish(){ const rest=joined().filter(c=>c!==this.winner).sort((a,b)=>(this.ps[b]?.frags||0)-(this.ps[a]?.frags||0)); const order=this.winner!=null?[this.winner,...rest]:rest;
    endGame(this,'마굿간 미로',order,Object.fromEntries(joined().map(c=>[c,(c===this.winner?'⭐ 진짜 마굿간 발견! · ':'')+'조각 '+(this.ps[c]?.frags||0)+'개']))); },
  draw(){
    ctx.fillStyle='#2a1f3d'; ctx.fillRect(0,0,W,H); bigStar(W-120,70,16,0.6);
    ctx.fillStyle='#d9bd8c'; ctx.fillRect(MOX,MOY,MC*TS,MR*TS);
    const g=this.g; for(let y=0;y<MR;y++) for(let x=0;x<MC;x++) if(g[y][x]===1){ rr(MOX+x*TS+1,MOY+y*TS+1,TS-2,TS-2,7); ctx.fillStyle='#8a6a4a'; ctx.fill(); ctx.fillStyle='#a1805c'; ctx.fillRect(MOX+x*TS+5,MOY+y*TS+5,TS-12,6); }
    ctx.fillStyle='#fff3a0'; for(const k of this.frags){ const [x,y]=k.split(',').map(Number); const cx=MOX+x*TS+TS/2, cy=MOY+y*TS+TS/2; ctx.beginPath(); for(let i=0;i<8;i++){ const r=i%2?3:8; const a=i*Math.PI/4; ctx.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);} ctx.fill(); }
    this.houses.forEach((h,i)=>{ const cx=MOX+h.x*TS+TS/2, cy=MOY+h.y*TS+TS/2; emoji('🏠',cx,cy-2,34); if(h.x2) emoji('❌',cx,cy,30); if(this.winner!=null&&i===this.real){ emoji('👶',cx,cy-30,34); bigStar(cx,cy-60,14); } });
    for(const s of this.sold){ ctx.save(); ctx.translate(MOX+s.px*TS+TS/2,MOY+s.py*TS+TS); ctx.scale(0.36,0.36); drawSoldier(0,0,true); ctx.restore(); }
    for(const ci of joined()){ const p=this.ps[ci]; if(!p) continue; const cx=MOX+p.px*TS+TS/2, cy=MOY+p.py*TS+TS;
      ctx.beginPath(); ctx.arc(cx,cy-TS/2,TS*0.62,0,7); ctx.fillStyle=CHARS[ci].color+'88'; ctx.fill();
      drawChar(ci,cx,cy+6,62,p.stun>0?'common:lose':'idle',this.el,false,p.inv>0&&Math.floor(p.inv*10)%2?0.5:1);
      if(p.frags>=this.target) emoji('🏮',cx+18,cy-56,22);
      if(p.hint>0){ const h=this.houses[this.real]; const a=Math.atan2(h.y-p.y,h.x-p.x); ctx.save(); ctx.translate(cx,cy-70); ctx.rotate(a); ctx.fillStyle='#7cff9b'; ctx.beginPath(); ctx.moveTo(26,0); ctx.lineTo(-10,-14); ctx.lineTo(-10,14); ctx.fill(); ctx.restore(); } }
    scoreBar(ci=>' · 조각 '+(this.ps[ci]?.frags||0)+'/'+this.target); drawTimer(this); drawDouble();
    txt('조각 '+this.target+'개 모으면 🏮 → 🏠 문 열기 · 진짜 마굿간을 찾으면 끝!',W/2,H-28,20,'#fff');
    if(this.quiz){ drawQuiz(this.quiz,true); txt('📖 퀴즈! 맞히면 조각 +2, 마굿간 방향 힌트',W/2,60,26,'#ffe66b'); }
    if(this.endT>=0) { panel(W/2-360,H/2-50,720,100,'rgba(0,0,0,.75)',24); txt('⭐ '+CHARS[this.winner].name+'님이 진짜 마굿간을 찾았어요!',W/2,H/2,36,'#ffe66b'); }
  }
};

/* ---------- 5. 마굿간 앞 · 예수님 앞 공연 ---------- */
function detectMove(key,smp,t0,t1){
  const w=smp.filter(s=>s.t>=t0&&s.t<=t1); if(w.length<3) return null;
  const A=w.map(s=>s.a); const peak=(f,th)=>{ let b=null,bv=th; w.forEach((s,i)=>{ const v=f(s.a); if(v>bv){bv=v;b=s.t;} }); return b; };
  switch(key){
    case 'up': return peak(a=>a[1],6);
    case 'down': return peak(a=>-a[1],6);
    case 'push': return peak(a=>-a[2],6)||peak(a=>Math.abs(a[2]),8);
    case 'side': return peak(a=>Math.abs(a[0]),6);
    case 'bell': { const pos=A.some(a=>a[0]>5), neg=A.some(a=>a[0]<-5); return pos&&neg?peak(a=>Math.abs(a[0]),5):null; }
    case 'jingle': case 'twinkle': { const n=A.filter(a=>a[6]>2.5).length; return n>=4?peak(a=>a[6],2.5):null; }
    case 'heart': { const still=A.filter(a=>a[6]<1.3).length/A.length; return still>0.8?w[Math.floor(w.length/2)].t:null; }
    case 'cradle': { const gs=A.map(a=>a[7]); return Math.max(...gs)-Math.min(...gs)>22?w[Math.floor(w.length/2)].t:null; }
    case 'circle': { const x=A.some(a=>Math.abs(a[0])>4), y=A.some(a=>Math.abs(a[1])>4); return x&&y?peak(a=>a[6],3):null; }
    case 'clap': { let c=0,lt=-1e9,first=null; for(const s of w){ if(s.a[6]>7&&s.t-lt>150){ c++; lt=s.t; first=first??s.t; } } return c>=2?first:null; }
    case 'spin': { let ang=0; for(let i=1;i<w.length;i++) ang+=w[i].a[3]*(w[i].t-w[i-1].t)/1000; return Math.abs(ang)>220?w[Math.floor(w.length/2)].t:null; }
  } return null;
}
const Dance={
  enter(){ this.el=0; this.song=pick(SONGS); this.rate=S.songSpeed==='auto'?this.song.speed:+S.songSpeed;
    this.audio=new Audio(this.song.file); this.audio.playbackRate=this.rate; this.audio.preservesPitch=true; this.audio.volume=0.9*S.volume; this.audio.play().catch(()=>{});
    this.ended=false; this.audio.onended=()=>{ this.ended=true; };
    this.beat=60/this.song.bpm; this.pts={}; this.fb={}; this.kbT={}; joined().forEach(c=>{this.pts[c]=0;this.kbT[c]=[];});
    const maxLv=curLevel<=1?1:curLevel<=3?2:3; const pool=MOVES.filter(m=>m.lv<=maxLv&&(m.key!=='spin'||curLevel>=3));
    this.cues=[]; const total=118; let last=null; let tq=[total*0.35,total*0.7]; this.quizzes=[];
    for(let b=8;b*this.beat+this.song.offset<total-2;b+=4){ const t=b*this.beat+this.song.offset;
      if(tq.length&&t>=tq[0]){ const q=nextQuiz(x=>x.ox); this.quizzes.push({t,end:t+8*this.beat,q,ans:{},done:false,shown:false}); tq.shift(); b+=8; continue; }
      const early=t<total*0.25; let m; do{ m=pick(early?pool.filter(x=>x.lv===1):pool); }while(m===last&&pool.length>1); last=m; this.cues.push({t,m,done:false}); }
    if(this.cues.length) this.cues[this.cues.length-1].m=MOVES.find(m=>m.key==='heart');
    setupDouble(this); this.dur=total/this.rate; speak(this.song.title);
    uiAll({mode:'dance'}); },
  pauseAudio(p){ if(this.audio){ if(p) this.audio.pause(); else this.audio.play().catch(()=>{}); } },
  stop(){ if(this.audio){ this.audio.pause(); this.audio=null; } },
  onBtn(ci,b){ if(P[ci].kb) this.kbT[ci].push(performance.now()); const dq=this.curQuiz; if(dq&&dq.ans[ci]==null&&(b==='L'||b==='R')) this.answerDQ(ci,b==='L'?0:1); },
  onAns(ci,i){ if(this.curQuiz&&this.curQuiz.ans[ci]==null) this.answerDQ(ci,i); },
  answerDQ(ci,i){ const dq=this.curQuiz; dq.ans[ci]=i; SFX.tick(); ui(ci,{mode:'dance',quiz:{q:dq.q.q,ox:true,picked:i}}); },
  update(dt){
    if(!this.audio) return;
    const at=this.audio.currentTime, now=performance.now(); this.el=at; updateDouble(this);
    const toPerf=t=>now-(at-t)/this.rate*1000;
    for(const c of this.cues){ if(!c.done&&at>=c.t+0.8*this.rate){ c.done=true; const tc=toPerf(c.t);
      for(const ci of joined()){ let hit=null;
        if(P[ci].kb){ const k=this.kbT[ci].find(t=>Math.abs(t-tc)<800); hit=k??null; }
        else hit=detectMove(c.m.key,P[ci].mot,tc-800,tc+800);
        let pts=0,label='놓쳤어요'; if(hit!=null){ const off=Math.abs(hit-tc); if(off<=380){pts=2;label='딱 맞음!';} else {pts=1;label='좋아요!';} }
        if(pts){ this.pts[ci]+=addStar(ci,pts); } this.fb[ci]={label,t:1.2,pts}; } } }
    // 율동 퀴즈 (하트 = O, 종 = X)
    this.curQuiz=null;
    for(const q of this.quizzes){ if(at>=q.t&&at<q.end){ this.curQuiz=q; if(!q.shown){ q.shown=true; speak(q.q.q+' 맞으면 하트, 틀리면 종!'); uiAll(ci=>({mode:'dance',quiz:{q:q.q.q,ox:true,picked:null}})); } }
      if(this.curQuiz===q) for(const ci of joined()) if(q.ans[ci]==null&&!P[ci].kb){ const s=P[ci].mot; const h=detectMove('heart',s,now-1500,now), b=detectMove('bell',s,now-1200,now); if(at>q.t+1.5){ if(b!=null) this.answerDQ(ci,1); else if(h!=null) this.answerDQ(ci,0); } }
      if(!q.done&&at>=q.end){ q.done=true; const right=joined().filter(c=>q.ans[c]===q.q.a); right.forEach(c=>{ this.pts[c]+=addStar(c,3,null,null,true); this.fb[c]={label:'⭕ 정답 +3',t:1.6,pts:3}; }); right.length?SFX.ok():SFX.bad(); speak('정답은 '+(q.q.a===0?'오':'엑스')); uiAll({mode:'dance'}); } }
    for(const ci in this.fb){ this.fb[ci].t-=dt; }
    if(this.ended||at>=118){ this.stop(); endGame(this,'예수님 앞 공연',rankBy(this.pts),Object.fromEntries(joined().map(c=>[c,'공연 점수 '+this.pts[c]]))); }
  },
  draw(){
    drawStable(this.el,1);
    const at=this.el; const ahead=4*this.beat*2;
    // 동작 트랙
    panel(40,70,W-80,150,'rgba(0,0,0,.5)',24); const jx=170;
    ctx.beginPath(); ctx.arc(jx,145,58,0,7); ctx.strokeStyle='#ffe66b'; ctx.lineWidth=6; ctx.stroke();
    for(const c of this.cues){ const dtc=c.t-at; if(dtc<-0.6||dtc>ahead) continue; const x=jx+dtc/ahead*(W-260); const near=Math.abs(dtc)<0.5;
      ctx.beginPath(); ctx.arc(x,145,near?56:46,0,7); ctx.fillStyle=near?'#ffe66b':'#fff'; ctx.fill(); emoji(c.m.em,x,138,near?50:40); txt(c.m.name,x,190,near?20:16,'#3a1010','center',false); }
    const nextC=this.cues.find(c=>c.t>=at-0.3); if(nextC&&!this.curQuiz){ panel(W/2-260,240,520,70,'rgba(255,250,235,.95)',20); txt(nextC.m.em+' '+nextC.m.name+' — '+nextC.m.how,W/2,276,28,'#7a1f1f','center',false); }
    if(this.curQuiz){ const q=this.curQuiz; panel(80,230,W-160,140,'rgba(255,250,235,.97)',22); wrap(q.q.q,W-260,30).slice(0,2).forEach((l,i)=>txt(l,W/2,268+i*36,30,'#3a1010','center',false)); txt('맞으면 💗 하트 멈춤  ·  틀리면 🔔 종 흔들기',W/2,345,26,'#a8242b','center',false); }
    const js=joined(); js.forEach((ci,k)=>{ const x=spread(js,k,W/2,200); const beatPh=((at-this.song.offset)/this.beat)%1; const bounce=Math.abs(Math.sin(beatPh*Math.PI))*-16;
      drawChar(ci,x,690+bounce,150,Math.floor(at/this.beat)%2?'common:win':'common:wave',at); nameTag(ci,x,705,16);
      const f=this.fb[ci]; if(f&&f.t>0){ ctx.globalAlpha=clamp(f.t,0,1); txt(f.label,x,500,28,f.pts>=2?'#7cff9b':f.pts?'#ffe66b':'#ff8a8a'); ctx.globalAlpha=1; } });
    txt('🎵 '+this.song.title+(this.rate!==1?' ×'+this.rate:''),W/2,40,22,'#fff'); scoreBar(); drawDouble();
  }
};
