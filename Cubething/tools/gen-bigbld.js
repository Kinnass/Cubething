// Generates every 4BLD and 5BLD commutator by search (correct by construction):
// 4x4 centres and wings, 5x5 x-centres, +-centres and wings. Pure [A, B] with A one move or an insert X Y X',
// plus setups of up to 2 moves: [S: [A, B]].  Run: node --max-old-space-size=6000 tools/gen-bigbld.js -> web/js/algs-gen6.js
const fs=require('fs'),path=require('path');
const C=require('../web/js/cube.js');
const T0=Date.now(),log=(...a)=>console.error(((Date.now()-T0)/1000).toFixed(0)+'s',...a);
const invM=m=>m.endsWith("'")?m.slice(0,-1):m.endsWith('2')?m:m+"'";
const invA=a=>a.split(' ').filter(Boolean).reverse().map(invM).join(' ');
const base=m=>m.replace(/['2]+$/,'');
function clean(alg){const o=[];for(const m of alg.split(' ').filter(Boolean)){const q=x=>x.endsWith('2')?2:x.endsWith("'")?3:1;
  if(o.length&&base(o[o.length-1])==base(m)){const t=(q(o.pop())+q(m))%4;if(t)o.push(base(m)+['','',"2","'"][t])}else o.push(m)}return o.join(' ')}
const AX={U:0,D:0,R:1,L:1,F:2,B:2};
const axis=m=>AX[m.replace(/^\d/,'')[0]];
function build(n){
  const sc=C.solvedCube(n),S=sc.length,pkey=k=>k.p.join()+'|'+k.nm.join(),pos={};sc.forEach((k,i)=>pos[pkey(k)]=i);
  const permOf=alg=>{const st=C.solvedCube(n);st.forEach((k,i)=>k.c=i);C.applyMoves(st,n,alg);const p=new Int16Array(S);st.forEach(k=>p[k.c]=pos[pkey(k)]);return p};
  const then=(a,b)=>{const r=new Int16Array(S);for(let i=0;i<S;i++)r[i]=b[a[i]];return r};
  const inverse=a=>{const r=new Int16Array(S);for(let i=0;i<S;i++)r[a[i]]=i;return r};
  // moves: faces, inner slices (2R, and 3R = middle on 5x5), wide (Rw)
  const fam=[];for(const f of 'UDRLFB'){fam.push(f,'2'+f,f+'w');if(n==5&&'URF'.includes(f))fam.push('3'+f)}
  const NAMES=fam.flatMap(f=>[f,f+"'",f+'2']);const P={};for(const m of NAMES)P[m]=permOf(m);
  const seqP=a=>a.split(' ').filter(Boolean).reduce((p,m)=>then(p,P[m]),Int16Array.from({length:S},(_,i)=>i));
  // grid position of each sticker
  const h=n-1,rc=sc.map(k=>{const f=k.c,[x,y,z]=k.p;let col,row;
    if(f=='U'){col=(x+h)/2;row=(z+h)/2}else if(f=='D'){col=(x+h)/2;row=(h-z)/2}else if(f=='F'){col=(x+h)/2;row=(h-y)/2}else if(f=='B'){col=(h-x)/2;row=(h-y)/2}else if(f=='R'){col=(h-z)/2;row=(h-y)/2}else{col=(z+h)/2;row=(h-y)/2}return [f,row,col]});
  const typeOf=i=>{const [,r,c]=rc[i],e=v=>v==0||v==h,m=(h)/2;
    if(e(r)&&e(c))return 'c';if(e(r)||e(c)){const o=e(r)?c:r;return o==m?'m':'w'}
    if(r==m&&c==m)return 'f';if(r==m||c==m)return 't';return 'x'};
  return {n,sc,S,NAMES,P,seqP,inverse,rc,typeOf,then}
}
function pureAll(B){const {S,NAMES,seqP,typeOf}=B;const best=new Map();
  function add(A,Bm){const a=A.join(' '),b=Bm.join(' '),alg=clean(a+' '+b+' '+invA(a)+' '+invA(b));if(!alg)return;
    const p=seqP(alg);const mv=[];for(let i=0;i<S;i++)if(p[i]!=i){mv.push(i);if(mv.length>6)return}
    if(mv.length!=3&&mv.length!=6)return;const t=typeOf(mv[0]);if(!mv.every(i=>typeOf(i)==t))return;
    if(mv.length!=(t=='w'?6:3)||!'wxt'.includes(t))return;if(!mv.every(i=>p[p[p[i]]]==i))return;
    const k=mv.join()+'|'+mv.map(i=>p[i]).join(),len=alg.split(' ').length,inner=(alg.match(/\d|w/g)||[]).length,cur=best.get(k);
    if(!cur||len*10+inner<cur.len*10+cur.inner)best.set(k,{t,p,mv,A:a,B:b,len,inner})}
  for(const x of NAMES)for(const y of NAMES){if(axis(x)==axis(y))continue;add([x],[y]);
    for(const z of NAMES){if(base(z)==base(y))continue;add([x,y,invM(x)],[z]);add([z],[x,y,invM(x)])}}
  const out={};for(const c of best.values())(out[c.t]=out[c.t]||[]).push(c);log('pure',Object.entries(out).map(([k,v])=>k+':'+v.length).join(' '));return out}
function comms(B,pure,t,bufLetter,LET,maxSetup){
  const {S,NAMES,seqP,inverse}=B;pure=pure[t]||[];
  // index the comms' 3-cycles by sticker
  const byPos=new Map();for(const c of pure){const done=new Set();for(const i of c.mv){if(done.has(i))continue;const cyc=[i,c.p[i],c.p[c.p[i]]];cyc.forEach(x=>done.add(x));
    for(let k=0;k<3;k++){const q=cyc[k];if(!byPos.has(q))byPos.set(q,[]);byPos.get(q).push([c,cyc[(k+1)%3],cyc[(k+2)%3]])}}}
  const buf=LET[bufLetter];const best=new Map();
  const setups=[''];for(const a of NAMES){setups.push(a);if(maxSetup>1)for(const b of NAMES)if(base(a)!=base(b))setups.push(a+' '+b)}
  for(const Sx of setups){const sp=Sx?seqP(Sx):null,si=sp?inverse(sp):null,at=sp?sp[buf]:buf;const L=byPos.get(at);if(!L)continue;
    const sl=Sx?Sx.split(' ').length:0;
    for(const [c,u,v] of L){const a=si?si[u]:u,b=si?si[v]:v,key=a+','+b,len=c.len+2*sl,score=len*10+c.inner+sl;const cur=best.get(key);
      if(!cur||score<cur.score)best.set(key,{score,len,S:Sx,A:c.A,B:c.B})}}
  return best}
const note=x=>x.S?`[${x.S}: [${x.A}, ${x.B}]]`:`[${x.A}, ${x.B}]`;
const expand=x=>clean((x.S?x.S+' ':'')+x.A+' '+x.B+' '+invA(x.A)+' '+invA(x.B)+(x.S?' '+invA(x.S):''));
/* Speffz letters on n x n: per face U L F R B D, four stickers clockwise from the top-left (centres) or from the top edge (wings, t-centres) */
function letters(B,t){const {n,rc}=B,h=n-1,m=h/2,LET={};
  const spots=t=='x'?[[1,1],[1,h-1],[h-1,h-1],[h-1,1]]:t=='t'?[[1,m],[m,h-1],[h-1,m],[m,1]]:[[0,1],[1,h],[h,h-1],[h-1,0]];
  'ULFRBD'.split('').forEach((f,fi)=>spots.forEach(([r,c],j)=>{const i=rc.findIndex(x=>x[0]==f&&x[1]==r&&x[2]==c);LET[String.fromCharCode(65+fi*4+j)]=i}));return LET}
const out=[];
for(const [n,ev,parts] of [[4,'444bf',[['x','centres','Ubl','A'],['w','wings','UFr','C']]],[5,'555bf',[['x','x-centres','Ubl','A'],['t','+-centres','Uf','C'],['w','wings','UFr','C']]]]){
  const B=build(n);log('built',n);const PU=pureAll(B);
  for(const [t,label,bufName,bl] of parts){const LET=letters(B,t);const best=comms(B,PU,t,bl,LET,2);
    const piece=L=>B.sc[LET[L]].p.join();
    const pairs=[];let miss=0;const lts=Object.keys(LET).filter(L=>L!=bl&&piece(L)!=piece(bl));
    for(const a of lts)for(const b of lts){if(a==b)continue;const x=best.get(LET[a]+','+LET[b]);if(x)pairs.push([a+b,x]);else miss++}
    log(n,label,'pairs',pairs.length,'missing',miss);
    const grp=`${n}BLD ${label}`;
    for(const [lo,hi] of [['A','H'],['I','P'],['Q','X']]){const L=pairs.filter(([nm])=>nm[0]>=lo&&nm[0]<=hi);
      out.push({ev,id:`${n}${t}-${lo.toLowerCase()}`,name:`${label[0].toUpperCase()+label.slice(1)}: ${lo}–${hi}`,kind:'cyc4',n,group:grp[0].toUpperCase()+grp.slice(1),
        gdesc:`Every ${label.replace(/s$/,'')} letter pair (Speffz, buffer ${bufName}).`,
        desc:`Commutators for every letter pair starting with ${lo}–${hi} (Speffz, buffer ${bufName}). The pair AB moves the buffer piece to A, A to B and B to the buffer. Computer search, shortest [setup: [A, B]].`,
        cases:L.map(([nm,x])=>[nm+'  '+note(x),expand(x)])})}}
}
fs.writeFileSync(path.join(__dirname,'../web/js/algs-gen6.js'),'/* generated by tools/gen-bigbld.js — do not edit */\nvar ALG_GEN6='+JSON.stringify(out)+';\nif(typeof module!=\'undefined\')module.exports=ALG_GEN6;\n');
log('wrote',out.length,'sets,',out.reduce((a,s)=>a+s.cases.length,0),'algs');
