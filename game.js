(() => {
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const home=$('#home'),career=$('#career'),match=$('#match'),canvas=$('#pitch'),ctx=canvas.getContext('2d');
let saved;try{saved=JSON.parse(localStorage.getItem('fe-save')||'{}')}catch{saved={}}
saved={player:'J. Morgan',position:'ST',club:'Northstar FC',ovr:68,xp:0,matches:0,goals:0,...saved};
let game=null,raf=0,lastFrame=0,cameraMode='Broadcast',matchLength=90,quality='Balanced';
const persist=()=>localStorage.setItem('fe-save',JSON.stringify(saved));
const show=view=>{home.classList.toggle('hidden',view!=='home');career.classList.toggle('hidden',view!=='career');match.classList.toggle('hidden',view!=='match')};
function setCommentary(title,sub=''){const c=$('#commentary');c.innerHTML=`<span>FE</span><b>${title}</b>${sub?`<small>${sub}</small>`:''}`}
function toast(text){const t=$('#toast');t.textContent=text;t.classList.remove('hidden');t.style.animation='none';void t.offsetWidth;t.style.animation='';setTimeout(()=>t.classList.add('hidden'),900)}
function careerRender(tab='player'){
 const p=$('#careerPanel');
 if(tab==='player')p.innerHTML=`<div class="career-grid"><div class="career-card"><span class="eyebrow">PLAYER CAREER · SEASON 01</span><h3>THE NEXT CHAPTER IS YOURS.</h3><p>Build your footballer from the ground up. Earn your place, shape your reputation, and chase the moments that make a career unforgettable.</p><div class="career-kpis"><div class="kpi"><span>OVERALL</span><strong>${saved.ovr}</strong></div><div class="kpi"><span>CAREER GOALS</span><strong>${saved.goals}</strong></div><div class="kpi"><span>APPEARANCES</span><strong>${saved.matches}</strong></div></div><label>PLAYER NAME<input id="playerName" maxlength="20" value="${saved.player}"></label><label>POSITION<select id="playerPosition">${['ST','CF','LW','RW','CAM','CM','CDM','LB','CB','RB','GK'].map(x=>`<option ${saved.position===x?'selected':''}>${x}</option>`).join('')}</select></label><label>STARTING CLUB<select id="playerClub">${['Northstar FC','Atlas United','Harbor City','Kingsport Athletic'].map(x=>`<option ${saved.club===x?'selected':''}>${x}</option>`).join('')}</select></label><button class="primary-btn" id="savePlayer">SAVE PLAYER PROFILE</button></div><div class="career-card"><span class="eyebrow">ROAD TO THE TOP</span><h3>SEASON OBJECTIVES</h3><p>Your first season is a blank canvas. Make every performance count.</p><div class="career-list">Make your senior debut <span>${saved.matches?'1':'0'} / 1</span><br>Score 5 league goals <span>${saved.goals} / 5</span><br>Earn a match rating of 8.0 <span>${saved.goals?'1':'0'} / 1</span><br>Win 3 matches <span>${Math.min(saved.wins||0,3)} / 3</span></div><div class="career-kpis"><div class="kpi"><span>REPUTATION</span><strong>${Math.min(99,42+saved.xp)}</strong></div><div class="kpi"><span>TRAINING XP</span><strong>${saved.xp}</strong></div><div class="kpi"><span>FORM</span><strong>${saved.form||'GOOD'}</strong></div></div></div></div>`;
 else p.innerHTML=`<div class="career-grid"><div class="career-card"><span class="eyebrow">MANAGER CAREER · SEASON 01</span><h3>BUILD SOMETHING THAT LASTS.</h3><p>Take the reins at Northstar FC. Set your formation, choose your starting eleven and establish a style of play worth believing in.</p><div class="career-kpis"><div class="kpi"><span>CLUB</span><strong style="font-size:15px">NORTHSTAR</strong></div><div class="kpi"><span>BUDGET</span><strong>€42M</strong></div><div class="kpi"><span>OBJECTIVE</span><strong>TOP 6</strong></div></div><label>FORMATION<select id="formation"><option>4-3-3 · ATTACK</option><option>4-2-3-1 · BALANCED</option><option>3-5-2 · CONTROL</option><option>4-4-2 · CLASSIC</option></select></label><label>TACTICAL APPROACH<select id="tactic"><option>High press · quick counter</option><option>Possession · patient build-up</option><option>Deep block · counter attack</option><option>Wide attack · overlapping fullbacks</option></select></label><button class="primary-btn" id="saveTactics">SAVE TACTICS</button></div><div class="career-card"><span class="eyebrow">SQUAD MANAGEMENT</span><h3>THE STARTING XI</h3><div class="career-list">J. Morgan · ST <span>68 OVR</span><br>A. Okafor · LW <span>76 OVR</span><br>L. Bennett · CAM <span>79 OVR</span><br>M. Silva · CM <span>75 OVR</span><br>D. Reyes · GK <span>77 OVR</span></div><button class="outline-btn" id="managerPlay" style="margin-top:18px">PLAY NEXT FIXTURE ↗</button></div></div>`;
 $('#savePlayer')?.addEventListener('click',()=>{saved.player=$('#playerName').value.trim()||'J. Morgan';saved.position=$('#playerPosition').value;saved.club=$('#playerClub').value;persist();careerRender('player');toast('PROFILE SAVED')});$('#saveTactics')?.addEventListener('click',()=>toast('TACTICS SET'));$('#managerPlay')?.addEventListener('click',()=>startMatch('manager'));
}
function openCareer(tab='player'){show('career');$$('.tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));careerRender(tab)}
$$('.tab').forEach(b=>b.onclick=()=>{ $$('.tab').forEach(t=>t.classList.remove('active'));b.classList.add('active');careerRender(b.dataset.tab)});
$('#careerBtn').onclick=()=>openCareer('player');$('#careerBack').onclick=()=>show('home');$('#playNow').onclick=()=>startMatch('quick');$$('.mode-card').forEach(b=>b.onclick=()=>{if(b.dataset.mode==='player')openCareer('player');else if(b.dataset.mode==='manager')openCareer('manager');else startMatch(b.dataset.mode)});$('#allModes').onclick=()=>startMatch('tournament');
$('#settingsBtn').onclick=()=>$('#settingsModal').classList.remove('hidden');$('#settingsClose').onclick=()=>$('#settingsModal').classList.add('hidden');$('#saveSettings').onclick=()=>{$('#settingsModal').classList.add('hidden');quality=$('#quality').value;cameraMode=$('#cameraSelect').value;matchLength=Number($('#matchLength').value);resize();toast('SETTINGS SAVED')};
function resize(){const d=Math.min(devicePixelRatio||1,quality==='High fidelity'?1.7:quality==='Performance'?1:1.25);canvas.width=Math.floor(innerWidth*d);canvas.height=Math.floor(innerHeight*d);ctx.setTransform(d,0,0,d,0,0)}addEventListener('resize',resize);resize();
const rand=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function player(team,x,y,i,role='field'){return {team,x,y,vx:0,vy:0,number:i+1,role,stamina:100,phase:rand(0,6),action:0,skill:0}}
function nearestPlayer(team,x,y){return game.players.filter(p=>p.team===team&&p.role!=='GK').sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0]}
function startMatch(mode='quick'){
 cancelAnimationFrame(raf);show('match');const formation=[[50,86],[22,74],[40,77],[60,77],[78,74],[28,57],[50,61],[72,57],[25,37],[50,32],[75,37]],players=[];
 for(let i=0;i<11;i++){players.push(player(0,formation[i][0],formation[i][1],i,i===0?'GK':'field'));players.push(player(1,100-formation[i][0],100-formation[i][1],i,i===0?'GK':'field'))}
 const striker=players.find(p=>p.team===0&&p.number===10);striker.x=49;striker.y=51;
 game={mode,players,ball:{x:50,y:50,vx:0,vy:0,z:0,vz:0,owner:striker,lastTeam:0},score:[0,0],time:0,minute:0,limit:mode==='practice'?Infinity:matchLength,half:1,paused:false,over:false,selected:players.indexOf(striker),keys:{},joy:{x:0,y:0},shotCharge:0,commentaryAt:0,goalPause:0,weather:Math.random()<.18?'rain':'clear'};
 $('#homeScore').textContent='0';$('#awayScore').textContent='0';$('#timer').innerHTML='00:00 <span>1ST</span>';$('#matchHint').textContent='WASD / ARROWS MOVE  ·  J PASS  ·  U THROUGH  ·  K SHOOT  ·  SPACE SPRINT';setCommentary(mode==='practice'?'PRACTICE ARENA · BALL AT YOUR FEET':'WELCOME TO NORTHSTAR ARENA',mode==='practice'?'FREE TRAINING':'FRIENDLY · MATCHDAY 01');$('#playerTag').textContent=`${saved.position==='GK'?'1':'10'}  ·  ${saved.player.toUpperCase()}`;
 lastFrame=performance.now();raf=requestAnimationFrame(loop)
}
$('#pauseBtn').onclick=()=>togglePause();
function showModal(title,desc,buttons,eyebrow='MATCH PAUSED',stats=''){$('#modalContent').innerHTML=`<span class="eyebrow">${eyebrow}</span><h2>${title}</h2><p>${desc}</p>${stats?`<div class="match-stats">${stats}</div>`:''}<div class="modal-actions">${buttons.map(x=>`<button class="${x.primary?'primary-btn':'outline-btn'}" data-modal="${x.id}">${x.label}</button>`).join('')}</div>`;$('#overlay').classList.remove('hidden');$$('[data-modal]').forEach(b=>b.onclick=()=>{const id=b.dataset.modal;if(id==='resume'){$('#overlay').classList.add('hidden');game.paused=false;lastFrame=performance.now();raf=requestAnimationFrame(loop)}if(id==='restart')startMatch(game.mode);if(id==='quit'){cancelAnimationFrame(raf);$('#overlay').classList.add('hidden');show('home')}if(id==='continue'){ $('#overlay').classList.add('hidden');show('home')}})}
function togglePause(){if(!game||game.over)return;game.paused=true;cancelAnimationFrame(raf);showModal('TAKE A BREATHER','The crowd is waiting. Your story is still being written.',[{id:'resume',label:'BACK TO MATCH',primary:true},{id:'restart',label:'RESTART'},{id:'quit',label:'EXIT MATCH'}])}
function finishMatch(){const [a,b]=game.score;game.over=true;game.paused=true;saved.matches++;saved.xp+=a>b?5:2;if(a>b)saved.wins=(saved.wins||0)+1;saved.form=a>b?'GREAT':a===b?'GOOD':'FAIR';persist();showModal(a>b?'A LEGENDARY WIN.':a===b?'ALL SQUARE.':'THE NEXT CHAPTER AWAITS.',`${a>b?'Northstar rise to the occasion.':a===b?'A hard-fought contest ends level.':'A tough result. The response starts now.'} Every match is a lesson.`,[{id:'continue',label:'CONTINUE',primary:true},{id:'restart',label:'REMATCH'},{id:'quit',label:'EXIT'}],'FULL TIME',`<div><strong>${a} — ${b}</strong><small>FINAL SCORE</small></div><div><strong>${Math.floor(game.minute)}′</strong><small>MATCH MINUTES</small></div>`)}

function getUser(){return game.players[game.selected]}
function ballOwner(){return game.ball.owner}

function userAction(type){
 if(!game||game.paused||game.over)return;
 const g=game,b=g.ball,u=getUser();
 if(type==='switch'){
  const candidates=g.players.filter(p=>p.team===0&&p.role!=='GK');
  const target=candidates.sort((a,c)=>dist(a,b)-dist(c,b))[0];
  g.selected=g.players.indexOf(target);setPlayerTag(target);return;
 }
 if(type==='tackle'){
  for(const p of g.players){if(p.team===0&&dist(p,b)<3&&(!b.owner||b.owner.team===1)){b.owner=p;b.vx=b.vy=b.vz=0;setCommentary('CLEAN TACKLE','NORTHSTAR RECOVER');return}}
 }
 if(type==='skill'){if(dist(u,b)<4&&b.owner===u){u.action=.7;setCommentary('FANCY FEET','THE CROWD EXPECTS SOMETHING');}}
 if(type==='pass'||type==='through'||type==='shoot'){
  if(b.owner!==u){
   if(dist(u,b)<4){b.owner=u;b.vx=b.vy=b.vz=0}
   else return;
  }
  b.owner=null;
  if(type==='pass'||type==='through'){
   const targets=g.players.filter(p=>p.team===0&&p!==u&&p.role!=='GK');
   let target;
   if(type==='through'){
    const advanced=targets.filter(p=>p.x>u.x+2).sort((a,c)=>dist(u,a)-dist(u,c));
    target=advanced[0]||targets.sort((a,c)=>dist(u,a)-dist(u,c))[0];
   }else{
    targets.sort((a,c)=>dist(u,a)-dist(u,c));
    target=targets[Math.floor(Math.random()*Math.min(3,targets.length))];
   }
   if(target){passBall(u,target.x+(type==='through'?5:0),target.y,type==='through'?12:8);setCommentary(type==='through'?'THREADING THE NEEDLE':'GOOD MOVEMENT','NORTHSTAR KEEP THE BALL')}
   else{b.owner=u}
  }else{
   const power=Math.min(1,.55+g.shotCharge);
   const dx=100-u.x,dy=50-u.y,len=Math.hypot(dx,dy)||1;
   b.vx=dx/len*42*power;b.vy=dy/len*42*power;b.vz=9*power;b.lastTeam=0;g.shotCharge=0;
   setCommentary('SHOT!','J. MORGAN HAS THE BALL');
  }
 }
}

function passBall(from,tx,ty,pace){const b=game.ball,dx=tx-from.x,dy=ty-from.y,len=Math.hypot(dx,dy)||1;b.vx=dx/len*pace;b.vy=dy/len*pace;b.vz=1.5;b.lastTeam=0;setCommentary('GOOD MOVEMENT','NORTHSTAR KEEP THE BALL')}
function setPlayerTag(p){$('#playerTag').textContent=`${p.number}  ·  ${p.team===0?saved.player.toUpperCase():('ATLAS '+p.number)}`}

addEventListener('keydown',e=>{if(!game)return;const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' ','w','a','s','d','j','u','k','q'].includes(k))e.preventDefault();game.keys[k]=true;if(k==='j')userAction('pass');if(k==='u')userAction('through');if(k==='k')userAction('shoot');if(k==='q')userAction('switch')});
addEventListener('keyup',e=>{if(game)game.keys[e.key.toLowerCase()]=false});

function setupControls(){
 $$('.control-btn').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();const type=b.dataset.action;if(type==='shoot')game.shotCharge=.35;userAction(type!=='shoot'?type:'shoot')},{passive:false}));
 const zone=$('#joystick'),knob=$('#joyKnob');let active=false;
 const move=e=>{if(!active||!game)return;const r=zone.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;const t=e.touches?.[0]||e;let dx=t.clientX-cx,dy=t.clientY-cy;const len=Math.hypot(dx,dy)||1,m=Math.min(38,len);dx=dx/len*m;dy=dy/len*m;knob.style.transform=`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))`;game.joy.x=dx/38;game.joy.y=dy/38};
 const end=()=>{active=false;if(game)game.joy.x=game.joy.y=0;knob.style.transform='translate(-50%, -50%)'};
 zone.addEventListener('pointerdown',e=>{active=true;zone.setPointerCapture(e.pointerId);move(e)});zone.addEventListener('pointermove',move);zone.addEventListener('pointerup',end);zone.addEventListener('pointercancel',end);
}
setupControls();

function update(dt){
 if(!game||game.paused||game.over)return;
 const g=game,b=g.ball;
 g.time+=dt;
 g.crowdPhase=(g.crowdPhase||0)+dt;
 if(g.mode!=='practice'){
  g.minute=Math.min(g.limit,g.minute+dt*(g.limit/120));
  const shown=Math.floor(g.minute),sec=Math.floor((g.minute%1)*60);
  $('#timer').innerHTML=`${String(shown).padStart(2,'0')}:${String(sec).padStart(2,'0')} <span>${g.half===1?'1ST':'2ND'}</span>`;
 }
 if(g.goalPause){g.goalPause-=dt;if(g.goalPause<=0){g.goalPause=0;b.x=50;b.y=50;b.vx=b.vy=b.vz=0;const owner=g.players[9];owner.x=49;owner.y=51;b.owner=owner;setCommentary('BACK UNDERWAY','NORTHSTAR ARENA')}return}
 if(g.mode!=='practice'&&g.minute>=g.limit){if(g.half===1){g.half=2;g.minute=g.limit/2;setCommentary('HALF-TIME','THE MANAGERS HEAD TO THE TUNNEL');g.goalPause=2.8;return}finishMatch();return}

 const u=getUser();
 let mx=(g.keys.d||g.keys.arrowright?1:0)-(g.keys.a||g.keys.arrowleft?1:0)+g.joy.x;
 let my=(g.keys.s||g.keys.arrowdown?1:0)-(g.keys.w||g.keys.arrowup?1:0)+g.joy.y;
 const ml=Math.hypot(mx,my)||1;if(ml>1){mx/=ml;my/=ml}
 const sprint=g.keys[' ']||g.keys.shift?1.45:1;
 u.vx=mx*14*sprint;u.vy=my*14*sprint;u.x=clamp(u.x+u.vx*dt,4,96);u.y=clamp(u.y+u.vy*dt,8,92);u.phase+=dt*4;
 u.action=Math.max(0,(u.action||0)-dt);

 for(const p of g.players){
  if(p===u)continue;
  if(p.team===0){
   if(b.owner===p||(!b.owner&&b.lastTeam===0&&dist(p,b)<25)){const dx=b.owner===p?b.x-p.x:0,dy=b.owner===p?b.y-p.y:0,pulse=Math.hypot(dx,dy)||1;p.vx=(dx/pulse)*8;p.vy=(dy/pulse)*8}else{
    const attack=p.number>5;p.vx=((50+(p.number%2?14:-14))-p.x)*.08+(attack&&p.number>7?(b.x-p.x)*.08:0);p.vy=((55+(p.number<5?22:-12))-p.y)*.08
   }
  }else{
   if(p.role==='GK'&&p.team===1){p.vx=(95-p.x)*.12;p.vy=(clamp(b.y,42,58)-p.y)*.18}else if(b.owner?.team===0){const dx=u.x-p.x,dy=u.y-p.y,len=Math.hypot(dx,dy)||1;p.vx=dx/len*7;p.vy=dy/len*7}else{p.vx=((b.x-p.x)*.12)+(b.owner?.team===1?(50-p.x)*.04:0);p.vy=(b.y-p.y)*.12}
  }
  p.x=clamp(p.x+p.vx*dt,3,97);p.y=clamp(p.y+p.vy*dt,7,93);p.phase+=dt*(2+Math.hypot(p.vx,p.vy)*.08);
 }

 if(b.owner){const o=b.owner;b.x=o.x+b.vx*0.02;b.y=o.y+b.vy*0.02;b.z=.7}
 else{b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.vz-=16*dt;if(b.z<0){b.z=0;b.vz=-b.vz*.18;b.vx*=.82;b.vy*=.82}b.vx*=1-dt*.12;b.vy*=1-dt*.12}

 for(const p of g.players){if(p!==b.owner&&dist(p,b)<2.1){if(p.team===1&&!b.owner){b.owner=p;b.vx=b.vy=b.vz=0;setCommentary('ATLAS WIN POSSESSION','THE DEFENDER STEPS IN')}else if(p.team===0&&!b.owner){b.owner=p;b.vx=b.vy=b.vz=0}}}

 if(b.owner&&b.owner.team===1&&dist(b.owner,{x:100,y:50})<40){b.owner=null;b.vx=-12;b.vy=rand(-7,7)}
 if(b.owner&&b.owner.team===0&&b.owner.role==='field'&&dist(b.owner,{x:100,y:50})<19){b.owner=null;b.vx=20;b.vy=rand(-9,9)}
 if(b.owner&&b.owner.team===1&&b.owner.role==='field'&&b.owner.x<20){b.owner=null;b.vx=-20;b.vy=rand(-9,9)}

 if(b.x>101&&b.y>36&&b.y<64){b.owner=null;b.vx=b.vy=0;g.score[0]++;saved.goals++;persist();$('#homeScore').textContent=g.score[0];setCommentary('GOALLLL!','NORTHSTAR FC');b.z=0;g.goalPause=3.2}
 else if(b.x<-1&&b.y>36&&b.y<64){b.owner=null;g.score[1]++;$('#awayScore').textContent=g.score[1];setCommentary('ATLAS SCORE','NORTHSTAR ARE CAUGHT');g.goalPause=3.2}
 else if(b.x<2||b.x>98){b.vx=-b.vx*.55;b.x=clamp(b.x,2,98)}
 if(b.y<5||b.y>95){b.vy=-b.vy*.55;b.y=clamp(b.y,5,95)}

 g.commentaryAt+=dt;if(g.commentaryAt>14){g.commentaryAt=0;setCommentary(['NORTHSTAR BUILD','THE CROWD RISES','POCKETS OF SPACE'][Math.floor(Math.random()*3)],'NORTHSTAR ARENA')}
}

function project(x,y,z=0){
 const w=canvas.clientWidth,h=canvas.clientHeight;
 const cam=cameraMode==='Dynamic'?gCam():cameraMode==='Tele'?0.16:0.1;
 const horizon=h*(.19+cam),scale=cameraMode==='Co-op'?Math.min(w,h)/74:Math.min(w,h)/82;
 const px=w/2+(x-50)*scale*(.72+.28*(y/100));
 const py=horizon+(y/100)*(h-horizon*.78)+z*scale*.5;
 return [px,py,scale];
}
let crowdTick=0;function gCam(){crowdTick+=.001;return .16+Math.sin(crowdTick*8)*.03}

function drawPitch(){
 const w=canvas.clientWidth,h=canvas.clientHeight;
 ctx.clearRect(0,0,w,h);
 const sky=ctx.createLinearGradient(0,0,0,h*.35);sky.addColorStop(0,'#071511');sky.addColorStop(1,'#1a3328');ctx.fillStyle=sky;ctx.fillRect(0,0,w,h*.38);
 ctx.fillStyle='#15231e';ctx.fillRect(0,0,w,h*.12);
 ctx.fillStyle='#20372d';for(let i=0;i<30;i++){ctx.beginPath();ctx.arc((i*73)%w,h*.09+((i*31)%34),rand(.5,1.7),0,7);ctx.fill()}
 const field=ctx.createLinearGradient(0,h*.25,0,h);field.addColorStop(0,'#6e9553');field.addColorStop(1,'#2f603c');ctx.fillStyle=field;
 ctx.beginPath();ctx.moveTo(w*.22,h*.28);ctx.lineTo(w*.78,h*.28);ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();ctx.fill();
 ctx.save();ctx.beginPath();ctx.moveTo(w*.22,h*.28);ctx.lineTo(w*.78,h*.28);ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();ctx.clip();
 for(let i=0;i<12;i++){ctx.fillStyle=i%2?'#5f884d':'#668f50';ctx.beginPath();ctx.moveTo(w*.5+i*w*.04,h*.28);ctx.lineTo(w*.5+(i+1)*w*.04,h*.28);ctx.lineTo(w+i*w*.045,h);ctx.lineTo(w*(i/12),h);ctx.closePath();ctx.fill()}
 ctx.restore();
 ctx.strokeStyle='#d9e3cbbb';ctx.lineWidth=1.5;
 const corners=[[3,8],[97,8],[97,92],[3,92]];ctx.beginPath();corners.forEach((c,i)=>{const p=project(c[0],c[1]);i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])});ctx.closePath();ctx.stroke();
 let a=project(50,8),b=project(50,92);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();ctx.beginPath();const cp=project(50,50);ctx.arc(cp[0],cp[1],Math.min(w,h)/9,0,7);ctx.stroke();
 ctx.fillStyle='#d6e7c8';ctx.font='800 15px Barlow Condensed, sans-serif';ctx.textAlign='center';ctx.fillText('NORTHSTAR ARENA',w/2,h*.22);
 if(game?.weather==='rain'){ctx.strokeStyle='#cbe4ff55';ctx.lineWidth=1;for(let i=0;i<45;i++){const x=(i*97+game.time*80)%w,y=(i*53+game.time*140)%h;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-7,y+15);ctx.stroke()}}
}

function draw(){
 drawPitch();if(!game)return;
 const sorted=[...game.players].sort((a,b)=>a.y-b.y);
 for(const p of sorted){const [x,y,s]=project(p.x,p.y);const r=Math.max(4,Math.min(9,s*.09));ctx.save();ctx.translate(x,y);ctx.fillStyle='#00000045';ctx.beginPath();ctx.ellipse(0,r*.8,r*1.2,r*.55,0,0,7);ctx.fill();ctx.rotate((p.vx||0)*.015);ctx.fillStyle=p.team===0?(p===getUser()?'#d9f46a':'#eef4df'):'#c73f48';ctx.beginPath();ctx.ellipse(0,-r*.8,r*.62,r*.9,0,0,7);ctx.fill();ctx.fillStyle=p.team===0?'#7b9a62':'#8c2d38';ctx.fillRect(-r*.55,-r*.8,r*1.1,r*.7);ctx.fillStyle='#e2ae79';ctx.beginPath();ctx.arc(0,-r*1.55,r*.42,0,7);ctx.fill();ctx.fillStyle='#f1f5e8';ctx.font=`800 ${Math.max(7,r*.9)}px Barlow Condensed`;ctx.textAlign='center';ctx.fillText(p.number,0,-r*.72);if(p===getUser()){ctx.strokeStyle='#dafa65';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,-r*1.8,r*1.55,0,7);ctx.stroke()}ctx.restore()}
 const [bx,by,s]=project(game.ball.x,game.ball.y,game.ball.z);ctx.save();ctx.translate(bx,by);ctx.fillStyle='#0007';ctx.beginPath();ctx.ellipse(1,3,5,2,0,0,7);ctx.fill();ctx.fillStyle='#f4f3df';ctx.beginPath();ctx.arc(0,-game.ball.z*s*.18,Math.max(3,4.5*s*.08),0,7);ctx.fill();ctx.fillStyle='#52605a';ctx.beginPath();ctx.arc(0,-game.ball.z*s*.18,1.2,0,7);ctx.fill();ctx.restore();
}

function loop(now){if(!game)return;const dt=Math.min(.033,(now-lastFrame)/1000||0);lastFrame=now;update(dt);draw();if(!game.paused&&!game.over)raf=requestAnimationFrame(loop)}
})();
