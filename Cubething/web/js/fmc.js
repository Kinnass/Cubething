/* CubeTime — Fewest Moves (FMC) attempts for 3x3 FMC sessions.
   Start screen (1 hour or no limit, or your own scramble), then a full-screen solve page:
   countdown, scramble with a net, the solution written step by step on a move keypad
   (NISS moves in brackets, // comments), a live move count and a check that it solves the cube.
   The result is saved as a solve whose value is the move count (t = moves*1000, fm = moves). */
(function(){
'use strict';
const KEY='cl.fmcRun',LIM='cl.fmlim';
let A=null,run=null,timerI=0,page=0,undo=[];
const ls={get:(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- moves ---------- */
const ROT=/^[xyz]/,SLICE=/^[MES]/;
const cost=m=>m=='@'||ROT.test(m)?0:SLICE.test(m)?2:1;
function invMove(m){if(m=='@')return m;if(/2'?$/.test(m))return m.replace(/'$/,'');return /'$/.test(m)?m.slice(0,-1):m+"'"}
const inverse=a=>a.slice().reverse().map(invMove);
/* every step: {m:[{v:"R'",i:false},...], c:"comment"} */
function split(steps){const n=[],v=[];for(const s of steps)for(const t of s.m){if(t.v=='@')continue;(t.i?v:n).push(t.v)}return {n,v}}
function finalSol(steps){const {n,v}=split(steps);return n.concat(inverse(v))}
const count=steps=>finalSol(steps).reduce((a,m)=>a+cost(m),0);
const stepCount=s=>s.m.reduce((a,t)=>a+cost(t.v),0);
function solved(scr,steps){const st=cubeState(3,scr+' '+finalSol(steps).join(' ')),c={};
  for(const k of st){const f=faceOf(k.nm);if(c[f]==null)c[f]=k.c;else if(c[f]!=k.c)return false}return true}
/* text form, e.g. "R U (F' L) // pair" */
function stepText(s){let o=[],inv=false;for(const t of s.m){if(t.i&&!inv){o.push('(');inv=true}if(!t.i&&inv){o.push(')');inv=false}o.push(t.v)}if(inv)o.push(')');
  return o.join(' ').replace(/\( /g,'(').replace(/ \)/g,')')}
function parseLine(line){const [mv,...cm]=line.split('//'),out=[];let inv=false;
  for(let tk of mv.replace(/\(/g,' ( ').replace(/\)/g,' ) ').trim().split(/\s+/).filter(Boolean)){
    if(tk=='('){inv=true;continue}if(tk==')'){inv=false;continue}tk=tk.replace(/’/g,"'");
    if(tk=='@'||/^([URFDLB]w?|[urfdlbxyzMES])(2'?|'|)$/.test(tk))out.push({v:tk,i:inv});else throw new Error(tk)}
  return {m:out,c:cm.join('//').trim()}}

/* ---------- storage ---------- */
const save=()=>run?ls.set(KEY,run):localStorage.removeItem(KEY);
const left=()=>run.lim?run.lim-(Date.now()-run.t0):null;
const clock=ms=>{ms=Math.max(0,ms);const s=Math.floor(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};

/* ---------- start screen (inside the timer view) ---------- */
function box(s){const v=A.solvesOf(s.id).sort((a,b)=>a.d-b.d),vals=v.map(A.val),ok=vals.filter(x=>x!==Infinity);
  const best=ok.length?Math.min(...ok):NaN,last3=vals.slice(-3),mo3=last3.length==3?(last3.includes(Infinity)?Infinity:last3.reduce((a,b)=>a+b,0)/3):NaN,
    mean=ok.length?ok.reduce((a,b)=>a+b,0)/ok.length:NaN,lim=ls.get(LIM,1);
  const st=[['Best',best],['Mo3',mo3],['Mean',mean]].map(([k,x])=>`<div><b>${A.fmt(x)}</b><span>${k}</span></div>`).join('');
  return `<div class="fmS">${st}</div><div class="fmSeg"><button data-l="1" class="${lim?'on':''}">1 hour</button><button data-l="0" class="${lim?'':'on'}">No time limit</button></div>
    <button class="btn pri fmGo" id="fmGo">Start</button><button class="fmOwn" id="fmOwn">Enter scramble</button>
    ${v.length?`<div class="fmLast mut">Last: <b>${esc(A.lab(v[v.length-1]))}</b>${v[v.length-1].sol?` · ${esc(v[v.length-1].sol)}`:''}</div>`:''}`}
function bindBox(el){
  el.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{ls.set(LIM,+b.dataset.l);A.renderTimer()});
  el.querySelector('#fmGo').onclick=()=>begin(A.curScr());
  el.querySelector('#fmOwn').onclick=()=>A.openSheet('Enter scramble',`<textarea id="fmSc" placeholder="R' U' F ... R' U' F" style="height:120px;font-family:var(--mono)"></textarea><button id="fmScOk" class="btn pri" style="width:100%;margin-top:10px">Start</button>`,sh=>{
    sh.querySelector('#fmScOk').onclick=()=>{const t=sh.querySelector('#fmSc').value.replace(/\s+/g,' ').trim();if(!t){A.toast('Type a scramble first');return}
      if(t.split(' ').some(m=>!/^([URFDLB]w?|[xyzMES])(2'?|'|)$/.test(m))){A.toast('That doesn’t look like a 3x3 scramble');return}A.closeSheet();begin(t,true)}});
}
function begin(scr,own){if(!scr)return;const s=A.ses();run={sid:s.id,scr,own:!!own,t0:Date.now(),lim:ls.get(LIM,1)?3600000:0,steps:[{m:[],c:''}],cur:0,pos:0,note:''};undo=[];page=0;save();open()}

/* ---------- the solve page ---------- */
function el(){let e=document.getElementById('fmc');if(!e){e=document.createElement('div');e.id='fmc';document.body.appendChild(e)}return e}
function open(){const e=el();e.classList.add('on');document.body.classList.add('fmon');draw();clearInterval(timerI);timerI=setInterval(tick,250);tick()}
function close(){clearInterval(timerI);const e=document.getElementById('fmc');if(e){e.classList.remove('on');e.innerHTML=''}document.body.classList.remove('fmon');A.renderTimer()}
function tick(){if(!run)return;const t=document.getElementById('fmT');if(!t)return;const l=left();
  if(l==null){t.textContent=clock(Date.now()-run.t0);return}
  t.textContent=clock(l);t.classList.toggle('warn',l<300000);if(l<=0){A.toast('Time’s up!',3000);submit(true)}}
const IC={down:'<path d="m6 9 6 6 6-6"/>',undo:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',note:'<path d="M4 6h16M4 12h10M4 18h7"/><path d="m14 19 6-6 1.5 1.5-6 6H14z"/>',more:'<circle cx="12" cy="5" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="19" r="1.6" fill="currentColor"/>',bk:'<path d="M21 5H9l-6 7 6 7h12z"/><path d="m16 9-5 6m0-6 5 6"/>'};
const svg=p=>`<svg viewBox="0 0 24 24" class="ico">${p}</svg>`;
const K1=[['U','D','L','R','F','B'],["U'","D'","L'","R'","F'","B'"],['U2','D2','L2','R2','F2','B2']];
const K2=[['x',"x'",'x2','y',"y'",'y2'],['z',"z'",'z2',"'",'2','w']];
function draw(){if(!run)return;const e=el(),tot=count(run.steps),ok=solved(run.scr,run.steps);let acc=0;
  const rows=run.steps.map((s,i)=>{acc+=stepCount(s);const cur=i==run.cur;let inv=false,h='';
    s.m.forEach((t,j)=>{if(cur&&j==run.pos)h+='<i class="car"></i>';if(t.i&&!inv){h+='<em>(</em>';inv=true}if(!t.i&&inv){h+='<em>)</em>';inv=false}h+=`<span data-j="${j}">${esc(t.v)}</span>`});
    if(inv)h+='<em>)</em>';if(cur&&run.pos>=s.m.length)h+='<i class="car"></i>';
    return `<div class="fmL ${cur?'on':''}" data-i="${i}"><div class="mv">${h}</div><button class="cm" data-c="${i}">// ${s.c?esc(s.c)+' ':''}<b>${stepCount(s)}/${acc}</b></button></div>`}).join('');
  const keys=(page?K2:K1).map(r=>r.map(k=>`<button data-k="${esc(k)}" class="${page&&["'",'2','w'].includes(k)?'mod':''}">${esc(k)}</button>`).join('')).join('');
  const inv=curInv();
  e.innerHTML=`<div class="fmH"><button id="fmX" class="ibtn" aria-label="Close">${svg(IC.down)}</button><b id="fmT">0:00</b><span class="sp"></span>
      <button id="fmU" class="ibtn" aria-label="Undo" ${undo.length?'':'disabled'}>${svg(IC.undo)}</button><button id="fmN" class="ibtn" aria-label="Note">${svg(IC.note)}</button><button id="fmM" class="ibtn" aria-label="More">${svg(IC.more)}</button></div>
    <div class="fmScr"><div class="tx">${esc(run.scr)}</div><button id="fmP" class="pv" aria-label="Show the cube">${netSVG(3,run.scr+' '+split(run.steps).n.join(' '))}</button></div>
    <div class="fmLs" id="fmLs">${rows}</div>
    <div class="fmF"><span class="${ok?'ok':''}">${ok?'Solved!':'Not solved yet'}</span><b>${tot} move${tot==1?'':'s'}</b><button id="fmSub" class="btn ${ok?'pri':''}">Submit</button></div>
    <div class="fmK ${page?'p2':''}">${keys}${page?`<button data-k="<" class="w3">‹</button><button data-k=">" class="w3">›</button>`:''}
      <button data-k="..." class="${page?'on':''}">•••</button><button data-k="(" class="${inv?'on':''}">(</button><button data-k="@">@</button><button data-k="del" aria-label="Delete">${svg(IC.bk)}</button><button data-k="new" class="w2">New step</button></div>`;
  tick();
  const $=s=>e.querySelector(s);
  $('#fmX').onclick=()=>{close()};
  $('#fmU').onclick=()=>{const u=undo.pop();if(!u)return;Object.assign(run,JSON.parse(u));save();draw()};
  $('#fmN').onclick=note;$('#fmM').onclick=menu;$('#fmSub').onclick=()=>submit(false);
  $('#fmP').onclick=()=>A.openSheet('Cube',`<div class="mut" style="font-size:13px">Scramble</div><div style="max-width:280px;margin:6px auto 14px">${netSVG(3,run.scr)}</div><div class="mut" style="font-size:13px">After your moves so far (brackets not included)</div><div style="max-width:280px;margin:6px auto 0">${netSVG(3,run.scr+' '+split(run.steps).n.join(' '))}</div>`);
  e.querySelectorAll('.fmL').forEach(r=>r.onclick=ev=>{if(ev.target.closest('.cm'))return;const i=+r.dataset.i,sp=ev.target.closest('[data-j]');run.cur=i;run.pos=sp?+sp.dataset.j+1:run.steps[i].m.length;save();draw()});
  e.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>comment(+b.dataset.c));
  e.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{key(b.dataset.k);if(navigator.vibrate)try{navigator.vibrate(8)}catch(_){}});
  const L=$('#fmLs'),c=L.querySelector('.car');if(c)c.scrollIntoView({block:'nearest'});
}
function curInv(){const s=run.steps[run.cur];if(run.invMode!=null)return run.invMode;const t=s.m[run.pos-1]||s.m[run.pos];return !!(t&&t.i)}
function snap(){undo.push(JSON.stringify({steps:run.steps,cur:run.cur,pos:run.pos}));if(undo.length>200)undo.shift()}
function key(k){const s=run.steps[run.cur];
  if(k=='...'){page=1-page;draw();return}
  if(k=='<'){if(run.pos>0)run.pos--;else if(run.cur>0){run.cur--;run.pos=run.steps[run.cur].m.length}run.invMode=null;save();draw();return}
  if(k=='>'){if(run.pos<s.m.length)run.pos++;else if(run.cur<run.steps.length-1){run.cur++;run.pos=0}run.invMode=null;save();draw();return}
  if(k=='('){run.invMode=!curInv();save();draw();return}
  snap();
  if(k=='del'){if(run.pos>0){s.m.splice(run.pos-1,1);run.pos--}else if(run.cur>0&&!s.m.length&&!s.c){run.steps.splice(run.cur,1);run.cur--;run.pos=run.steps[run.cur].m.length}else undo.pop()}
  else if(k=='new'){run.steps.splice(run.cur+1,0,{m:[],c:''});run.cur++;run.pos=0;run.invMode=null}
  else if(k=="'"||k=='2'||k=='w'){const t=s.m[run.pos-1];if(!t||t.v=='@'){undo.pop();return}let v=t.v,b=v.replace(/(2'?|')$/,''),suf=v.slice(b.length);
    if(k=="'")suf=suf=="'"?'':suf=='2'?"2'":suf=="2'"?'2':"'";
    else if(k=='2')suf=suf=='2'||suf=="2'"?'':'2';
    else{if(/^[xyzMES]/.test(b)){undo.pop();return}b=/w$/.test(b)?b.slice(0,-1):b.length==1&&/[URFDLB]/.test(b)?b+'w':b}
    t.v=b+suf}
  else{s.m.splice(run.pos,0,{v:k,i:curInv()});run.pos++}
  save();draw()}
function comment(i){const s=run.steps[i];A.openSheet('Step comment',`<input id="fmCm" value="${esc(s.c)}" placeholder="eo, 2x2x2, F2L-1, skeleton…" autocomplete="off"><button id="fmCmOk" class="btn pri" style="width:100%;margin-top:10px">Save</button>`,sh=>{
  const inp=sh.querySelector('#fmCm');setTimeout(()=>inp.focus(),300);const ok=()=>{snap();s.c=inp.value.trim();save();A.closeSheet();draw()};sh.querySelector('#fmCmOk').onclick=ok;inp.onkeydown=e=>{if(e.key=='Enter')ok()}})}
function note(){A.openSheet('Note',`<textarea id="fmNt" placeholder="Your idea, other starts you tried…" style="height:180px">${esc(run.note||'')}</textarea><button id="fmNtOk" class="btn pri" style="width:100%;margin-top:10px">Save</button>`,sh=>{
  const t=sh.querySelector('#fmNt');t.oninput=()=>{run.note=t.value;save()};sh.querySelector('#fmNtOk').onclick=()=>{run.note=t.value;save();A.closeSheet()}})}
function menu(){A.openSheet('FMC attempt',`<div class="grp"><button class="it" id="fmTy">Type the solution</button><button class="it" id="fmCp">Copy the solution</button><button class="it" id="fmDnf">Give up (DNF)</button><button class="it" id="fmDis" style="color:var(--red)">Discard this attempt</button></div>
  <p class="mut" style="font-size:13px">Moves are counted like the WCA does: outer and wide turns 1, slice moves (M, E, S) 2, rotations 0. Moves in brackets are done on the inverse scramble (NISS) and are added, inverted and reversed, at the end of the solution. @ marks a place for an insertion and counts nothing.</p>`,sh=>{
  sh.querySelector('#fmTy').onclick=typeAll;
  sh.querySelector('#fmCp').onclick=()=>{A.copy(finalSol(run.steps).join(' '))};
  sh.querySelector('#fmDnf').onclick=async()=>{A.closeSheet();if(await A.ask('Save this attempt as DNF?','DNF'))finish(true)};
  sh.querySelector('#fmDis').onclick=async()=>{A.closeSheet();if(await A.ask('Discard this attempt? Nothing is saved.','Discard')){run=null;save();close()}}})}
function typeAll(){const txt=run.steps.map(s=>stepText(s)+(s.c?' // '+s.c:'')).join('\n');
  A.openSheet('Type the solution',`<p class="mut" style="margin-top:0;font-size:13px">One step per line. Brackets for NISS, // for a comment.</p><textarea id="fmTA" spellcheck="false" autocomplete="off" style="height:34vh;font-family:var(--mono)">${esc(txt)}</textarea><button id="fmTAok" class="btn pri" style="width:100%;margin-top:10px">Done</button>`,sh=>{
    sh.querySelector('#fmTAok').onclick=()=>{try{const L=sh.querySelector('#fmTA').value.split('\n').filter(l=>l.trim()),st=L.map(parseLine);snap();run.steps=st.length?st:[{m:[],c:''}];run.cur=run.steps.length-1;run.pos=run.steps[run.cur].m.length;run.invMode=null;save();A.closeSheet();draw()}catch(err){A.toast('Not a move: '+err.message)}}})}
async function submit(timeUp){if(!run)return;const ok=solved(run.scr,run.steps);
  if(!ok&&!timeUp){if(!await A.ask('The cube isn’t solved by this. Submit as DNF?','DNF'))return}
  finish(!ok)}
function finish(dnf){const steps=run.steps,n=count(steps),sol=finalSol(steps).join(' '),lines=steps.filter(s=>s.m.length||s.c).map(s=>stepText(s)+(s.c?' // '+s.c:'')).join('\n');
  A.addFm({t:dnf?0:n*1000,p:dnf?2:0,fm:dnf?null:n,s:run.scr,sol,steps:lines,c:run.note||'',dur:Date.now()-run.t0,sid:run.sid,own:run.own});
  A.toast(dnf?'DNF saved':`Saved: ${n} moves`,2500);run=null;save();close()}

window.FMC={box,bindBox,resume:()=>{if(run&&!document.body.classList.contains('fmon'))open()},
  init(api){A=api;run=ls.get(KEY,null);if(run&&!run.steps)run=null},
  active:()=>!!run&&document.body.classList.contains('fmon'),
  back(){if(!document.body.classList.contains('fmon'))return false;close();return true},
  _t:{parseLine,finalSol,count,solved,stepText}};
})();
