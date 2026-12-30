/* A 3D Square-1 on a canvas: drag to turn it around, play an alg step by step. Moves come from sq1.js. */
(function(){
'use strict';
const D2R=Math.PI/180,T15=Math.tan(15*D2R);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const cen=vs=>mul(vs.reduce(add,[0,0,0]),1/vs.length);
function rot(v,k,t){const c=Math.cos(t),s=Math.sin(t),d=dot(k,v);
  return [v[0]*c+(k[1]*v[2]-k[2]*v[1])*s+k[0]*d*(1-c),v[1]*c+(k[2]*v[0]-k[0]*v[2])*s+k[1]*d*(1-c),v[2]*c+(k[0]*v[1]-k[1]*v[0])*s+k[2]*d*(1-c)]}
const Y=[0,1,0],SL=[Math.cos(15*D2R),0,Math.sin(15*D2R)];/* slice axis: horizontal, at 15° */
const COL={U:'#ffffff',D:'#ffd51f',R:'#e8352e',L:'#ff8a1f',F:'#19b84a',B:'#1f5fe0',in:'#111316'};
const faceCol=n=>n[1]>.9?'U':n[1]<-.9?'D':n[0]>.9?'R':n[0]<-.9?'L':n[2]>.9?'F':n[2]<-.9?'B':'in';
/* a prism over polygon poly (x,z points) between heights y0 and y1; outer faces get their side's colour */
function prism(poly,y0,y1,capCol){const fs=[],P=(p,y)=>[p[0],y,p[1]],c=cen(poly.map(p=>[p[0],0,p[1]]));
  fs.push({v:poly.map(p=>P(p,y1)),n:[0,1,0],c:capCol==='top'?'U':'in'});fs.push({v:poly.slice().reverse().map(p=>P(p,y0)),n:[0,-1,0],c:capCol==='bot'?'D':'in'});
  for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];let n=[b[1]-a[1],0,-(b[0]-a[0])];const l=Math.hypot(n[0],n[2]);n=mul(n,1/l);
    if(dot(n,sub([(a[0]+b[0])/2,0,(a[1]+b[1])/2],c))<0)n=mul(n,-1);
    const outer=Math.abs(a[0])>.999&&Math.abs(b[0])>.999&&Math.sign(a[0])==Math.sign(b[0])||Math.abs(a[1])>.999&&Math.abs(b[1])>.999&&Math.sign(a[1])==Math.sign(b[1]);
    fs.push({v:[P(a,y0),P(b,y0),P(b,y1),P(a,y1)],n,c:outer?faceCol(n):'in'})}
  return fs}
const rot2=(p,a)=>{const c=Math.cos(a),s=Math.sin(a);return [p[0]*c-p[1]*s,p[0]*s+p[1]*c]};/* +a: from +x towards +z */
function pieces(){const ps=[],H=1/3;
  for(const [y0,y1,cap] of [[H,1,'top'],[-1,-H,'bot']]){
    for(let k=0;k<4;k++){const a=k*90*D2R;
      ps.push({faces:prism([[0,0],[1,-T15],[1,T15]].map(p=>rot2(p,a)),y0,y1,cap)});
      ps.push({faces:prism([[0,0],[1,T15],[1,1],[T15,1]].map(p=>rot2(p,a)),y0,y1,cap)})}}
  /* the middle layer: the square cut along the slice line (through 105° and -75°) */
  const sq=[[1,1],[-1,1],[-1,-1],[1,-1]],ax=[SL[0],SL[2]];
  for(const side of [1,-1]){const out=[];for(let i=0;i<4;i++){const a=sq[i],b=sq[(i+1)%4],da=side*(a[0]*ax[0]+a[1]*ax[1]),db=side*(b[0]*ax[0]+b[1]*ax[1]);
      if(da>=0)out.push(a);if(da*db<0){const t=da/(da-db);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}
    /* order around the centre, counter-clockwise in (x,z) */
    const c=out.reduce((s,p)=>[s[0]+p[0]/out.length,s[1]+p[1]/out.length],[0,0]);out.sort((p,q)=>Math.atan2(p[1]-c[1],p[0]-c[0])-Math.atan2(q[1]-c[1],q[0]-c[0]));
    ps.push({faces:prism(out,-H,H,null),mid:side})}
  for(const p of ps){p.c=cen(p.faces.flatMap(f=>f.v))}
  return ps}

function Sq13D(host,opts){
  const cv=document.createElement('canvas');cv.className='c3d';cv.setAttribute('aria-label','3D Square-1, drag to turn it');cv.style.touchAction='none';host.appendChild(cv);
  const ctx=cv.getContext('2d'),V0=[-28,28];let yaw=V0[0],pitch=V0[1],W=0,dpr=1;
  const P=pieces();
  /* pose of every piece: a list of [axis, angle] rotations applied in order */
  const ident=()=>P.map(()=>[]);
  const tp=(pose,p)=>{for(const [a,t] of pose)p=rot(p,a,t);return p};
  const where=(pose,i)=>tp(pose[i],P[i].c);
  /* which pieces a token turns, and how: [[axis,angle,test]] */
  function parts(tk){if(tk=='/')return [[SL,Math.PI,c=>dot(c,SL)>0]];const m=tk.match(/^\((-?\d+),(-?\d+)\)$/);if(!m)return [];
    return [[Y,-(+m[1])*30*D2R,c=>c[1]>.4],[Y,(+m[2])*30*D2R,c=>c[1]<-.4]]}
  function applyTk(pose,tk){const ps=parts(tk),n=pose.map(x=>x.slice());
    for(let i=0;i<P.length;i++){const c=where(pose,i);for(const [a,t,test] of ps)if(t&&test(c)){n[i].push([a,t]);break}}return n}
  let st=SQ1.apply(SQ1.solved(),opts.setup||'');if(!st)throw new Error('bad Square-1 setup');
  let start=ident();for(const tk of SQ1.tokens(opts.setup||''))start=applyTk(start,tk);
  const moves=SQ1.tokens(opts.alg||'');
  let pose=start,idx=0,anim=null,playing=false,queue=[],dirty=true,alive=true,onStep=null,sim=st;
  const startSim=st;
  function size(){const r=cv.getBoundingClientRect();dpr=Math.min(3,devicePixelRatio||1);const w=Math.round(r.width*dpr);if(w&&w!=cv.width)cv.width=cv.height=w;W=cv.width;dirty=true}
  const view=p=>rot(rot(p,[0,1,0],yaw*D2R),[1,0,0],pitch*D2R),CAM=9;
  const proj=v=>{const s=W*CAM*.27/(CAM-v[2]);return [W/2+v[0]*s,W/2-v[1]*s]};
  function path(pts){ctx.beginPath();for(const p of pts){const [x,y]=proj(p);ctx.lineTo(x,y)}ctx.closePath()}
  function draw(){if(!W)size();if(!W)return;ctx.clearRect(0,0,W,W);
    const ps=anim?parts(anim.tk):[],e=anim?anim.e:0;
    const camW=rot(rot([0,0,CAM],[1,0,0],-pitch*D2R),[0,1,0],-yaw*D2R);
    const items=P.map((pc,i)=>{const c0=where(pose,i);let extra=null;for(const [a,t,test] of ps)if(t&&test(c0)){extra=[a,t*e];break}
      const T=p=>{p=tp(pose[i],p);return extra?rot(p,extra[0],extra[1]):p};
      const c=T(pc.c);/* group: during a slice the two halves, else one group; layer by height */
      const g=anim&&anim.tk=='/'?(dot(c0,SL)>0?1:0):0,ly=dot(c0,Y)>.4?2:dot(c0,Y)<-.4?0:1;
      return {pc,T,c,g,ly,turn:!!extra,d:Math.hypot(...sub(c,camW))}});
    const slice=anim&&anim.tk=='/',camSide=dot(camW,SL)>0?1:0;
    const lyOrder=(it)=>{/* layers are cut by planes y=±1/3 (turned with the half during a slice) */
      const nrm=it.turn&&slice?rot(Y,SL,Math.PI*e):Y,h=dot(camW,nrm);const o=h>1/3?[0,1,2]:h<-1/3?[2,1,0]:[0,2,1];return o.indexOf(it.ly)};
    items.sort((a,b)=>(slice?(a.g==camSide)-(b.g==camSide):0)||lyOrder(a)-lyOrder(b)||b.d-a.d);
    for(const it of items)for(const f of it.pc.faces){const vs=f.v.map(it.T),nv=sub(it.T(add(f.v[0],f.n)),vs[0]);
      if(dot(nv,sub(camW,vs[0]))<=0)continue;const v=vs.map(view);
      path(v);ctx.fillStyle=COL.in;ctx.fill();ctx.strokeStyle=COL.in;ctx.lineWidth=dpr*1.2;ctx.lineJoin='round';ctx.stroke();
      if(f.c!='in'){const m=cen(v);path(v.map(p=>add(m,mul(sub(p,m),.84))));ctx.fillStyle=COL[f.c];ctx.fill()}}
    dirty=false}
  const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
  const invTk=t=>t=='/'?'/':t.replace(/-?\d+/g,x=>String(-x));
  function startMove(tk,back){const t=back?invTk(tk):tk,n=SQ1.move(sim,t);if(!n)return false;
    const big=t=='/'?1:Math.max(...t.match(/-?\d+/g).map(x=>Math.abs(+x)))/3;anim={tk:t,t0:performance.now(),dur:t=='/'?380:Math.max(220,140+big*110),e:0,back,next:n};return true}
  function finish(){const a=anim;anim=null;pose=applyTk(pose,a.tk);sim=a.next;idx+=a.back?-1:1;dirty=true;if(onStep)onStep(idx,moves.length)}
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
    reset(){playing=false;queue=[];anim=null;pose=start;sim=startSim;idx=0;dirty=true;if(onStep)onStep(idx,moves.length)},
    resetView(){yaw=V0[0];pitch=V0[1];dirty=true},
    solved:()=>SQ1.isSolved(sim),
    destroy(){alive=false;cv.remove()}};
}
window.Sq13D=Sq13D;
})();
