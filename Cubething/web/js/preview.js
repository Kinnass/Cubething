/* CubeTime — flat scramble previews for the non-cube events (Pyraminx, Skewb, Megaminx, Square-1, Clock).
   Pyraminx, Skewb and Megaminx are drawn by unfolding the 3D sticker model of puzzle3d.js into a net;
   Square-1 and Clock are drawn from their simulators. pzPreview(pz, scramble) returns an SVG string or ''. */
(function(){
'use strict';
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const nrm=v=>mul(v,1/Math.hypot(v[0],v[1],v[2]));
function rot(v,k,t){const c=Math.cos(t),s=Math.sin(t),d=dot(k,v);
  return [v[0]*c+(k[1]*v[2]-k[2]*v[1])*s+k[0]*d*(1-c),v[1]*c+(k[2]*v[0]-k[0]*v[2])*s+k[1]*d*(1-c),v[2]*c+(k[0]*v[1]-k[1]*v[0])*s+k[2]*d*(1-c)]}
const close=(a,b)=>Math.abs(a[0]-b[0])<1e-6&&Math.abs(a[1]-b[1])<1e-6&&Math.abs(a[2]-b[2])<1e-6;
const f2=x=>Math.round(x*100)/100;
const pts=ps=>ps.map(p=>f2(p[0])+','+f2(p[1])).join(' ');
const shrink=(ps,k)=>{const c=[0,0];ps.forEach(p=>{c[0]+=p[0]/ps.length;c[1]+=p[1]/ps.length});return ps.map(p=>[c[0]+(p[0]-c[0])*k,c[1]+(p[1]-c[1])*k])};
function svg(items,pad,label){let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  for(const it of items)for(const p of it.p){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])}
  const b=[x0-pad,y0-pad,x1-x0+2*pad,y1-y0+2*pad].map(f2);
  return `<svg viewBox="${b.join(' ')}" role="img" aria-label="${label}">`+items.map(it=>it.svg).join('')+'</svg>'}

/* ---------- Pyraminx, Skewb, Megaminx: unfolded nets ---------- */
/* sticker permutation for turning everything on the far side of a plane (used for Megaminx R++ / D++) */
const PERMS={};
function permFor(kind,key,axis,cut,ang){const id=kind+key;if(PERMS[id])return PERMS[id];const st=PUZ.get(kind).st;
  return PERMS[id]=st.map((s,i)=>{if(dot(s.p,axis)<=cut)return i;const p=rot(s.p,axis,ang),n=rot(s.n,axis,ang);
    for(let j=0;j<st.length;j++)if(close(st[j].p,p)&&close(st[j].n,n))return j;return i})}
function colours(kind,scr){const P=PUZ.get(kind);let c=P.st.map(s=>s.f);
  const ap=pm=>{const r=new Array(c.length);for(let i=0;i<c.length;i++)r[pm[i]]=c[i];c=r};
  for(const tk of String(scr).replace(/[()]/g,' ').trim().split(/\s+/).filter(Boolean)){
    if(kind=='minx'){const N=P.N,m=tk.match(/^([RD])(\+\+|--)$/);
      if(m){/* Pochmann: R++ turns all but the L face, D++ all but the U face, 2/5 clockwise seen from that side */
        const ax=m[1]=='D'?N.D:mul(N.L,-1),k=m[2]=='++'?1:-1;ap(permFor(kind,tk,ax,-.95,-k*4*Math.PI/5));continue}}
    try{ap(PUZ.algPerm(kind,tk))}catch(e){}}
  return c}
/* unfold: tree of [face, parent]; each face is turned about its edge with the parent into the parent's plane */
const NETS={
  pyram:{trees:[{root:'F',up:[0,1,0],kids:[['L','F'],['R','F'],['D','F']]}]},
  skewb:{trees:[{root:'F',up:[0,1,0],kids:[['U','F'],['L','F'],['R','F'],['D','F'],['B','R']]}]},
  minx:{trees:[{root:'U',up:[0,0,-1],kids:[['F','U'],['R','U'],['BR','U'],['BL','U'],['L','U']]},
               {root:'D',up:[0,0,1],kids:[['DBL','D'],['DBR','D'],['DR','D'],['DF','D'],['DL','D']],gap:.35}]}};
function netSVG3(kind,scr,top){
  const M=P3D.model(kind),cols=P3D.COLS[kind],st=M.P.st,col=colours(kind,scr);
  const FN={},FD={};st.forEach((s,i)=>{if(!FN[s.f]){FN[s.f]=s.n;FD[s.f]=dot(M.poly[i][0],s.n)}});
  const items=[];let xoff=0;
  for(const T of top?NETS[kind].trees.slice(0,1):NETS[kind].trees){const n0=FN[T.root],up=nrm(sub(T.up,mul(n0,dot(T.up,n0)))),rt=nrm(cross(up,n0));
    const tf={[T.root]:p=>p};
    for(const [f,g] of T.kids){const nf=FN[f],ng=FN[g],c=dot(nf,ng),dir=nrm(cross(nf,ng)),df=FD[f],dg=FD[g];
      const pt=add(mul(nf,(df-dg*c)/(1-c*c)),mul(ng,(dg-df*c)/(1-c*c)));let th=Math.acos(Math.max(-1,Math.min(1,c)));
      if(!close(rot(nf,dir,th),ng))th=-th;const parent=tf[g];tf[f]=p=>parent(add(pt,rot(sub(p,pt),dir,th)))}
    const loc=[];for(let i=0;i<st.length;i++){const f=st[i].f;if(!tf[f])continue;
      loc.push({f,p:M.poly[i].map(q=>{const r=tf[f](q);return [dot(r,rt),-dot(r,up)]}),c:cols[col[i]]})}
    if(!loc.length)continue;
    /* a small gap between faces: pull each face's stickers towards the face centre */
    const fc={};loc.forEach(l=>l.p.forEach(p=>{const c=fc[l.f]||(fc[l.f]=[0,0,0]);c[0]+=p[0];c[1]+=p[1];c[2]++}));
    loc.forEach(l=>{const c=fc[l.f],cx=c[0]/c[2],cy=c[1]/c[2],k=kind=='minx'?.97:.95;l.p=l.p.map(p=>[cx+(p[0]-cx)*k,cy+(p[1]-cy)*k])});
    let x0=Infinity,x1=-Infinity;loc.forEach(l=>l.p.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0])}));
    const dx=items.length?xoff+(T.gap||.3)-x0:0;
    for(const l of loc){const p=shrink(l.p.map(q=>[q[0]+dx,q[1]]),.9);items.push({p,svg:`<polygon points="${pts(p)}" fill="${l.c}" stroke="#0d0f12" stroke-width="${kind=='minx'?.03:.06}" stroke-linejoin="round"/>`})}
    xoff=x1+dx}
  return svg(items,kind=='minx'?.08:.15,'Scramble preview')}

/* ---------- Square-1: top and bottom layers seen from above / below, and the middle ---------- */
const SQC={U:'#ffffff',D:'#ffd51f',R:'#e8352e',L:'#ff8a1f',F:'#19b84a',B:'#1f5fe0'};
function sq1SVG(scr){const s=SQ1.apply(SQ1.solved(),scr);if(!s)return '';
  const T15=Math.tan(15*Math.PI/180),r2=(p,a)=>{const c=Math.cos(a),n=Math.sin(a);return [p[0]*c-p[1]*n,p[0]*n+p[1]*c]};
  const EDGE=['R','F','L','B'],CORN=[['R','F'],['F','L'],['L','B'],['B','R']],items=[],K=1.32;/* outer band width */
  const poly=(p,c)=>items.push({p,svg:`<polygon points="${pts(p)}" fill="${c}" stroke="#0d0f12" stroke-width=".05" stroke-linejoin="round"/>`});
  function layer(arr,top,ox,mirror){
    const P=p=>[ox+(mirror?-p[0]:p[0]),p[1]];
    for(let k=0;k<12;k++){const pc=arr[k],prev=arr[(k+11)%12];if(pc==prev&&pc%2==1)continue;/* a corner is drawn from its first slot */
      const home=pc<8,cap=home?'U':'D',flip=(pc<8)!=top,id=pc%8;
      if(pc%2==0){const a=k*30*Math.PI/180,body=[[0,0],[1,-T15],[1,T15]],band=[[1,-T15],[K,-T15*K],[K,T15*K],[1,T15]];
        poly(body.map(p=>P(r2(p,a))),SQC[cap]);poly(band.map(p=>P(r2(p,a))),SQC[EDGE[id>>1]])}
      else{const a=(k-1)*30*Math.PI/180;let sides=CORN[id>>1];if(flip)sides=[sides[1],sides[0]];
        poly([[0,0],[1,T15],[1,1],[T15,1]].map(p=>P(r2(p,a))),SQC[cap]);
        poly([[1,T15],[K,T15*K],[K,K],[1,1]].map(p=>P(r2(p,a))),SQC[sides[0]]);
        poly([[1,1],[K,K],[T15*K,K],[T15,1]].map(p=>P(r2(p,a))),SQC[sides[1]])}}}
  layer(s.t,true,0,false);layer(s.b,false,2*K+.5,true);
  /* middle layer from the front: the left half never moves; the right half shows the back colour after an odd number of slices */
  const y=K+.35,h=.42;poly([[-K,y],[-K*.27,y],[-K*.27,y+h],[-K,y+h]],SQC.F);poly([[-K*.27,y],[K,y],[K,y+h],[-K*.27,y+h]],s.m?SQC.B:SQC.F);
  return svg(items,.12,'Square-1 scramble preview')}

/* ---------- FTO: the front four faces round the vertex that points at you, and the back four seen from behind ---------- */
function ftoSVG(scr){const P=PUZ.get('fto'),cols=P3D.COLS.fto,col=colours('fto',scr),items=[];
  const fc={};P.st.forEach(s=>{const c=fc[s.f]||(fc[s.f]=[0,0,0,0]);s.poly.forEach(q=>{c[0]+=q[0];c[1]+=q[1];c[2]+=q[2];c[3]++})});
  P.st.forEach((s,i)=>{const back=s.n[2]<0,c=fc[s.f],cc=[c[0]/c[3],c[1]/c[3],c[2]/c[3]];
    const p=shrink(s.poly.map(q=>{const r=add(cc,mul(sub(q,cc),.93));return [(back?-r[0]:r[0])+(back?1.75:0),-r[1]]}),.88);
    items.push({p,svg:`<polygon points="${pts(p)}" fill="${cols[col[i]]}" stroke="#0d0f12" stroke-width=".025" stroke-linejoin="round"/>`})});
  return svg(items,.06,'FTO scramble preview')}

/* ---------- Clock: both sides, dials and pins ---------- */
function clockSVG(scr){let s=CLOCK.apply(CLOCK.solved(),scr);
  const flips=CLOCK.tokens(scr).filter(t=>t=='y2').length;
  let front=s.f,back=s.b,pins=s.pins;if(flips%2){front=s.b;back=s.f;pins=[1-s.pins[1],1-s.pins[0],1-s.pins[3],1-s.pins[2]]}
  const out=[];
  function side(vals,pn,ox,body,dial,hand){out.push({p:[[ox-1.75,-1.75],[ox+1.75,1.75]],svg:`<rect x="${ox-1.75}" y="-1.75" width="3.5" height="3.5" rx=".9" fill="${body}"/>`});
    for(let i=0;i<9;i++){const cx=ox+(i%3-1)*1.12,cy=(Math.floor(i/3)-1)*1.12,a=vals[i]*Math.PI/6,hx=cx+Math.sin(a)*.36,hy=cy-Math.cos(a)*.36;
      out.push({p:[[cx,cy]],svg:`<circle cx="${f2(cx)}" cy="${f2(cy)}" r=".44" fill="${dial}"/><circle cx="${f2(cx)}" cy="${f2(cy-.5)}" r=".06" fill="#e8352e"/><line x1="${f2(cx)}" y1="${f2(cy)}" x2="${f2(hx)}" y2="${f2(hy)}" stroke="${hand}" stroke-width=".13" stroke-linecap="round"/><circle cx="${f2(cx)}" cy="${f2(cy)}" r=".08" fill="${hand}"/>`})}
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([x,y],i)=>{const cx=ox+x*.56,cy=y*.56;out.push({p:[[cx,cy]],svg:`<circle cx="${f2(cx)}" cy="${f2(cy)}" r=".14" fill="${pn[i]?'#ffd51f':'#3b3f48'}" stroke="#0d0f12" stroke-width=".03"/>`})})}
  side(front,pins,0,'#1d3f8f','#e9eef8','#1d3f8f');
  side(back,[1-pins[1],1-pins[0],1-pins[3],1-pins[2]],3.9,'#a9c3ee','#1d3f8f','#e9eef8');
  return svg(out,.1,'Clock scramble preview')}

const cache=new Map();
function pzPreview(pz,scr,o){if(scr==null)return '';const top=!!(o&&o.top),k=pz+'|'+scr+(top?'|t':'');if(cache.has(k))return cache.get(k);let r='';
  try{r=pz=='pyram'||pz=='skewb'||pz=='minx'?netSVG3(pz,scr,top):pz=='sq1'?sq1SVG(scr):pz=='clock'?clockSVG(scr):pz=='fto'?ftoSVG(scr):''}catch(e){r=''}
  if(cache.size>40)cache.clear();cache.set(k,r);return r}
window.pzPreview=pzPreview;
})();
