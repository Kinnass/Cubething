// Generates 3BLD commutators: all 3-style corner and edge cycles, and Orozco (one comm per target).
// Pure commutators [A, B] (A one move or an insert X Y X'), with setups of up to 2-3 moves: [S: [A, B]].
// Run: node tools/gen-comms.js  -> writes web/js/algs-gen5.js
const fs=require('fs'),path=require('path');
const C=require('../web/js/cube.js');
/* ---------- sticker permutations: perm[i] = where the sticker at position i ends up ---------- */
const sc=C.solvedCube(3),pkey=k=>k.p.join()+'|'+k.nm.join(),pos={};sc.forEach((k,i)=>pos[pkey(k)]=i);
function permOf(alg){const st=C.solvedCube(3);st.forEach((k,i)=>k.c=i);C.applyMoves(st,3,alg);const p=new Int16Array(54);st.forEach(k=>p[k.c]=pos[pkey(k)]);return p}
const then=(a,b)=>{const r=new Int16Array(54);for(let i=0;i<54;i++)r[i]=b[a[i]];return r};// a, then b
const inverse=a=>{const r=new Int16Array(54);for(let i=0;i<54;i++)r[a[i]]=i;return r};
const NAMES=[];for(const f of ['U','D','R','L','F','B','M','E','S'])for(const s of ['',"'",'2'])NAMES.push(f+s);
const P={};for(const m of NAMES)P[m]=permOf(m);
const invM=m=>m.endsWith("'")?m.slice(0,-1):m.endsWith('2')?m:m+"'";
const invA=a=>a.split(' ').filter(Boolean).reverse().map(invM).join(' ');
const seqP=a=>a.split(' ').filter(Boolean).reduce((p,m)=>then(p,P[m]),Int16Array.from({length:54},(_,i)=>i));
function clean(alg){const o=[];for(const m of alg.split(' ').filter(Boolean)){const q=x=>x.endsWith('2')?2:x.endsWith("'")?3:1;
  if(o.length&&o[o.length-1][0]==m[0]){const t=(q(o.pop())+q(m))%4;if(t)o.push(m[0]+['','',"2","'"][t])}else o.push(m)}return o.join(' ')}
const axis=m=>({U:0,D:0,E:0,R:1,L:1,M:1,F:2,B:2,S:2})[m[0]];
/* piece of a sticker: its cubie (centre stickers are their own piece) */
const cub=i=>sc[i].p.map((v,j)=>sc[i].nm[j]?Math.sign(v)*1:Math.sign(v)).join();
const isCtr=i=>sc[i].p.filter(v=>v==0).length==2;
const typeOf=i=>{const z=sc[i].p.filter(v=>v==0).length;return z==0?'c':z==1?'e':'x'};
/* Speffz letters: face order U L F R B D, corners/edges clockwise from the top-left */
const h=2,slotOf=(f,r,c)=>{for(let i=0;i<54;i++){const k=sc[i];if(k.c!=f)continue;const[x,y,z]=k.p;let col,row;
  if(f=='U'){col=(x+h)/2;row=(z+h)/2}else if(f=='D'){col=(x+h)/2;row=(h-z)/2}else if(f=='F'){col=(x+h)/2;row=(h-y)/2}else if(f=='B'){col=(h-x)/2;row=(h-y)/2}else if(f=='R'){col=(h-z)/2;row=(h-y)/2}else{col=(z+h)/2;row=(h-y)/2}
  if(row==r&&col==c)return i}};
const FACES='ULFRBD',EP=[[0,1],[1,2],[2,1],[1,0]],CP=[[0,0],[0,2],[2,2],[2,0]];
const LET={c:{},e:{}},SLOT={c:{},e:{}};
for(let fi=0;fi<6;fi++)for(let j=0;j<4;j++){const L=String.fromCharCode(65+fi*4+j);
  const cs=slotOf(FACES[fi],...CP[j]),es=slotOf(FACES[fi],...EP[j]);LET.c[cs]=L;LET.e[es]=L;SLOT.c[L]=cs;SLOT.e[L]=es}
/* ---------- pure commutators that are 3-cycles ---------- */
const pure=[];const seenP=new Set();
function addComm(A,B){const a=A.join(' '),b=B.join(' '),alg=clean(a+' '+b+' '+invA(a)+' '+invA(b));if(!alg)return;
  const p=seqP(alg);const moved=[];for(let i=0;i<54;i++)if(p[i]!=i)moved.push(i);
  if(!moved.length||moved.some(isCtr))return;const t=typeOf(moved[0]);if(!moved.every(i=>typeOf(i)==t))return;
  if(t=='c'&&moved.length!=9||t=='e'&&moved.length!=6)return;
  if(!moved.every(i=>p[p[p[i]]]==i))return;// order 3
  const key=Array.from(p).join();if(seenP.has(key+alg.length))return;seenP.add(key+alg.length);
  pure.push({t,p,A:a,B:b,len:alg.split(' ').length,slices:(alg.match(/[MES]/g)||[]).length})}
for(const x of NAMES)for(const y of NAMES){if(axis(x)==axis(y))continue;addComm([x],[y]);
  for(const z of NAMES){addComm([x,y,invM(x)],[z]);addComm([z],[x,y,invM(x)]);
    if(axis(x)!=axis(z)){addComm([x,y],[z]);addComm([z],[x,y])}}}
console.error('pure 3-cycles',pure.length);
/* ---------- with setups: [S: comm] moves position q to S^-1(comm(S(q))) ---------- */
const setups=[''];for(const a of NAMES){setups.push(a);for(const b of NAMES)if(axis(a)!=axis(b)||a[0]!=b[0]&&false)if(a[0]!=b[0])setups.push(a+' '+b)}
const best={c:new Map(),e:new Map()};
function consider(t,buf,S,sinv,c){
  // the comm's cycles (positions), mapped through the setup
  const p=c.p;const done=new Set();
  for(let i=0;i<54;i++){if(p[i]==i||done.has(i))continue;const cyc=[i,p[i],p[p[i]]];cyc.forEach(x=>done.add(x));
    const m=sinv?cyc.map(x=>sinv[x]):cyc;const k=m.indexOf(buf);if(k<0)continue;
    const a=m[(k+1)%3],b=m[(k+2)%3];const key=a+','+b;
    const sl=S?S.split(' ').length:0,len=c.len+2*sl,score=len*10+c.slices*(t=='c'?6:1)+sl;
    const cur=best[t].get(key);if(!cur||score<cur.score)best[t].set(key,{score,len,S,A:c.A,B:c.B})}}
function run(t,buf,maxSetup){const list=pure.filter(c=>c.t==t);
  for(const S of setups){if(S.split(' ').filter(Boolean).length>maxSetup)continue;const sinv=S?inverse(seqP(S)):null;for(const c of list)consider(t,buf,S,sinv,c)}}
const BUF={c:SLOT.c.C,e:SLOT.e.C};// UFR and UF
run('c',BUF.c,2);run('e',BUF.e,2);
/* a few corner cycles (three pieces far apart) need a 3-move setup */
if(best.c.size<378){const s2=setups.filter(S=>S.split(' ').length==2);setups.length=0;
  for(const S of s2)for(const m of NAMES)if(m[0]!=S.split(' ')[1][0])setups.push(S+' '+m);run('c',BUF.c,3)}
console.error('corner pairs',best.c.size,'edge pairs',best.e.size);
const note=x=>x.S?`[${x.S}: [${x.A}, ${x.B}]]`:`[${x.A}, ${x.B}]`;
const expand=x=>clean((x.S?x.S+' ':'')+x.A+' '+x.B+' '+invA(x.A)+' '+invA(x.B)+(x.S?' '+invA(x.S):''));
const out=[];
for(const t of ['c','e']){const piece=i=>cub(i);
  const targets=Object.keys(SLOT[t]).filter(L=>piece(SLOT[t][L])!=piece(BUF[t]));
  const pairs=[];for(const a of targets)for(const b of targets){if(piece(SLOT[t][a])==piece(SLOT[t][b]))continue;const x=best[t].get(SLOT[t][a]+','+SLOT[t][b]);if(x)pairs.push([a+b,x]);else console.error('missing',t,a+b)}
  const T=t=='c'?'corners':'edges',B=t=='c'?'UFR':'UF';
  const chunks=[['A','H'],['I','P'],['Q','X']];
  for(const [lo,hi] of chunks){const L=pairs.filter(([n])=>n[0]>=lo&&n[0]<=hi);
    out.push({ev:'333bf',id:`3s${t}-${lo.toLowerCase()}`,name:`3-style ${T}: ${lo}–${hi}`,kind:'cyc',
      desc:`Commutators for every letter pair starting with ${lo}–${hi} (Speffz, buffer ${B}). The pair AB moves the buffer piece to A, A to B and B to the buffer. Computer search, shortest [setup: [A, B]].`,
      cases:L.map(([n,x])=>[n+'  '+note(x),expand(x)])})}
  console.error(T,pairs.length);
  // Orozco: one comm per target, buffer -> helper -> target (do its inverse for the first letter of a pair)
  const H='A',HB=t=='c'?'UBL':'UB';const oz=[];
  for(const L of targets){if(piece(SLOT[t][L])==piece(SLOT[t][H]))continue;const x=best[t].get(SLOT[t][H]+','+SLOT[t][L]);if(x)oz.push([L+'  '+note(x),expand(x)])}
  out.push({ev:'333bf',id:'oz'+t,name:'Orozco '+T,kind:'cyc',desc:`One commutator per target (Speffz, buffer ${B}, helper ${HB}): each cycles buffer → helper → target. For a pair XY do X's alg inverted, then Y's alg.`,cases:oz});
  console.error('Orozco',T,oz.length);
}
fs.writeFileSync(path.join(__dirname,'../web/js/algs-gen5.js'),'/* generated by tools/gen-comms.js — do not edit */\nvar ALG_GEN5='+JSON.stringify(out)+';\nif(typeof module!=\'undefined\')module.exports=ALG_GEN5;\n');
console.error('wrote',out.length,'sets,',out.reduce((a,s)=>a+s.cases.length,0),'algs');
