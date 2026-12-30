/* A 3D Pyraminx, Skewb, Megaminx or FTO on a canvas: drag to turn it around, play an alg move by move.
   Pieces and moves come from the sticker simulators in puzzles.js (PUZ); this file adds the shapes. */
(function(){
'use strict';
const D2R=Math.PI/180;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const nrm=v=>mul(v,1/Math.hypot(v[0],v[1],v[2]));
function rot(v,k,t){const c=Math.cos(t),s=Math.sin(t),d=dot(k,v);
  return [v[0]*c+(k[1]*v[2]-k[2]*v[1])*s+k[0]*d*(1-c),v[1]*c+(k[2]*v[0]-k[0]*v[2])*s+k[1]*d*(1-c),v[2]*c+(k[0]*v[1]-k[1]*v[0])*s+k[2]*d*(1-c)]}
const close=(a,b)=>Math.abs(a[0]-b[0])<1e-6&&Math.abs(a[1]-b[1])<1e-6&&Math.abs(a[2]-b[2])<1e-6;
/* the point where three planes dot(x,n_i)=d_i meet */
function meet(n1,d1,n2,d2,n3,d3){const c23=cross(n2,n3),det=dot(n1,c23);
  return mul(add(add(mul(c23,d1),mul(cross(n3,n1),d2)),mul(cross(n1,n2),d3)),1/det)}
/* order a convex polygon's points around its centre */
function order(pts,n){const c=mul(pts.reduce(add,[0,0,0]),1/pts.length);const u=nrm(sub(pts[0],c)),w=cross(n,u);
  return pts.map(p=>{const d=sub(p,c);return [Math.atan2(dot(d,w),dot(d,u)),p]}).sort((a,b)=>a[0]-b[0]).map(a=>a[1])}

const COLS={
  pyram:{F:'#19b84a',L:'#e8352e',R:'#1f5fe0',D:'#ffd51f'},
  skewb:{U:'#ffffff',D:'#ffd51f',F:'#19b84a',B:'#1f5fe0',R:'#e8352e',L:'#ff8a1f'},
  fto:{U:'#ffffff',F:'#e8352e',R:'#1f5fe0',L:'#19b84a',B:'#ff8a1f',D:'#ffd51f',BL:'#8e9099',BR:'#8a3fd1'},
  minx:{U:'#ffffff',F:'#19b84a',R:'#e8352e',BR:'#1f5fe0',BL:'#ffd51f',L:'#8a3fd1',D:'#8e9099',DBL:'#9be36a',DBR:'#ff8a1f',DR:'#6cc8f5',DF:'#f4e3a6',DL:'#ff8cc6'}};

/* sticker shapes: for every sticker slot of PUZ.get(kind).st, a polygon on the outside of the puzzle.
   Also the outer faces (to cut sections while a layer turns) and the cut depth of every move. */
const MODELS={};
function model(kind){
  if(MODELS[kind])return MODELS[kind];
  const P=PUZ.get(kind),st=P.st,poly=new Array(st.length),faces=[];let axes={};
  const slot=(k,n)=>{for(let i=0;i<st.length;i++)if(st[i].k==k&&close(st[i].n,n))return i;throw new Error('no slot '+k)};
  if(kind=='pyram'){
    const s23=Math.sqrt(2/3),V={U:[0,1,0],L:[-s23,-1/3,Math.sqrt(2)/3],R:[s23,-1/3,Math.sqrt(2)/3],B:[0,-1/3,-2*Math.sqrt(2)/3]},vs=Object.keys(V);
    for(const w of vs){const n=mul(V[w],-1),cs=vs.filter(v=>v!=w),C=cs.map(v=>mul(V[v],3));faces.push({v:C,n});
      const pt=b=>add(add(mul(C[0],b[0]/3),mul(C[1],b[1]/3)),mul(C[2],b[2]/3));
      const B=(i,a,j,b)=>{const r=[0,0,0];r[i]+=a;r[j]+=b;return r};
      for(let i=0;i<3;i++){const j=(i+1)%3,k=(i+2)%3;
        poly[slot('tip'+cs[i],n)]=[B(i,3,j,0),B(i,2,j,1),B(i,2,k,1)].map(pt);
        poly[slot('ctr'+cs[i],n)]=[B(i,2,j,1),B(i,2,k,1),[1,1,1]].map(pt)}
      for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){const a=cs[i],c=cs[j],key='e'+(vs.indexOf(a)<vs.indexOf(c)?a+c:c+a);
        poly[slot(key,n)]=[B(i,2,j,1),B(i,1,j,2),[1,1,1]].map(pt)}}
    for(const v of vs){axes[v]={ax:V[v],cut:1/3};axes[v.toLowerCase()]={ax:V[v],cut:5/3}}
  }else if(kind=='fto'){
    for(let i=0;i<st.length;i++)poly[i]=st[i].poly;
    for(const f in P.N){const n=P.N[f];faces.push({v:order(P.VX.filter(v=>Math.abs(dot(v,n)-1/Math.sqrt(3))<1e-9),n),n});axes[f]={ax:n,cut:P.cut}}
  }else if(kind=='skewb'){
    const F={U:[0,1,0],D:[0,-1,0],R:[1,0,0],L:[-1,0,0],F:[0,0,1],B:[0,0,-1]};
    for(const f in F){const n=F[f],a=n.findIndex(x=>x!=0),u=[0,0,0],w=[0,0,0];u[(a+1)%3]=1;w[(a+2)%3]=1;
      faces.push({v:[[1,1],[1,-1],[-1,-1],[-1,1]].map(([x,y])=>add(n,add(mul(u,x),mul(w,y)))),n});
      poly[slot('c'+f,n)]=[u,w,mul(u,-1),mul(w,-1)].map(d=>add(n,d));
      for(const x of [-1,1])for(const y of [-1,1]){const c=add(n,add(mul(u,x),mul(w,y)));
        poly[slot('k'+c[0]+c[1]+c[2],n)]=[c,add(n,mul(u,x)),add(n,mul(w,y))]}}
    const AX={R:[1,-1,-1],U:[-1,1,-1],L:[-1,-1,1],B:[-1,-1,-1]};for(const k in AX)axes[k]={ax:nrm(AX[k]),cut:0};
  }else{
    const N=P.N,names=Object.keys(N),d=.74,adj=(a,b)=>Math.abs(dot(N[a],N[b])-1/Math.sqrt(5))<1e-6;
    const corners=[];for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)for(let k=j+1;k<12;k++){const a=names[i],b=names[j],c=names[k];if(adj(a,b)&&adj(a,c)&&adj(b,c))corners.push([a,b,c])}
    const K=fs=>fs.slice().sort().join('');
    for(const f of names){const n=N[f],cs=corners.filter(c=>c.includes(f)).map(c=>c.filter(x=>x!=f));
      faces.push({v:order(cs.map(([a,b])=>meet(n,1,N[a],1,N[b],1)),n),n});
      poly[slot('c'+f,n)]=order(cs.map(([a,b])=>meet(n,1,N[a],d,N[b],d)),n);
      for(const [a,b] of cs)poly[slot('k'+K([f,a,b]),n)]=order([meet(n,1,N[a],1,N[b],1),meet(n,1,N[a],1,N[b],d),meet(n,1,N[a],d,N[b],d),meet(n,1,N[a],d,N[b],1)],n);
      for(const a of names.filter(x=>adj(x,f))){const ends=cs.filter(c=>c.includes(a)).map(c=>c.find(x=>x!=a));
        poly[slot('e'+K([f,a]),n)]=order([meet(n,1,N[a],1,N[ends[0]],d),meet(n,1,N[a],1,N[ends[1]],d),meet(n,1,N[a],d,N[ends[1]],d),meet(n,1,N[a],d,N[ends[0]],d)],n)}}
    for(const f of names)axes[f]={ax:N[f],cut:d};
  }
  const R=Math.max(...faces.flatMap(f=>f.v.map(v=>Math.hypot(...v))));
  return MODELS[kind]={P,st,poly,faces,axes,R,per:kind=='minx'?5:3};
}
/* the section of the puzzle on a cut plane: a polygon */
function section(faces,ax,cut){const pts=[];
  for(const f of faces)for(let i=0;i<f.v.length;i++){const a=f.v[i],b=f.v[(i+1)%f.v.length],sa=dot(a,ax)-cut,sb=dot(b,ax)-cut;
    if(sa*sb<0){const t=sa/(sa-sb),p=add(a,mul(sub(b,a),t));if(!pts.some(q=>close(q,p)))pts.push(p)}}
  return pts.length>2?order(pts,ax):null}
function parse(M,tk){const m=tk.match(/^([A-Za-z]+?)(\d?)('?)$/);if(!m||!M.axes[m[1]]||!M.P.M[m[1]])return null;
  let q=+m[2]||1;if(m[3])q=M.per-q;q=((q%M.per)+M.per)%M.per;return {name:m[1],q}}
function invTok(t){return t.endsWith("'")?t.slice(0,-1):t+"'"}

function Puzzle3D(host,opts){
  const M=model(opts.kind),cols=COLS[opts.kind],P=M.P;
  const cv=document.createElement('canvas');cv.className='c3d';cv.setAttribute('aria-label','3D puzzle, drag to turn it');cv.style.touchAction='none';host.appendChild(cv);
  const ctx=cv.getContext('2d');
  const V0=opts.kind=='fto'?[-8,8]:opts.kind=='pyram'?[0,18]:opts.kind=='minx'?[-14,48]:[-34,26];
  let yaw=V0[0],pitch=V0[1],W=0,dpr=1;
  const apply=(c,tk,back)=>{const mv=parse(M,back?invTok(tk):tk);if(!mv)return c;const pm=PUZ.algPerm(opts.kind,back?invTok(tk):tk),r=new Array(c.length);for(let i=0;i<c.length;i++)r[pm[i]]=c[i];return r};
  const home=M.st.map(s=>s.f);
  const start=PUZ.state(opts.kind,opts.setup||'');
  const moves=String(opts.alg||'').replace(/[()[\],]/g,' ').trim().split(/\s+/).filter(t=>t&&parse(M,t));
  let col=start.slice(),idx=0,anim=null,playing=false,queue=[],dirty=true,alive=true,onStep=null;
  const isSolved=()=>{const f={};for(let i=0;i<col.length;i++){const h=home[i];if(f[h]==null)f[h]=col[i];else if(f[h]!=col[i])return false}return true};

  function size(){const r=cv.getBoundingClientRect();dpr=Math.min(3,devicePixelRatio||1);const w=Math.round(r.width*dpr);if(w&&w!=cv.width)cv.width=cv.height=w;W=cv.width;dirty=true}
  const view=p=>{const a=rot(p,[0,1,0],yaw*D2R);return rot(a,[1,0,0],pitch*D2R)};
  const CAM=M.R*5;
  const proj=v=>{const s=W*CAM*.4/M.R/(CAM-v[2]);return [W/2+v[0]*s,W/2-v[1]*s]};
  const facing=(n,p)=>dot(n,sub([0,0,CAM],p))>0;
  function path(pts){ctx.beginPath();for(const p of pts){const [x,y]=proj(p);ctx.lineTo(x,y)}ctx.closePath()}
  function drawPoly(vs,n,c){const v=vs.map(view),nv=view(n);if(!facing(nv,v[0]))return;
    path(v);ctx.fillStyle='#111316';ctx.fill();ctx.strokeStyle='#111316';ctx.lineWidth=dpr*1.2;ctx.lineJoin='round';ctx.stroke();
    if(c){const m=mul(v.reduce(add,[0,0,0]),1/v.length);path(v.map(p=>add(m,mul(sub(p,m),.86))));ctx.fillStyle=c;ctx.fill()}}
  function draw(){
    if(!W)size();if(!W)return;ctx.clearRect(0,0,W,W);
    if(!anim){for(let i=0;i<M.poly.length;i++)drawPoly(M.poly[i],M.st[i].n,cols[col[i]]);dirty=false;return}
    const {ax,cut}=M.axes[anim.name],a=anim.ang*anim.e;
    const tr=p=>rot(p,ax,a),moving=i=>{const vs=M.poly[i],c=mul(vs.reduce(add,[0,0,0]),1/vs.length);return dot(c,ax)>cut};
    const camW=rot(rot([0,0,CAM],[1,0,0],-pitch*D2R),[0,1,0],-yaw*D2R),camMoving=dot(camW,ax)>cut;
    const sec=section(M.faces,ax,cut);
    const group=mv=>{for(let i=0;i<M.poly.length;i++)if(moving(i)==mv){const vs=mv?M.poly[i].map(tr):M.poly[i];drawPoly(vs,mv?tr(M.st[i].n):M.st[i].n,cols[col[i]])}
      if(sec)drawPoly(mv?sec.map(tr):sec,mv?tr(mul(ax,-1)):ax,null)};
    group(!camMoving);group(camMoving);dirty=false}
  const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
  function startMove(tk,back){const t=back?invTok(tk):tk,mv=parse(M,t);if(!mv)return;let q=mv.q;if(q>M.per/2)q-=M.per;
    anim={name:mv.name,tk:t,ang:q*-2*Math.PI/M.per,t0:performance.now(),dur:(Math.abs(q)>1?330:240),e:0,back}}
  function finish(){const a=anim;anim=null;col=apply(col,a.tk,false);idx+=a.back?-1:1;dirty=true;if(onStep)onStep(idx,moves.length)}
  function next(){if(anim)return;
    if(queue.length){const d=queue.shift();if(d>0&&idx<moves.length)startMove(moves[idx],false);else if(d<0&&idx>0)startMove(moves[idx-1],true);else next();return}
    if(playing){if(idx<moves.length)startMove(moves[idx],false);else{playing=false;if(onStep)onStep(idx,moves.length)}}}
  function loop(now){if(!alive)return;if(!cv.isConnected){alive=false;return}
    if(anim){const t=Math.min(1,(now-anim.t0)/anim.dur);anim.e=ease(t);dirty=true;if(t>=1){finish();next()}}
    if(dirty)draw();requestAnimationFrame(loop)}
  {let pt=null;
    cv.addEventListener('pointerdown',e=>{pt={x:e.clientX,y:e.clientY,id:e.pointerId};try{cv.setPointerCapture(e.pointerId)}catch(_){};e.preventDefault()});
    cv.addEventListener('pointermove',e=>{if(!pt||e.pointerId!=pt.id)return;yaw+=(e.clientX-pt.x)*.55;pitch=Math.max(-88,Math.min(88,pitch+(e.clientY-pt.y)*.55));pt.x=e.clientX;pt.y=e.clientY;dirty=true});
    const up=e=>{if(pt&&e.pointerId==pt.id)pt=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
    cv.addEventListener('touchstart',e=>e.stopPropagation(),{passive:true});
    cv.addEventListener('dblclick',()=>{yaw=V0[0];pitch=V0[1];dirty=true})}
  addEventListener('resize',()=>{if(cv.isConnected)size()});
  requestAnimationFrame(()=>{size();requestAnimationFrame(loop)});
  return {canvas:cv,moves,
    get index(){return idx},get playing(){return playing},
    onStep(f){onStep=f},
    play(){if(idx>=moves.length)this.reset();playing=true;next()},
    pause(){playing=false},
    toggle(){playing?this.pause():this.play();return playing},
    step(d){playing=false;queue.push(d);next()},
    reset(){playing=false;queue=[];anim=null;col=start.slice();idx=0;dirty=true;if(onStep)onStep(idx,moves.length)},
    resetView(){yaw=V0[0];pitch=V0[1];dirty=true},
    solved:isSolved,
    destroy(){alive=false;cv.remove()}};
}
window.Puzzle3D=Puzzle3D;window.P3D={model,COLS};
if(typeof module!='undefined')module.exports={model,section};
})();
