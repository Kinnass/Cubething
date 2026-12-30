// Generates FTO, Square-1 and Clock algorithm sets by search, so every alg is correct by construction.
// Run: node --max-old-space-size=6000 tools/gen-more.js  -> writes web/js/algs-gen2.js (takes a few minutes)
const fs=require('fs'),path=require('path');
const P=require('../web/js/puzzles.js'),SQ=require('../web/js/sq1.js'),CK=require('../web/js/clock.js');
const out=[];
const len=a=>a.split(' ').length;

/* ---------- FTO ---------- */
{
  const F=P.get('fto'),st=F.st,N=st.length,inv=m=>m.endsWith("'")?m.slice(0,-1):m+"'",mv=[];for(const f of F.axes)mv.push(f,f+"'");
  const MP={};for(const m of mv)MP[m]=Int8Array.from(P.algPerm('fto',m));
  const cmp=(a,b)=>{const r=new Int8Array(N);for(let i=0;i<N;i++)r[i]=b[a[i]];return r};
  const invP=a=>{const r=new Int8Array(N);for(let i=0;i<N;i++)r[a[i]]=i;return r};
  const clean=alg=>{const o=[];for(const m of alg){const f=m.replace("'",''),q=m.endsWith("'")?2:1;
    if(o.length&&o[o.length-1][0]==f){o[o.length-1][1]=(o[o.length-1][1]+q)%3;if(!o[o.length-1][1])o.pop()}else o.push([f,q])}return o.map(([f,q])=>q==1?f:f+"'").join(' ')};
  function bfs(D){const all=[],seen=new Set();let fr=[[[],Int8Array.from({length:N},(_,i)=>i)]];seen.add(fr[0][1].join());all.push(fr[0]);
    for(let d=1;d<=D;d++){const nf=[];for(const [s,p] of fr)for(const m of mv){const l=s[s.length-1];if(l&&l.replace("'",'')==m.replace("'",''))continue;
      const q=cmp(p,MP[m]),k=q.join();if(seen.has(k))continue;seen.add(k);const e=[s.concat(m),q];nf.push(e);all.push(e)}fr=nf}return all}
  /* two sequences that agree on every sticker outside `keepOut` combine (A then B undone) into an alg that only moves those stickers */
  function pure(all,isFree,test){const idx=[...Array(N).keys()].filter(i=>!isFree(st[i])),buckets=new Map(),res=new Map();
    for(const e of all){const k=idx.map(i=>e[1][i]).join(',');let b=buckets.get(k);if(!b)buckets.set(k,b=[]);b.push(e)}
    for(const b of buckets.values())if(b.length>1)for(let i=0;i<b.length;i++)for(let j=0;j<b.length;j++)if(i!=j){
      const g=cmp(b[i][1],invP(b[j][1])),moved=[];for(let x=0;x<N;x++)if(g[x]!=x)moved.push(x);if(!moved.length||!test(moved))continue;
      const a=clean(b[i][0].concat(b[j][0].slice().reverse().map(inv)));if(!a)continue;const key=moved.join(',');
      if(!res.has(key)||len(res.get(key))>len(a)||len(res.get(key))==len(a)&&res.get(key)>a)res.set(key,a)}
    return [...res.entries()]}
  const front=new Set(['U','R','F','L']);
  const all5=bfs(5);
  /* centre 3-cycles: prefer ones on the four front faces, made of few different faces */
  let c=pure(all5,s=>s.k=='c',m=>m.length==3).filter(([k])=>k.split(',').every(i=>front.has(st[+i].f)));
  c.sort((a,b)=>len(a[1])-len(b[1])||new Set(a[1].replace(/'/g,'').split(' ')).size-new Set(b[1].replace(/'/g,'').split(' ')).size||(a[1]<b[1]?-1:1));
  const cs=c.slice(0,20).map(([k,a],i)=>['Centre '+(i+1),a]);
  out.push({ev:'fto',id:'fto-ctr',name:'Centre 3-cycles',kind:'fto',desc:'Pure 3-cycles of centres on the front faces (computer search, shortest first).',cases:cs});
  /* sequences that keep every corner where it is */
  const all4=all5.filter(e=>e[0].length<=4);
  let k=pure(all4,s=>s.k!='k',m=>true);
  k.sort((a,b)=>len(a[1])-len(b[1])||a[0].split(',').length-b[0].split(',').length||(a[1]<b[1]?-1:1));
  const seenA=new Set(),ks=[];for(const [key,a] of k){if(seenA.has(a))continue;seenA.add(a);if(len(a)<4)continue;ks.push(a);if(ks.length>=20)break}
  out.push({ev:'fto',id:'fto-safe',name:'Corner-safe algs',kind:'fto',desc:'Short algs that keep every corner solved and only move centres and edges.',cases:ks.map((a,i)=>['Alg '+(i+1),a])});
  console.log('fto: centres',c.length,'corner-safe',k.length);
}

/* ---------- Square-1: top-layer permutations with the bottom solved ---------- */
{
  const rot=(a,k)=>a.slice(k).concat(a.slice(0,k));
  /* a position up to layer turns: each layer as its smallest rotation, as a short string */
  const rmin=a=>{const s=String.fromCharCode(...a.map(x=>65+x)),d=s+s;let best=s;for(let k=1;k<12;k++){const r=d.substr(k,12);if(r<best)best=r}return best};
  const canon=s=>rmin(s.t)+rmin(s.b)+s.m;
  const D=5,F=new Map();let fr=[[SQ.solved(),[]]];F.set(canon(fr[0][0]),fr[0]);const byDepth=[[fr[0]]];
  for(let d=1;d<=D;d++){const nf=[];for(const [s,seq] of fr)for(let x=-5;x<=6;x++)for(let y=-5;y<=6;y++){const t=SQ.turn(s,x,y);if(!SQ.canSlice(t))continue;
      const n=SQ.slice(t),k=canon(n);if(F.has(k))continue;const e=[n,seq.concat([[x,y]])];F.set(k,e);nf.push(e)}fr=nf;byDepth.push(nf);console.log('sq1 depth',d,F.size)}
  const norm=v=>{v=((v%12)+12)%12;return v>6?v-12:v};
  /* the turn (u,d) that takes layers a to b, or null */
  const turnTo=(a,b)=>{for(let k=0;k<12;k++)if(rot(b,k).join()==a.join())return k;return -1};
  function build(sa,u,d,sb){const tk=[];for(const [x,y] of sa)tk.push([x,y],'/');tk.push([u,d]);for(let i=sb.length-1;i>=0;i--)tk.push('/',[-sb[i][0],-sb[i][1]]);
    // merge turns, drop zero turns, cancel double slices
    let changed=true,t=tk;while(changed){changed=false;const o=[];for(const x of t){const l=o[o.length-1];
      if(x!='/'&&l&&l!='/'){o[o.length-1]=[l[0]+x[0],l[1]+x[1]];changed=true}else if(x=='/'&&l=='/'){o.pop();changed=true}else o.push(x)}
      t=o.filter(x=>x=='/'||norm(x[0])||norm(x[1])).map(x=>x=='/'?x:[norm(x[0]),norm(x[1])]);}
    return t.map(x=>x=='/'?'/':'('+x[0]+','+x[1]+')').join('').replace(/\)\//g,')/ ').replace(/\/\(/g,'/ (').replace(/^\//,'/ ').replace(/\/\//g,'/ /').trim()}
  /* shortest alg whose setup (from solved) gives any of the targets: meet in the middle, up to 2*D slices */
  function find(Ts){const S0=SQ.solved(),pis=Ts.map(T=>{const pi=new Array(16);for(let k=0;k<12;k++){pi[S0.t[k]]=T.t[k];pi[S0.b[k]]=T.b[k]}return pi});
    let best=null;
    for(const level of byDepth){for(const [B,sb] of level)for(let v=0;v<Ts.length;v++){const pi=pis[v],Bp={t:B.t.map(x=>pi[x]),b:B.b.map(x=>pi[x]),m:B.m},hit=F.get(canon(Bp));if(!hit)continue;
        const [A,sa]=hit,u=turnTo(A.t,Bp.t),dd=turnTo(A.b,Bp.b);if(u<0||dd<0)continue;
        const X=build(sa,norm(u),norm(-dd),sb),R=SQ.apply(SQ.solved(),X);if(!R||SQ.key(R)!=SQ.key(Ts[v]))continue;
        const n=(X.match(/\//g)||[]).length;if(!best||n<best.n||n==best.n&&X.length<best.X.length)best={X,n,v}}
      if(best)break}
    return best}
  const solved=SQ.solved();
  /* top layer as [pieces in slot order]; corners 1,3,5,7 at slots 1-2,4-5,7-8,10-11, edges 0,2,4,6 at 0,3,6,9 */
  const topOf=(cp,ep)=>{const t=[];for(let i=0;i<4;i++){t.push(ep[i]);t.push(cp[i],cp[i])}return t};
  const perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms(a.slice(0,i).concat(a.slice(i+1))).map(p=>[x].concat(p)));
  const cyc=p=>p.slice(1).concat(p[0]);// rotate the layer by 90°: positions shift, labels shift
  function classes(kind){const ids=kind=='c'?[1,3,5,7]:[0,2,4,6],seen=new Set(),res=[];
    for(const p of perms(ids)){if(p.join()==ids.join())continue;
      // conjugate by 90° turns: relabel and shift positions
      const vars=[];let q=p.slice();for(let r=0;r<4;r++){vars.push(q.join());q=cyc(q).map(x=>ids[(ids.indexOf(x)+3)%4])}
      const key=vars.sort()[0];if(seen.has(key))continue;seen.add(key);
      const reps=vars.map(v=>v.split(',').map(Number));res.push(reps)}
    return res}
  const name=(kind,p)=>{const ids=kind=='c'?[1,3,5,7]:[0,2,4,6],idx=p.map(x=>ids.indexOf(x)),fixed=idx.filter((x,i)=>x==i).length;
    const cycles=[];const vis=new Set();for(let i=0;i<4;i++){if(vis.has(i))continue;let j=i,l=0;while(!vis.has(j)){vis.add(j);j=idx[j];l++}if(l>1)cycles.push(l)}
    const kindN=kind=='c'?'corner':'edge';
    if(cycles.length==1&&cycles[0]==2){const sw=idx.map((x,i)=>x!=i?i:-1).filter(x=>x>=0);return (Math.abs(sw[0]-sw[1])==2?'Opposite ':'Adjacent ')+kindN+' swap'}
    if(cycles.length==2)return (idx[0]==2?'Opposite ':'Adjacent ')+kindN+' double swap';
    if(cycles[0]==3)return kindN[0].toUpperCase()+kindN.slice(1)+' 3-cycle';
    return kindN[0].toUpperCase()+kindN.slice(1)+' 4-cycle'};
  for(const [kind,id,title] of [['c','sq1-cp','Corner permutation (top)'],['e','sq1-ep','Edge permutation (top)']]){
    const cases=[],cnt={};
    for(const reps of classes(kind)){const Ts=[],ps=[];
      for(const p of reps){const cp=kind=='c'?p:[1,3,5,7],ep=kind=='e'?p:[0,2,4,6];
        for(let r=0;r<4;r++){Ts.push({t:rot(topOf(cp,ep),(12-3*r)%12),b:solved.b.slice(),m:0});ps.push(p)}}// allow a final 90° top turn (AUF)
      const t0=Date.now(),best=find(Ts),bp=best&&ps[best.v];
      if(!best){console.log('sq1 no alg for',kind,reps[0].join());continue}
      console.log('sq1',kind,reps[0].join(),best.n,'slices',(Date.now()-t0)/1000+'s');
      let nm=name(kind,bp);cnt[nm]=(cnt[nm]||0)+1;
      cases.push([nm,SQ.invert(best.X),best.n])}
    cases.sort((a,b)=>a[2]-b[2]);console.log('sq1',id,cases.map(c=>c[0]+':'+c[2]).join(', '));
    out.push({ev:'sq1',id,name:title,kind:'sq1',desc:`Cube shape, bottom solved: the shortest algs (fewest slices) found by computer search.`,cases:cases.map(c=>[c[0],c[1]])})}
}

/* ---------- Clock ---------- */
{
  const pat=['UR','DR','DL','UL','U','R','D','L','ALL'];
  out.push({ev:'clock',id:'clock-pins',name:'Pin moves',kind:'clock',desc:'Watch exactly which dials each pin pattern turns, front and back.',
    cases:pat.map(p=>[p+' pin'+(p.length==1||p=='ALL'?'s':''),p+'3+']).concat([['Flip','y2 UR3+ y2']])});
  let seed=7;const rnd=n=>{seed=(seed*1103515245+12345)%2147483648;return seed%n};
  const cases=[];for(let i=1;i<=8;i++){const o=[],a=v=>Math.abs(v)+(v<0?'-':'+');
    for(const p of pat)o.push(p+a(rnd(12)-5));o.push('y2');for(const p of ['U','R','D','L','ALL'])o.push(p+a(rnd(12)-5));
    const sc=o.join(' '),sol=CK.invert(sc);if(!CK.isSolved(CK.apply(CK.apply(CK.solved(),sc),sol)))throw new Error('clock');cases.push(['Scramble '+i,sol])}
  out.push({ev:'clock',id:'clock-scr',name:'Scramble practice',kind:'clock',desc:'Each scramble undone in the same pin order: front first, then flip and finish the back.',cases});
}

require('./sq1-extra.js')(out);// joined algs for the hardest edge cases, and case numbering
fs.writeFileSync(path.join(__dirname,'../web/js/algs-gen2.js'),'/* generated by tools/gen-more.js — do not edit */\nvar ALG_GEN2='+JSON.stringify(out)+';\nif(typeof module!=\'undefined\')module.exports=ALG_GEN2;\n');
console.log('wrote',out.map(s=>s.id+':'+s.cases.length).join(' '));
