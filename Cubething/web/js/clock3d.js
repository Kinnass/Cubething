/* A 3D Rubik's Clock on a canvas: drag to turn it around, play an alg move by move. Moves come from clock.js. */
(function(){
'use strict';
const D2R=Math.PI/180;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
function rotY(p,a){const c=Math.cos(a),s=Math.sin(a);return [p[0]*c+p[2]*s,p[1],-p[0]*s+p[2]*c]}
function rotX(p,a){const c=Math.cos(a),s=Math.sin(a);return [p[0],p[1]*c-p[2]*s,p[1]*s+p[2]*c]}
const R=1.62,TH=.17,G=.64,DR=.25,NS=40;
const SIDE={f:{body:'#2c4a86',dial:'#f4f6fb',hand:'#141a26',pinUp:'#ffd51f',pinDn:'#1b2c52'},b:{body:'#dfe5ef',dial:'#1b2433',hand:'#f4f6fb',pinUp:'#ffd51f',pinDn:'#aeb8c8'}};

function Clock3D(host,opts){
  const cv=document.createElement('canvas');cv.className='c3d';cv.setAttribute('aria-label','3D clock, drag to turn it');cv.style.touchAction='none';host.appendChild(cv);
  const ctx=cv.getContext('2d'),V0=[-16,14];let yaw=V0[0],pitch=V0[1],W=0,dpr=1;
  const start=CLOCK.apply(CLOCK.solved(),opts.setup||'');
  const moves=CLOCK.tokens(opts.alg||'').filter(t=>t=='y2'||/\d/.test(t));
  let st=CLOCK.clone(start),idx=0,anim=null,playing=false,queue=[],dirty=true,alive=true,onStep=null;
  function size(){const r=cv.getBoundingClientRect();dpr=Math.min(3,devicePixelRatio||1);const w=Math.round(r.width*dpr);if(w&&w!=cv.width)cv.width=cv.height=w;W=cv.width;dirty=true}
  const CAM=9,view=p=>rotX(rotY(p,yaw*D2R),pitch*D2R);
  const proj=v=>{const s=W*CAM*.26/(CAM-v[2]);return [W/2+v[0]*s,W/2-v[1]*s]};
  const camW=()=>rotY(rotX([0,0,CAM],-pitch*D2R),-yaw*D2R);
  function poly(pts,fill,stroke){ctx.beginPath();for(const p of pts){const [x,y]=proj(view(p));ctx.lineTo(x,y)}ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=dpr;ctx.stroke()}}
  function circ(cx,cy,z,r,flip,spin){const pts=[];for(let i=0;i<NS;i++){const a=i/NS*2*Math.PI;pts.push(spin([cx+r*Math.cos(a),cy+r*Math.sin(a),z]))}return pts}
  function draw(){if(!W)size();if(!W)return;ctx.clearRect(0,0,W,W);
    const spin=anim&&anim.tk=='y2'?Math.PI*anim.e:0,S=p=>rotY(p,spin),cam=camW();
    /* rim: draw the band facing the camera */
    const ring=[];for(let i=0;i<NS;i++){const a=i/NS*2*Math.PI;ring.push([R*Math.cos(a),R*Math.sin(a)])}
    const band=[];for(let i=0;i<NS;i++){const a=ring[i],b=ring[(i+1)%NS],n=S([(a[0]+b[0])/2,(a[1]+b[1])/2,0]),q=[S([a[0],a[1],TH]),S([b[0],b[1],TH]),S([b[0],b[1],-TH]),S([a[0],a[1],-TH])];
      if(dot(n,sub(cam,q[0]))>0)band.push({q,d:Math.hypot(...sub(cam,n))})}
    band.sort((a,b)=>b.d-a.d);for(const b of band)poly(b.q,'#56627a','#56627a');
    for(const side of ['f','b']){const z=side=='f'?TH:-TH,n=S([0,0,side=='f'?1:-1]);if(dot(n,sub(cam,S([0,0,z])))<=0)continue;
      const C=SIDE[side],mx=side=='f'?1:-1,at=(x,y,dz)=>S([mx*x,y,z+(side=='f'?dz:-dz)]);
      poly(ring.map(p=>S([p[0],p[1],z])),C.body,'#0006');
      /* dials */
      const vals=st[side];
      for(let r=0;r<3;r++)for(let c=0;c<3;c++){const d=r*3+c,x=(c-1)*G,y=(1-r)*G;
        poly(circ(0,0,0,DR,0,p=>at(x+p[0],y+p[1],.004)),C.dial,null);
        poly(circ(0,0,0,.025,0,p=>at(x+p[0],y+DR*.82+p[1],.006)),C.hand,null);
        let h=vals[d];if(anim&&anim.eff)for(const e of anim.eff.dials)if(e.side==side&&e.dial==d)h+=e.dir*anim.eff.amt*anim.e;
        const a=h*30*D2R,tip=[x+Math.sin(a)*DR*.72,y+Math.cos(a)*DR*.72],bl=[x-Math.cos(a)*DR*.1,y+Math.sin(a)*DR*.1],br=[x+Math.cos(a)*DR*.1,y-Math.sin(a)*DR*.1];
        poly([at(tip[0],tip[1],.008),at(bl[0],bl[1],.008),at(br[0],br[1],.008)],C.hand,null);
        poly(circ(0,0,0,.045,0,p=>at(x+p[0],y+p[1],.01)),C.hand,null)}
      /* pins: up on the front means down on the back */
      const PIN=[[-1,1],[1,1],[-1,-1],[1,-1]];
      for(let i=0;i<4;i++){const up=side=='f'?st.pins[i]:!st.pins[[1,0,3,2][i]],[px,py]=PIN[i];
        poly(circ(0,0,0,up?.085:.065,0,p=>at(px*G/2+p[0],py*G/2+p[1],up?.03:.004)),up?C.pinUp:C.pinDn,'#0005')}
    }
    dirty=false}
  const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
  const inv=t=>t=='y2'?t:t.replace(/[+-]$/,s=>s=='+'?'-':'+');
  function startMove(tk,back){const t=back?inv(tk):tk;
    const eff=t=='y2'?null:CLOCK.effect(t);if(eff)st.pins=eff.pins.slice();
    anim={tk:t,eff,t0:performance.now(),dur:t=='y2'?520:Math.max(260,160+Math.abs(eff?eff.amt:0)*70),e:0,back}}
  function finish(){const a=anim;anim=null;st=CLOCK.move(st,a.tk);idx+=a.back?-1:1;dirty=true;if(onStep)onStep(idx,moves.length)}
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
    reset(){playing=false;queue=[];anim=null;st=CLOCK.clone(start);idx=0;dirty=true;if(onStep)onStep(idx,moves.length)},
    resetView(){yaw=V0[0];pitch=V0[1];dirty=true},
    solved:()=>CLOCK.isSolved(st),
    destroy(){alive=false;cv.remove()}};
}
window.Clock3D=Clock3D;
})();
