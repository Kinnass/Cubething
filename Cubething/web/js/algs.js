/* CubeTime — algorithm library: learn, track and drill algs for every WCA event */
{
const {$,$$,esc,I,IC,LS,toast,go,openSheet,closeSheet,copy,buzz,fmt,ui,saveUI}=window.CL;
const EVENTS=[['333','3x3'],['222','2x2'],['444','4x4'],['555','5x5'],['666','6x6'],['777','7x7'],['333bf','3BLD'],['333fm','FMC'],['333oh','OH'],
  ['clock','Clock'],['minx','Megaminx'],['pyram','Pyraminx'],['skewb','Skewb'],['sq1','Square-1'],['fto','FTO'],['444bf','4BLD'],['555bf','5BLD']];
const EXTRA=[
  {ev:'sq1',id:'sq1-basics',name:'Notation & method',kind:'text',desc:'How Square-1 scrambles and algorithms are written.',cases:[
    ['(x,y)','Turn the top layer x and the bottom layer y twelfths of a turn (30° each). Positive is clockwise looking at that layer.'],
    ['/','Turn the right half of the puzzle 180°.'],['Cube shape','Step 1: get both layers back to a cube shape.'],
    ['Orientation','Step 2: put all top-colour pieces on top: corners first, then edges.'],['Permutation','Step 3: permute corners, then edges. Fix parity if two pieces stay swapped.']]},
  {ev:'clock',id:'clock-basics',name:'Notation',kind:'text',desc:'How clock scrambles are written (WCA).',cases:[
    ['UR3+','With the UR pin up, turn the UR dial 3 hours clockwise.'],['ALL2-','All pins up, turn a dial 2 hours counter-clockwise: every front clock moves.'],
    ['y2','Turn the clock over, left to right, and keep going on the back.'],['Pins at the end','UR DL… after the last move: those pins are left up.']]}
];
/* ---------- build the library ---------- */
const SETS=[];{
  const g3=[...(typeof ALG_GEN3!='undefined'?ALG_GEN3:[]),...(typeof ALG_GEN4!='undefined'?ALG_GEN4:[]),...(typeof ALG_GEN5!='undefined'?ALG_GEN5:[]),...(typeof ALG_GEN6!='undefined'?ALG_GEN6:[]),...(typeof ALG_GEN7!='undefined'?ALG_GEN7:[]),...(typeof ALG_GEN8!='undefined'?ALG_GEN8:[]),...(typeof ALG_GEN9!='undefined'?ALG_GEN9:[])],ids3=new Set(g3.flatMap(s=>[s.id,...(s.replaces||[])]));
  const all=[...ALG_SRC.filter(s=>!ids3.has(s.id)),...g3,...ALG_GEN.filter(s=>!ids3.has(s.id)&&!(typeof ALG_GEN6!='undefined'&&/^[45]bf$|^555bf$|^444bf$/.test(s.ev))),...(typeof ALG_GEN2!='undefined'?ALG_GEN2:[]).filter(s=>!ids3.has(s.id))],byId={};all.forEach(s=>byId[s.id]=s);
  for(const s of all.concat(EXTRA,typeof ALG_FMC!='undefined'?ALG_FMC:[],typeof ALG_M2!='undefined'?ALG_M2.sets:[])){let set=s;
    if(s.from&&byId[s.from]&&!s.cases)set={...byId[s.from],...s,id:s.id||s.ev+'-'+s.from,cases:byId[s.from].cases};
    else if(s.from=='OLL')set={...s,cases:Object.entries(OLL).map(([k,a])=>['OLL '+k,a])};
    else if(s.from=='PLL')set={...s,cases:Object.entries(PLL).map(([k,a])=>[k+' perm',a])};
    if(set.cases&&set.cases.length)SETS.push(set)}
}
/* explicit diagram setups (3rd field), e.g. L2E: a clean case instead of the plain inverse */
const SU={};for(const s of SETS)if(s.n)for(const c of s.cases)if(c[2])SU[s.n+'|'+c[1]]=c[2];
/* big families are shown as one group, and you pick a part (or drill them all) from there */
const GROUPS=[[/^zbll-/,'ZBLL','The whole last layer in one alg when the edges are oriented, by corner case.'],[/^ollcp-/,'OLLCP','OLL with corner permutation, by edge shape.'],
  [/^3sc-/,'3-style corners','Every corner letter pair, buffer UFR.'],[/^3se-/,'3-style edges','Every edge letter pair, buffer UF.'],[/^oz[ce]$/,'Orozco','One commutator per target, corners and edges.'],
  [/^op(-[ec]|swap)$/,'Old Pochmann','Setups and swaps for the Old Pochmann method.'],[/^eg[12]$/,'EG','EG-1 and EG-2: bottom layer swapped.'],[/^tcll[pm]$/,'TCLL','One bottom corner twisted: TCLL+ and TCLL−.']];
for(const s of SETS){if(s.group)continue;const g=GROUPS.find(([re])=>re.test(s.id));if(g){s.group=g[1];s.gdesc=g[2]}}
const setsOf=ev=>SETS.filter(s=>s.ev==ev);
const groupSet=(ev,g)=>{const L=setsOf(ev).filter(s=>s.group==g);if(!L.length)return null;
  return {...L[0],id:'grp:'+g,name:g,desc:L[0].gdesc||'',cases:L.flatMap(s=>s.cases.map(c=>{const x=[...c];x.sid=s.id;return x}))}};
const pzOf=s=>({ll:3,pll:3,f2l:3,ll2:2,pbl2:2,eg:2,swap:3,cyc:3}[s.kind])||s.n||(s.ev=='333fm'||s.ev=='333oh'||s.ev=='333'?3:0);
let prog=LS.get('cl.alg',{});const key=(s,c)=>(c.sid||s.id)+'|'+c[0];
const P=(s,c)=>prog[key(s,c)]||{s:0};
function setP(s,c,v){prog[key(s,c)]=Object.assign(P(s,c),v);LS.set('cl.alg',prog)}

/* ---------- moves ---------- */
const invMinx=a=>a.trim().split(/\s+/).reverse().map(m=>m.endsWith("2'")?m.slice(0,-1):m.endsWith('2')?m+"'":m.endsWith("'")?m.slice(0,-1):m+"'").join(' ');
function setupOf(s,alg){
  if(s.kind=='minx')return invMinx(alg);
  if(s.kind=='sq1')return SQ1.invert(alg);
  if(s.kind=='clock')return CLOCK.invert(alg);
  if(s.n&&SU[s.n+'|'+alg])return SU[s.n+'|'+alg];
  const n=pzOf(s),inv=invert(alg);
  if(n==3&&/[MESxyzrludfb]/.test(inv)){return cleanMoves(toFaceMoves(inv).moves)}
  return inv;
}
/* colours, as if holding white on the bottom (yellow on top) */
const Z2={U:'D',D:'U',F:'F',B:'B',R:'L',L:'R'};
function grid(n,setup){const g=netGrid(n,setup);if(n%2){const m={};for(const f in g){const c=g[f][(n-1)/2][(n-1)/2];m[c]=f}for(const f in g)g[f]=g[f].map(r=>r.map(c=>m[c]))}return g}
const col=(c,gray)=>gray&&c!='U'?'#8e9099':COL[Z2[c]];
function topSVG(n,setup,oll){
  const g=grid(n,setup),S=100/(n+1.4),o=S*.7,sw=S*.6;let r='';
  const sq=(x,y,w,h,c)=>r+=`<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" rx="${(Math.min(w,h)*.18).toFixed(2)}" fill="${c}" stroke="#0007" stroke-width=".6"/>`;
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)sq(o+j*S,o+i*S,S-1,S-1,col(g.U[i][j],oll));
  for(let i=0;i<n;i++){sq(o+i*S,o-sw-1,S-1,sw,col(g.B[0][n-1-i],oll));sq(o+i*S,o+n*S,S-1,sw,col(g.F[0][i],oll));
    sq(o-sw-1,o+i*S,sw,S-1,col(g.L[0][i],oll));sq(o+n*S,o+i*S,sw,S-1,col(g.R[0][n-1-i],oll))}
  return `<svg viewBox="-2 -2 104 104" role="img" aria-label="Case diagram">${r}</svg>`;
}
function f2lSVG(setup){// U face on top, F and R faces below it
  const g=grid(3,setup),S=10;let r='';const face=(f,X,Y)=>{for(let i=0;i<3;i++)for(let j=0;j<3;j++)r+=`<rect x="${X+j*S}" y="${Y+i*S}" width="${S-.8}" height="${S-.8}" rx="1.6" fill="${COL[Z2[g[f][i][j]]]}" stroke="#0007" stroke-width=".5"/>`};
  face('U',0,0);face('F',0,32);face('R',32,32);
  return `<svg viewBox="-1 -1 64 64" role="img" aria-label="F2L case">${r}</svg>`;
}
function diagram(s,alg){
  try{if(pk(s)&&window.pzPreview)return pzPreview(pk(s),setupOf(s,alg),{top:pk(s)=='minx'});/* non-cube puzzles: the flat preview of preview.js */
    const n=pzOf(s);if(!n||s.kind=='text'||s.kind=='tut')return '';const su=setupOf(s,alg);
    if(s.kind=='f2l')return f2lSVG(su);
    if(n<=3&&['ll','pll','ll2','pbl2'].includes(s.kind))return topSVG(n,su,s.kind=='ll'&&n==3&&!s.color&&s.id!='coll');
    if(n>=4||s.kind=='swap'||s.kind=='cyc'||s.kind=='eg')return netSVG(n,su);
  }catch(e){}return ''}

/* ---------- views ---------- */
let A=Object.assign({ev:'333',set:null,filt:'all'},LS.get('cl.algui',{}));
const saveA=()=>LS.set('cl.algui',A);
const stats=s=>{let l=0,g=0;for(const c of s.cases){const p=P(s,c).s;if(p==2)l++;else if(p==1)g++}return{l,g,n:s.cases.length}};
window.renderAlgs=function(){
  const el=$('#v-algs');const set=A.set&&SETS.find(s=>s.id==A.set&&s.ev==A.ev);
  const card=(s,attr,sub)=>{const t=stats(s);return `<button class="alc" ${attr}><div style="flex:1"><b>${esc(s.name)}</b><small>${sub?sub+' · ':''}${t.n} ${s.kind=='text'?'notes':s.kind=='tut'?'lessons':'algs'} · ${esc(s.desc||'')}</small>${s.kind=='text'||s.kind=='tut'?'':`<div class="prog" aria-label="${t.l} of ${t.n} learned"><i style="width:${(t.l/t.n*100).toFixed(1)}%"></i></div><small style="margin-top:4px">${t.l} learned · ${t.g} learning</small>`}</div><svg viewBox="0 0 24 24" class="ico chev">${IC.chev}</svg></button>`};
  const listCards=(ev,g)=>{const seen=new Set();return setsOf(ev).filter(s=>g?s.group==g:true).map(s=>{
    if(!g&&s.group){if(seen.has(s.group))return '';seen.add(s.group);const G=groupSet(ev,s.group);return card(G,`data-grp="${esc(s.group)}"`,setsOf(ev).filter(x=>x.group==s.group).length+' parts')}
    return card(s,`data-set="${esc(s.id)}"`)}).join('')};
  const grp=!set&&A.grp?groupSet(A.ev,A.grp):null;
  if(!set&&grp){
    el.innerHTML=`<div class="hdr"><button class="btn sm tint" id="aBack">${I(IC.back)}${esc(EVENTS.find(e=>e[0]==A.ev)[1])}</button><span class="sp"></span><button class="btn sm tint" id="aDrill">${I(IC.timer)}Drill all</button></div>
      <h1>${esc(grp.name)}</h1><p class="mut" style="margin:-4px 0 10px">${esc(grp.desc)} Pick a part to learn, or drill all ${grp.cases.length} cases.</p>${listCards(A.ev,A.grp)}`;
    $('#aBack',el).onclick=()=>{A.grp=null;saveA();renderAlgs();el.scrollTop=0};
    $('#aDrill',el).onclick=()=>drill(grp);
    $$('[data-set]',el).forEach(b=>b.onclick=()=>{A.set=b.dataset.set;saveA();renderAlgs();el.scrollTop=0});
    return}
  if(!set){A.set=null;A.grp=null;
    el.innerHTML=`<div class="hdr"><button class="btn sm tint" id="aBack">${I(IC.back)}Timer</button></div><h1>Algorithms</h1>
      <div class="evs" role="tablist">${EVENTS.map(([k,t])=>`<button data-ev="${k}" class="${k==A.ev?'on':''}" role="tab" aria-selected="${k==A.ev}">${t}</button>`).join('')}</div>
      ${listCards(A.ev,null)}`;
    $('#aBack',el).onclick=()=>go('timer');
    $$('[data-ev]',el).forEach(b=>b.onclick=()=>{A.ev=b.dataset.ev;saveA();renderAlgs();el.scrollTop=0});
    $$('[data-set]',el).forEach(b=>b.onclick=()=>{A.set=b.dataset.set;saveA();renderAlgs();el.scrollTop=0});
    $$('[data-grp]',el).forEach(b=>b.onclick=()=>{A.grp=b.dataset.grp;saveA();renderAlgs();el.scrollTop=0});
    const on=$('.evs .on',el);if(on)on.scrollIntoView({inline:'center',block:'nearest'});
    return}
  const t=stats(set),tut=set.kind=='tut',txt=set.kind=='text'||tut;
  const shown=set.cases.filter(c=>A.filt=='all'||(A.filt=='learn'?P(set,c).s<2:P(set,c).s==2));
  el.innerHTML=`<div class="hdr"><button class="btn sm tint" id="aBack">${I(IC.back)}${esc(set.group&&A.grp==set.group?set.group:EVENTS.find(e=>e[0]==A.ev)[1])}</button><span class="sp"></span>${txt?'':`<button class="btn sm tint" id="aDrill">${I(IC.timer)}Drill</button>`}</div>
    <h1>${esc(set.name)}</h1><p class="mut" style="margin:-4px 0 10px">${esc(set.desc||'')}</p>
    ${txt?'':`<div class="row" style="justify-content:space-between"><div class="seg filt">${[['all','All'],['learn','To learn'],['done','Learned']].map(([k,l])=>`<button data-f="${k}" class="${A.filt==k?'on':''}">${l}</button>`).join('')}</div>
    <div class="lgd"><span><i class="st0"></i>New</span><span><i class="st1"></i>Learning</span><span><i class="st2"></i>Learned</span></div></div>
    <div class="prog"><i style="width:${(t.l/t.n*100).toFixed(1)}%"></i></div>`}
    <div class="cases">${shown.map(c=>{const p=P(set,c),i=set.cases.indexOf(c);return `<button class="case" data-c="${i}">${txt?'':`<i class="st${p.s||0}"></i>`}${txt?'':`<div class="dg">${diagram(set,c[1])}</div>`}<span class="nm">${tut?`${i+1}. `:''}${esc(c[0])}</span><span class="${txt?'':'al'}">${esc(c[1])}</span>${tut?`<small class="tint-t">Read${c[3]?' · example':''} ›</small>`:''}${p.b?`<small class="mut">Best ${fmt(p.b)}</small>`:''}</button>`}).join('')||'<p class="mut">Nothing here yet.</p>'}</div>`;
  $('#aBack',el).onclick=()=>{A.set=null;if(A.grp!=set.group)A.grp=null;saveA();renderAlgs();el.scrollTop=0};
  $$('[data-f]',el).forEach(b=>b.onclick=()=>{A.filt=b.dataset.f;saveA();renderAlgs()});
  const d=$('#aDrill',el);if(d)d.onclick=()=>drill(set);
  if(!txt)$$('[data-c]',el).forEach(b=>b.onclick=()=>caseSheet(set,set.cases[+b.dataset.c]));
  if(tut)$$('[data-c]',el).forEach(b=>b.onclick=()=>lessonSheet(set,+b.dataset.c));
};
/* ---------- 3D cube: shared by the case sheet and the drill ---------- */
/* the non-cube puzzles with a 3D model: their kind of set -> the model */
const PK={pyr:'pyram',sk:'skewb',minx:'minx',fto:'fto',sq1:'sq1',clock:'clock'};
const pk=s=>PK[s.kind]||null;
const is3dSet=s=>pk(s)?!!(pk(s)=='sq1'?window.Sq13D:pk(s)=='clock'?window.Clock3D:window.Puzzle3D):!!window.Cube3D&&pzOf(s)>=2&&pzOf(s)<=7&&/^(222|333|444|555|666|777)/.test(s.ev)&&!['minx','text','tut'].includes(s.kind);
/* the start position: cubes take the plain inverse (so algs with rotations still end solved), the others their own setup */
const make3d=(host,set,setup,alg)=>{const k=pk(set);if(k=='sq1')return Sq13D(host,{setup,alg});if(k=='clock')return Clock3D(host,{setup,alg});
  return k?Puzzle3D(host,{kind:k,setup,alg}):Cube3D(host,{n:pzOf(set),setup,alg,colors:c=>COL[Z2[c]]})};
const C3CTRL=`<div id="c3C" class="c3c"><button class="btn sm tint" id="c3R" aria-label="Back to the start">⟲</button><button class="btn sm tint" id="c3B" aria-label="Step back">◀</button><button class="btn sm pri" id="c3P" aria-label="Play the alg">▶</button><button class="btn sm tint" id="c3F" aria-label="Step forward">▶|</button><span class="mut" id="c3S"></span></div>`;
const chipsOf=c3=>c3.moves.map(m=>`<span>${esc(m)}</span>`).join(' ');
/* highlight the next move in the alg chips and update the play button and counter */
function c3Mark(sh,c3,chips){if(!c3)return;const i=c3.index;if(chips)chips.querySelectorAll('span').forEach((e,j)=>{e.className=j<i?'dn':j==i?'on':''});
  const p=$('#c3P',sh);if(p)p.textContent=c3.playing?'❚❚':'▶';const d=$('#c3S',sh);if(d)d.textContent=i>=c3.moves.length?(c3.solved()?'Solved!':''):(i+' / '+c3.moves.length)}
function c3Wire(sh,get,mark){
  $('#c3R',sh).onclick=()=>{const c=get();if(c){c.reset();mark()}};$('#c3B',sh).onclick=()=>{const c=get();if(c)c.step(-1)};$('#c3F',sh).onclick=()=>{const c=get();if(c)c.step(1)};
  $('#c3P',sh).onclick=()=>{const c=get();if(c){c.toggle();mark()}}}
/* ---------- FMC lessons: text, then an example solve with the cube after every step ---------- */
function fmtLesson(t){return t.split(/\n\s*\n/).map(par=>{const L=par.split('\n');const li=L.every(x=>x.startsWith('• '));
  const f=x=>esc(x).replace(/`([^`]+)`/g,'<code class="mv">$1</code>');
  return li?`<ul class="ls">${L.map(x=>`<li>${f(x.slice(2))}</li>`).join('')}</ul>`:`<p>${L.map(f).join('<br>')}</p>`}).join('')}
function lessonSheet(set,i){
  const c=set.cases[i],ex=c[3],net=a=>`<div class="lnet">${netSVG(3,a)}</div>`;let exh='';
  if(ex){const N=[],Iv=[];let h=`<div class="sh-s">EXAMPLE</div><div class="lstep"><b>Scramble</b><code class="mv">${esc(ex.scr)}</code>${net(ex.scr)}</div>`;
    for(const st of ex.steps){(st.side=='i'?Iv:N).push(st.m);
      const state=st.side=='i'?(invert(ex.scr+' '+N.join(' '))+' '+Iv.join(' ')):(ex.scr+' '+N.join(' '));
      h+=`<div class="lstep ${st.side=='i'?'inv':''}"><b>${esc(st.l)}</b>${st.side=='i'?'<span class="chip">inverse</span>':''}<code class="mv">${st.side=='i'?'('+esc(st.m)+')':esc(st.m)}</code><p>${fmtLesson(st.note).replace(/^<p>|<\/p>$/g,'')}</p>${net(state)}</div>`}
    const n=ex.sol.split(' ').length;
    h+=`<div class="lstep"><b>Solution: ${n} moves</b><code class="mv">${esc(ex.sol)}</code>${net(ex.scr+' '+ex.sol)}<div class="row" style="margin-top:8px"><button class="btn sm tint" id="lCp">${I(IC.copy)}Copy scramble</button></div></div>`;exh=h}
  openSheet(c[0],`<div class="lesson">${fmtLesson(c[2])}${exh}</div>
    <div class="row" style="margin-top:14px">${i>0?`<button class="btn tint" id="lPv">${I(IC.back)}${esc(set.cases[i-1][0])}</button>`:''}<span class="sp"></span>${i<set.cases.length-1?`<button class="btn pri" id="lNx">${esc(set.cases[i+1][0])} ›</button>`:''}</div>`,sh=>{
    const pv=$('#lPv',sh),nx=$('#lNx',sh),cp=$('#lCp',sh);if(pv)pv.onclick=()=>lessonSheet(set,i-1);if(nx)nx.onclick=()=>lessonSheet(set,i+1);if(cp)cp.onclick=()=>copy(ex.scr)})}
function caseSheet(set,c){
  const p=P(set,c),su=setupOf(set,c[1]),d3=is3dSet(set),has2=!!diagram(set,c[1]);let c3=null,v3=d3&&(!has2||LS.get('cl.c3v','3d')=='3d');
  openSheet(c[0],`${d3&&has2?`<div class="seg" id="cV" style="width:fit-content;margin:0 auto 6px"><button data-v="3d">3D</button><button data-v="2d">Diagram</button></div>`:''}
    <div class="drill" id="cBox" style="margin:4px 0 10px"></div>
    <div class="sh-s">ALGORITHM</div><div class="scrl" id="cA" style="font-size:17px">${esc(c[1])}</div>
    <div class="sh-s">SET UP THE CASE (FROM SOLVED)</div><div class="scrl">${esc(su)}</div>
    <div class="sh-s">STATUS</div><div class="seg" id="cS">${['New','Learning','Learned'].map((l,i)=>`<button data-s="${i}" class="${(p.s||0)==i?'on':''}">${l}</button>`).join('')}</div>
    ${p.n?`<p class="mut" style="font-size:14px">Drilled ${p.n} time${p.n==1?'':'s'} · best ${fmt(p.b)}${p.t&&p.t.length?' · last '+p.t.map(x=>fmt(x)).join(', '):''}</p>`:''}
    <div class="row" style="margin-top:14px"><button class="btn tint" id="cC">${I(IC.copy)}Copy alg</button></div>`,sh=>{
    const box=$('#cBox',sh),A3=$('#cA',sh),mark=()=>c3Mark(sh,c3,A3);
    function view(){if(c3){c3.destroy();c3=null}
      $$('#cV button',sh).forEach(b=>b.classList.toggle('on',(b.dataset.v=='3d')==v3));
      if(v3){box.innerHTML=`<div class="c3w"></div><div class="mut" style="font-size:12px">Drag to look around · play to watch the alg solve it</div>${C3CTRL}`;
        try{c3=make3d($('.c3w',box),set,pk(set)?su:invert(c[1]),c[1]);c3.onStep(mark);A3.innerHTML=chipsOf(c3);A3.classList.add('mv');c3Wire(sh,()=>c3,mark);mark();return}catch(e){c3=null;v3=false}}
      box.innerHTML=`<div style="width:min(70vw,230px)">${diagram(set,c[1])}</div>`;A3.classList.remove('mv');A3.textContent=c[1]}
    $$('#cV button',sh).forEach(b=>b.onclick=()=>{v3=b.dataset.v=='3d';LS.set('cl.c3v',b.dataset.v);view()});
    view();
    $$('#cS [data-s]',sh).forEach(b=>b.onclick=()=>{setP(set,c,{s:+b.dataset.s});$$('#cS button',sh).forEach(x=>x.classList.toggle('on',x==b));renderAlgs()});
    $('#cC',sh).onclick=()=>copy(c[1])});
}
/* ---------- drill ---------- */
function drill(set){
  let pool=set.cases.filter(c=>A.filt=='all'||(A.filt=='learn'?P(set,c).s<2:P(set,c).s==2));if(!pool.length)pool=set.cases;
  let cur=null,st='idle',t0=0,raf=0,last=null;
  const pick=()=>{const w=pool.map(c=>{const s=P(set,c).s||0;return s==1?3:s==0?2:1});let r=Math.random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<pool.length;i++){r-=w[i];if(r<=0)return pool[i]}return pool[0]};
  const auf=()=>['',"U ","U' ","U2 "][Math.floor(Math.random()*4)];
  const isLL=['ll','pll','ll2'].includes(set.kind);
  const is3d=is3dSet(set);
  let c3=null;
  function show(sh){cur=pick();if(cur==last&&pool.length>1)cur=pick();last=cur;st='idle';
    const au=isLL?auf():'',su=au+setupOf(set,cur[1]);
    if(c3){c3.destroy();c3=null}
    if(is3d){$('#dCase',sh).innerHTML=`<div class="c3w"></div><div class="mut" style="font-size:12px">Drag to look around</div><div class="scrl" style="width:100%;text-align:center">${esc(su)}</div>`;
      try{c3=make3d($('.c3w',sh),set,pk(set)?su:au+invert(cur[1]),cur[1]);c3.onStep(()=>mark(sh))}catch(e){c3=null;$('#dCase',sh).innerHTML=`<div class="dg">${diagram(set,cur[1])}</div><div class="scrl" style="width:100%;text-align:center">${esc(su)}</div>`}}
    else $('#dCase',sh).innerHTML=`<div class="dg" style="width:min(62vw,220px)">${diagram(set,cur[1])}</div><div class="scrl" style="width:100%;text-align:center">${esc(su)}</div>`;
    $('#dT',sh).textContent='0.00';$('#dR',sh).hidden=true;$('#dHint',sh).textContent='Tap the time to start, tap again to stop';}
  const mark=sh=>c3Mark(sh,c3,$('#dRA',sh));
  const tick=sh=>{if(st!='run')return;$('#dT',sh).textContent=fmt(performance.now()-t0,2);raf=requestAnimationFrame(()=>tick(sh))};
  function tap(sh){
    if(st=='idle'){st='run';t0=performance.now();buzz(8);$('#dHint',sh).textContent='Solving…';tick(sh);return}
    if(st=='run'){st='done';cancelAnimationFrame(raf);const t=performance.now()-t0;$('#dT',sh).textContent=fmt(t,2);buzz(15);
      const p=P(set,cur);setP(set,cur,{n:(p.n||0)+1,b:p.b?Math.min(p.b,t):t,t:[t].concat(p.t||[]).slice(0,5),s:p.s||1});
      $('#dR',sh).hidden=false;if(c3){$('#dRA',sh).innerHTML=chipsOf(c3);$('#c3C',sh).hidden=false;mark(sh)}else{$('#dRA',sh).textContent=cur[1];$('#c3C',sh).hidden=true}$('#dRN',sh).textContent=cur[0];$('#dHint',sh).textContent='';return}
    if(st=='done')show(sh)}
  openSheet('Drill · '+set.name,`<div class="drill"><div id="dCase" class="drill"></div>
    <button id="dT" aria-label="Drill timer">0.00</button><div class="mut" id="dHint" style="font-size:13px"></div>
    <div id="dR" hidden style="width:100%"><div class="mut" style="font-size:13px" id="dRN"></div><div class="reveal" id="dRA"></div>
      ${C3CTRL.replace('class="c3c"','class="c3c" hidden')}
      <div class="row" style="justify-content:center;margin-top:10px"><button class="btn tint" id="dL1">Still learning</button><button class="btn tint" id="dL2">Learned</button><button class="btn pri" id="dN">Next</button></div></div>
    <p class="mut" style="font-size:12px">${pool.length} case${pool.length==1?'':'s'} in this drill · cases you are learning come up more often</p></div>`,sh=>{
    const T=$('#dT',sh);T.onclick=()=>tap(sh);
    $('#dN',sh).onclick=()=>show(sh);
    c3Wire(sh,()=>c3,()=>mark(sh));
    $('#dL1',sh).onclick=()=>{setP(set,cur,{s:1});toast('Marked as learning');show(sh)};
    $('#dL2',sh).onclick=()=>{setP(set,cur,{s:2});toast('Marked as learned');show(sh)};
    const key=e=>{if(!$('#sheet').classList.contains('on')||!document.body.contains(T)){removeEventListener('keydown',key);return}if(e.code=='Space'){e.preventDefault();tap(sh)}};
    addEventListener('keydown',key);
    $('[data-close]',sh).onclick=()=>{cancelAnimationFrame(raf);if(c3){c3.destroy();c3=null}closeSheet();renderAlgs()};
    show(sh)});
}
if(ui.tab=='algs')renderAlgs();
}
