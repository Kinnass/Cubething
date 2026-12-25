/* A small 3D NxN cube on a canvas: drag to turn it around, and play an alg move by move.
   Uses the sticker model from cube.js (solvedCube, applyMoves, moveSpec, r90). */
(function(){
'use strict';
const D2R=Math.PI/180;
/* rotate a point by angle a (radians, right-handed) about axis ax */
function rot(p,ax,a){const c=Math.cos(a),s=Math.sin(a),x=p[0],y=p[1],z=p[2];
  if(ax==0)return [x,y*c-z*s,y*s+z*c];if(ax==1)return [x*c+z*s,y,-x*s+z*c];return [x*c-y*s,x*s+y*c,z]}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const key=p=>p.map(v=>Math.round(v)).join(',');
function tokens(alg){return String(alg||'').replace(/[()[\],]/g,' ').trim().split(/\s+/).filter(Boolean)}
function isSolved(st){const f={};for(const k of st){const id=key(k.nm);if(f[id]==null)f[id]=k.c;else if(f[id]!=k.c)return false}return true}
function invMove(m){return m.endsWith("'")?m.slice(0,-1):/2$/.test(m)?m:m+"'"}

/* opts: {n, setup, alg, colors(c)->css, size} */
function Cube3D(host,opts){
  const n=opts.n,h=n-1,colOf=opts.colors||(c=>COL[c]);
  const cv=document.createElement('canvas');cv.className='c3d';cv.setAttribute('aria-label','3D cube, drag to turn it');
  cv.style.touchAction='none';host.appendChild(cv);
  const ctx=cv.getContext('2d');
  let yaw=-34,pitch=26,W=0,dpr=1;
  let st=applyMoves(solvedCube(n),n,opts.setup||'');
  let moves=tokens(opts.alg);
  {/* the alg may leave the top layer turned (the drill adds a random U turn): finish with the right AUF */
    const t=applyMoves(st.map(k=>({p:k.p.slice(),nm:k.nm.slice(),c:k.c})),n,moves.join(' '));
    if(!isSolved(t))for(const a of ['U',"U'",'U2','D',"D'",'D2']){const u=applyMoves(t.map(k=>({p:k.p.slice(),nm:k.nm.slice(),c:k.c})),n,a);if(isSolved(u)){moves.push(a);break}}}
  const start=st.map(k=>({p:k.p.slice(),nm:k.nm.slice(),c:k.c}));
  let idx=0,anim=null,playing=false,queue=[],dirty=true,alive=true,onStep=null;
  /* all cubie centres, inner ones only needed while a layer is turning */
  const all=[],surf=[];
  for(let x=-h;x<=h;x+=2)for(let y=-h;y<=h;y+=2)for(let z=-h;z<=h;z+=2){const c=[x,y,z];all.push(c);if(Math.max(Math.abs(x),Math.abs(y),Math.abs(z))==h)surf.push(c)}

  function size(){const r=cv.getBoundingClientRect();dpr=Math.min(3,devicePixelRatio||1);const w=Math.round(r.width*dpr);if(w&&w!=cv.width){cv.width=cv.height=w}W=cv.width;dirty=true}
  /* view: yaw about y, then pitch about x; camera on +z */
  function view(p){return rot(rot(p,1,yaw*D2R),0,pitch*D2R)}
  const CAM=n*5.2;
  function proj(v){const f=W*CAM*.25/n,s=f/(CAM-v[2]);return [W/2+v[0]*s,W/2-v[1]*s]}

  function draw(){
    if(!W)size();if(!W)return;
    ctx.clearRect(0,0,W,W);
    /* group stickers by the cubie they sit on */
    const by=new Map();for(const k of st){const c=sub(k.p,k.nm),id=key(c);(by.get(id)||by.set(id,[]).get(id)).push(k)}
    const sp=anim&&anim.sp,ang=anim?anim.ang*anim.e:0;
    /* while a layer turns: the pieces below the turning slab, the slab, the pieces above it (along the turn axis) */
    let lo=Infinity,hi=-Infinity;if(sp)for(const c of all)if(sp.test(c)){lo=Math.min(lo,c[sp.ax]);hi=Math.max(hi,c[sp.ax])}
    const list=(anim?all:surf).map(c=>{const turn=!!(sp&&sp.test(c));return {c,turn,blk:sp?(turn?1:(c[sp.ax]<lo?0:2)):1,st:by.get(key(c))||[]}});
    const camW=rot(rot([0,0,CAM],0,-pitch*D2R),1,-yaw*D2R);/* camera in world space */
    const tf=(p,turn)=>view(turn?rot(p,sp.ax,ang):p);
    for(const q of list){q.v=tf(q.c,q.turn);q.d=Math.hypot(q.v[0],q.v[1],q.v[2]-CAM)}
    const dir=sp&&camW[sp.ax]<0?-1:1;
    list.sort((a,b)=>(a.blk-b.blk)*dir||b.d-a.d);
    for(const q of list){
      const vis=[];
      for(let a=0;a<3;a++)for(const s of [-1,1]){
        const nm=[0,0,0];nm[a]=s;
        const nv=view(q.turn?rot(nm,sp.ax,ang):nm),fc=q.c.slice();fc[a]+=s;const pv=tf(fc,q.turn);
        if(nv[0]*-pv[0]+nv[1]*-pv[1]+nv[2]*(CAM-pv[2])<=0)continue;
        const stk=q.st.find(k=>k.nm[a]==s);
        /* skip hidden inner faces when nothing turns */
        if(!stk&&!anim)continue;
        vis.push({a,s,fc,stk})}
      for(const f of vis){
        const u=(f.a+1)%3,w=(f.a+2)%3;
        const quad=(r,col,stroke)=>{ctx.beginPath();
          for(const [du,dw] of [[-r,-r],[r,-r],[r,r],[-r,r]]){const p=f.fc.slice();p[u]+=du;p[w]+=dw;const [X,Y]=proj(tf(p,q.turn));ctx.lineTo(X,Y)}
          ctx.closePath();ctx.fillStyle=col;ctx.fill();if(stroke){ctx.strokeStyle=col;ctx.lineWidth=dpr*.6;ctx.stroke()}};
        quad(1,'#111316',true);
        if(f.stk)quad(.87,colOf(f.stk.c),false)}
    }
    dirty=false}

  function ease(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2}
  function startMove(m,back){
    const sp=moveSpec(n,back?invMove(m):m);if(!sp)return false;
    const qq=sp.q==3?-1:sp.q;const dur=(Math.abs(qq)==2?330:220)*(opts.speed||1);
    anim={sp:sp,ang:sp.sgn*qq*90*D2R,t0:performance.now(),dur,e:0,m:back?invMove(m):m,back};return true}
  function finish(){const a=anim;anim=null;applyMoves(st,n,a.m);idx+=a.back?-1:1;dirty=true;if(onStep)onStep(idx,moves.length)}
  function loop(now){
    if(!alive)return;if(!cv.isConnected){alive=false;return}
    if(anim){const t=Math.min(1,(now-anim.t0)/anim.dur);anim.e=ease(t);dirty=true;if(t>=1){finish();next()}}
    if(dirty)draw();
    requestAnimationFrame(loop)}
  function next(){if(anim)return;
    if(queue.length){const d=queue.shift();if(d>0&&idx<moves.length)startMove(moves[idx],false);else if(d<0&&idx>0)startMove(moves[idx-1],true);else next();return}
    if(playing){if(idx<moves.length)startMove(moves[idx],false);else{playing=false;if(onStep)onStep(idx,moves.length)}}}

  /* drag to turn the whole cube around */
  {let pt=null;
    cv.addEventListener('pointerdown',e=>{pt={x:e.clientX,y:e.clientY,id:e.pointerId};try{cv.setPointerCapture(e.pointerId)}catch(_){};e.preventDefault()});
    cv.addEventListener('pointermove',e=>{if(!pt||e.pointerId!=pt.id)return;yaw+=(e.clientX-pt.x)*.55;pitch=Math.max(-88,Math.min(88,pitch+(e.clientY-pt.y)*.55));pt.x=e.clientX;pt.y=e.clientY;dirty=true});
    const up=e=>{if(pt&&e.pointerId==pt.id)pt=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
    cv.addEventListener('touchstart',e=>e.stopPropagation(),{passive:true});
    cv.addEventListener('dblclick',()=>{yaw=-34;pitch=26;dirty=true})}
  addEventListener('resize',()=>{if(cv.isConnected)size()});
  requestAnimationFrame(()=>{size();requestAnimationFrame(loop)});

  return {
    canvas:cv,moves,
    get index(){return idx},get playing(){return playing},
    onStep(f){onStep=f},
    play(){if(idx>=moves.length)this.reset();playing=true;next()},
    pause(){playing=false},
    toggle(){playing?this.pause():this.play();return playing},
    step(d){playing=false;queue.push(d);next()},
    reset(){playing=false;queue=[];anim=null;st=start.map(k=>({p:k.p.slice(),nm:k.nm.slice(),c:k.c}));idx=0;dirty=true;if(onStep)onStep(idx,moves.length)},
    resetView(){yaw=-34;pitch=26;dirty=true},
    solved(){return isSolved(st)},
    destroy(){alive=false;cv.remove()}
  };
}
window.Cube3D=Cube3D;
})();
