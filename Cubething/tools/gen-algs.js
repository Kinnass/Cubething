// Generates algorithm sets by search, so every alg is correct by construction.
// Run: node tools/gen-algs.js  -> writes web/js/algs-gen.js
const fs=require('fs'),path=require('path');
const C=require('../web/js/cube.js'),P=require('../web/js/puzzles.js');
const out=[];
const inv=m=>m.endsWith("'")?m.slice(0,-1):m.endsWith('2')||m.endsWith("2'")?m.replace("'",''):m+"'";
const invM=m=>m.endsWith("2'")?m.slice(0,-1):m.endsWith('2')?m+"'":m.endsWith("'")?m.slice(0,-1):m+"'";
const invMinx=a=>a.split(' ').filter(Boolean).reverse().map(invM).join(' ');
const invAlg=a=>a.split(' ').filter(Boolean).reverse().map(inv).join(' ');
const compose=(a,b)=>{const r=new Array(a.length);for(let i=0;i<a.length;i++)r[i]=b[a[i]];return r};

/* ---------- NxN sticker permutations ---------- */
function nxnPerm(n,alg){const st=C.solvedCube(n);st.forEach((k,i)=>k.c=i);const key=k=>k.p.join()+'|'+k.nm.join();const pos={};C.solvedCube(n).forEach((k,i)=>pos[key(k)]=i);C.applyMoves(st,n,alg);const perm=[];st.forEach(k=>perm[k.c]=pos[key(k)]);return perm}
// state as "what sticker sits in slot j": s[j]. Applying move perm m: s'[m[i]] = s[i]
const apply=(s,m)=>{const r=new Array(s.length);for(let i=0;i<s.length;i++)r[m[i]]=s[i];return r};

/* generic BFS over move set; keep(state) decides which states to report; returns Map key->alg (scramble from solved) */
function bfs(solved,moves,maxDepth,keyOf,sameFace){
  const seen=new Map([[keyOf(solved),'']]);let fr=[[solved,'',null]];
  for(let d=0;d<maxDepth;d++){const nx=[];
    for(const [s,a,lf] of fr)for(const [nm,m,face] of moves){if(face===lf)continue;const t=apply(s,m),k=keyOf(t);if(seen.has(k))continue;const na=(a?a+' ':'')+nm;seen.set(k,na);nx.push([t,na,face])}
    fr=nx;process.stderr.write(` d${d+1}:${seen.size}`)}
  process.stderr.write('\n');return seen}
const mv=(names,perm,amounts)=>names.flatMap(f=>amounts.map(([sfx,q])=>{let p=perm(f);let r=p.map((_,i)=>i);for(let i=0;i<q;i++)r=compose(r,p);return [f+sfx,r,f]}));

/* ---------- 2x2 CLL ---------- */
{
  const n=2,base={},solved=[...Array(24).keys()],sc=C.solvedCube(2);
  const moves=mv(['R','U','F'],f=>nxnPerm(2,f),[['',1],['2',2],["'",3]]);
  const keyOf=s=>s.join(',');
  const seen=bfs(solved,moves,11,keyOf);
  // which slots are D layer / U layer
  const Dslots=sc.map((k,i)=>k.p[1]<0?i:-1).filter(i=>i>=0);
  const U1=nxnPerm(2,'U'),Upow=[solved,U1,compose(U1,U1),compose(compose(U1,U1),U1)];
  const classes=new Map();
  for(const [k,scr] of seen){const s=k.split(',').map(Number);
    if(!Dslots.every(j=>s[j]==j))continue;if(!scr)continue;
    // canonical over pre/post AUF
    const variants=[];for(let a=0;a<4;a++)for(let b=0;b<4;b++){// U^a then state then U^b, as scrambles
      const al=(['',"U","U2","U'"][a]+' '+scr+' '+['',"U","U2","U'"][b]).trim();variants.push(al)}
    const keys=variants.map(v=>C.netGrid(2,v)).map(g=>JSON.stringify(g));// colour-based, so identical cases match
    const ck=keys.sort()[0];
    if(/^[U2' ]+$/.test(scr))continue;
    const solve=invAlg(scr),f=(solve.match(/F/g)||[]).length,len=solve.split(' ').length;
    const cur=classes.get(ck);if(!cur||len<cur.len||(len==cur.len&&f<cur.f))classes.set(ck,{alg:solve,len,f})}
  // name by orientation pattern
  const OLLN=[['Sune',"R U R' U R U2 R'"],['Antisune',"R U2 R' U' R U' R'"],['H',"R2 U2 R U2 R2"],['Pi',"F R U R' U' R U R' U' F'"],['U',"F R U R' U' F'"],['T',"R U R' U' R' F R F'"],['L',"F R U' R' U' R U R' F'"],['PBL',""]];
  const oriKey=alg=>{const ks=[];for(const a of ['','U','U2',"U'"]){const g=C.netGrid(2,invAlg(alg)+' '+a);ks.push(g.U.flat().map(c=>c=='U'?1:0).join('')+[g.F[0],g.R[0],g.B[0],g.L[0]].map(r=>r.map(c=>c=='U'?1:0).join('')).join(''))}return ks.sort()[0]};
  const oriName=new Map(OLLN.map(([nm,a])=>[a?oriKey(a):'11110000000000000000'.slice(0,12),nm]));
  const groups={};
  for(const c of classes.values()){const nm=oriName.get(oriKey(c.alg))||'Other';(groups[nm]=groups[nm]||[]).push(c)}
  const cases=[];for(const [nm] of OLLN){const g=(groups[nm]||[]).sort((a,b)=>a.len-b.len||a.f-b.f);g.forEach((c,i)=>cases.push([nm=='PBL'?(i?'Diagonal swap':'Adjacent swap'):nm+' '+(i+1),c.alg]))}
  out.push({ev:'222',id:'cll',name:'CLL',kind:'ll2',desc:'Solve the whole top layer in one look (found by computer search, shortest <R,U,F> algs).',cases});
  console.error('CLL cases',cases.length);
}

/* ---------- Pyraminx L3E and L4E ---------- */
{
  const G=P.get('pyram'),solved=[...Array(G.st.length).keys()];
  const moves=mv(['U','L','R','B'],f=>G.M[f],[['',1],["'",2]]);
  const colKey=s=>s.map(i=>G.st[i].f).join('');
  const seen=bfs(solved,moves,9,s=>s.join(','));
  const isCtr=i=>G.st[i].k.startsWith('ctr'),edge=i=>G.st[i].k.startsWith('e');
  const ok=(s,keep)=>s.every((x,j)=>G.st[x].f==G.st[j].f||!(isCtr(j)?true:edge(j)?keep(G.st[j].k):false));
  function collect(keep,pre,maxN){const classes=new Map();
    for(const [k,scr] of seen){if(!scr)continue;const s=k.split(',').map(Number);if(!ok(s,keep))continue;
      if(s.every((x,j)=>G.st[x].f==G.st[j].f))continue;
      const vs=[];for(const a of pre)for(const b of pre){const t=P.state('pyram',(a+' '+scr+' '+b).trim());vs.push(t.map((c,j)=>G.st[j].k.startsWith('tip')?'-':c).join(''))}
      const ck=vs.sort()[0],solve=invAlg(scr),len=solve.split(' ').length,cur=classes.get(ck);
      if(!cur||len<cur.len)classes.set(ck,{alg:solve,len})}
    return [...classes.values()].sort((a,b)=>a.len-b.len).slice(0,maxN)}
  // L3E: bottom face edges (B-L, B-R, L-R pairs) solved
  const l3=collect(k=>!k.includes('U'),['',"U","U'"],20);
  out.push({ev:'pyram',id:'l3e',name:'L3E',kind:'pyr',desc:'Last 3 edges: the bottom face and centres are solved, the top edges are not.',cases:l3.map((c,i)=>['Case '+(i+1),c.alg])});
  // L4E: only edges LB and RB kept
  const l4=collect(k=>k=='eLB'||k=='eRB'||k=='eLR'&&false||k=='eRB'||k=='eLB',['',"U","U'"],40).filter(c=>c.len<=9);
  out.push({ev:'pyram',id:'l4e',name:'L4E',kind:'pyr',desc:'Last 4 edges: centres and two bottom edges solved (shortest algs).',cases:l4.map((c,i)=>['Case '+(i+1),c.alg])});
  console.error('pyram',l3.length,l4.length);
}

/* ---------- Skewb: last layer with the U layer (centre + 4 corners) solved ---------- */
{
  const G=P.get('skewb'),solved=[...Array(G.st.length).keys()];
  const moves=mv(['R','L','B'],f=>G.M[f],[['',1],["'",2]]);// keep the top-left-back corner (U axis) fixed
  const seen=bfs(solved,moves,9,s=>s.join(','));
  const isTop=j=>G.st[j].p[1]>0;// U-layer stickers: U centre and corners with y>0 (all their stickers)
  const classes=new Map();
  for(const [k,scr] of seen){if(!scr)continue;const s=k.split(',').map(Number);
    if(!s.every((x,j)=>!isTop(j)||G.st[x].f==G.st[j].f))continue;
    if(s.every((x,j)=>G.st[x].f==G.st[j].f))continue;
    const ck=s.map(x=>G.st[x].f).join(''),solve=invAlg(scr),len=solve.split(' ').length,cur=classes.get(ck);
    if(!cur||len<cur.len)classes.set(ck,{alg:solve,len})}
  // corner-only cases first (all centres solved), then the rest
  const ctrOK=c=>{const s=P.state('skewb',invAlg(c.alg));return G.st.every((x,j)=>!x.k.startsWith('c')||s[j]==x.f)};
  const all=[...classes.values()].sort((a,b)=>a.len-b.len);
  const corner=all.filter(ctrOK),center=all.filter(c=>!ctrOK(c));
  out.push({ev:'skewb',id:'sk-ll',name:'Last layer corners',kind:'sk',desc:'Top layer solved: twist and swap the bottom corners (centres already solved).',cases:corner.slice(0,24).map((c,i)=>['Case '+(i+1),c.alg])});
  out.push({ev:'skewb',id:'sk-ctr',name:'Last layer with centres',kind:'sk',desc:'Top layer solved: shortest algs that also fix the centres.',cases:center.slice(0,30).map((c,i)=>['Case '+(i+1),c.alg])});
  console.error('skewb',corner.length,center.length);
}

/* ---------- Megaminx: <R,U> last layer algs ---------- */
{
  const G=P.get('minx'),U=G.N.U,solved=[...Array(G.st.length).keys()];
  const inU=j=>{const p=G.st[j].p;return p[0]*U[0]+p[1]*U[1]+p[2]*U[2]>0.95};
  const amts=[['',1],['2',2],["2'",3],["'",4]];
  const moves=mv(['R','U'],f=>G.M[f],amts);
  const res=new Map();
  // depth-first over alternating R/U sequences up to 11 moves
  const Rm=moves.filter(m=>m[2]=='R'),Um=moves.filter(m=>m[2]=='U');
  function dfs(s,alg,last,d){
    if(alg&&last=='R'&&s.every((x,j)=>inU(j)||x==j)&&!s.every((x,j)=>G.st[x].f==G.st[j].f)){
      const ck=s.map(x=>G.st[x].f).join('');const len=alg.split(' ').length;const cur=res.get(ck);if(!cur||len<cur.len)res.set(ck,{alg,len,s})}
    if(d==0)return;for(const [nm,m,f] of (last=='R'?Um:Rm)){if(!alg&&f=='U')continue;dfs(apply(s,m),(alg?alg+' ':'')+nm,f,d-1)}}
  dfs(solved,'',null,11);
  // group by AUF-equivalence
  const Up=G.M.U;let Upow=[solved];for(let i=1;i<5;i++)Upow.push(apply(Upow[i-1],Up));
  const classes=new Map();
  for(const c of res.values()){let ks=[];for(const a of Upow)for(const b of Upow){const t=apply(apply(a.map((_,i)=>i),c.s),b);ks.push(t.map(x=>G.st[x].f).join(''))}
    const ck=ks.sort()[0],cur=classes.get(ck);if(!cur||c.len<cur.len)classes.set(ck,c)}
  const list=[...classes.values()].sort((a,b)=>a.len-b.len);
  const kind=c=>{let eo=0,co=0;// orientation-only vs permutation
    const s=c.s;const pieceOK=G.st.map((x,j)=>G.st[s[j]].f==x.f);
    const isOri=s.every((x,j)=>G.st[x].k==G.st[j].k);// every piece still in its slot
    return isOri?'ori':'perm'};
  const ori=list.filter(c=>kind(c)=='ori'),perm=list.filter(c=>kind(c)=='perm');
  // the alg found transforms solved -> case; to SOLVE the case use the inverse
  out.push({ev:'minx',id:'minx-ori',name:'2-gen orientation',kind:'minx',desc:'Orientation-only last layer cases solvable with R and U (computer search).',cases:ori.slice(0,20).map((c,i)=>['Case '+(i+1),invMinx(c.alg)])});
  out.push({ev:'minx',id:'minx-perm',name:'2-gen permutation',kind:'minx',desc:'Last layer cases that move pieces, R and U only (computer search).',cases:perm.slice(0,30).map((c,i)=>['Case '+(i+1),invMinx(c.alg)])});
  console.error('minx',ori.length,perm.length);
}

/* ---------- 3BLD Old Pochmann setups (Speffz) ---------- */
{
  const sc=C.solvedCube(3),key=k=>k.p.join()+'|'+k.nm.join(),idx={};sc.forEach((k,i)=>idx[key(k)]=i);
  const h=2;// net (face,row,col) -> sticker index
  const slotOf=(f,r,c)=>{for(let i=0;i<sc.length;i++){const k=sc[i];if(k.c!=f)continue;const[x,y,z]=k.p;let col,row;
    if(f=='U'){col=(x+h)/2;row=(z+h)/2}else if(f=='D'){col=(x+h)/2;row=(h-z)/2}else if(f=='F'){col=(x+h)/2;row=(h-y)/2}else if(f=='B'){col=(h-x)/2;row=(h-y)/2}else if(f=='R'){col=(h-z)/2;row=(h-y)/2}else{col=(z+h)/2;row=(h-y)/2}
    if(row==r&&col==c)return i}};
  const FACES='ULFRBD',EP=[[0,1],[1,2],[2,1],[1,0]],CP=[[0,0],[0,2],[2,2],[2,0]];
  const letter=(fi,j)=>String.fromCharCode(65+fi*4+j);
  const T="R U R' U' R' F R2 U' R' U' R U R' F'",Y="R U' R' U' R U R' F' R U R' U' R' F R";
  function table(PTS,swapAlg,buffer,spot,faces){
    const amts=[['',1],['2',2],["'",3]];
    const moves=faces.flatMap(f=>amts.map(([s,q])=>[f+s,nxnPerm(3,f+(s))]));
    // BFS over setups up to depth 3
    let fr=[[[...Array(54).keys()].map(i=>i),'']],found={};const sp=apply,swapP=nxnPerm(3,swapAlg);
    const bufIdx=slotOf(...buffer),spotIdx=slotOf(...spot);
    const all=[];for(let d=0;d<=4;d++){const nx=[];for(const [p,a] of fr){all.push([p,a]);if(d<4)for(const [nm,m] of moves){if(a&&a.split(' ').pop()[0]==nm[0])continue;nx.push([compose(p,m),(a?a+' ':'')+nm])}}fr=nx}
    const res=[];
    for(let fi=0;fi<6;fi++)for(let j=0;j<4;j++){const [r,c]=PTS[j],t=slotOf(FACES[fi],r,c);if(t==bufIdx||t==spotIdx&&false)continue;
      // skip other stickers of the buffer piece
      const bp=sc[bufIdx].p.map((v,i)=>sc[bufIdx].nm[i]?0:v).join(),tp=sc[t].p.map((v,i)=>sc[t].nm[i]?0:v).join();if(bp==tp)continue;
      let best=null;for(const [p,a] of all){if(p[t]!=spotIdx)continue;// setup moves target sticker into the swap spot
        const full=(a?a+' ':'')+swapAlg+(a?' '+invAlg(a):'');const fp=nxnPerm(3,full);
        if(fp[t]==bufIdx&&fp[bufIdx]==t){best=C.cleanMoves(full);break}}
      if(best)res.push([letter(fi,j),best])}
    return res}
  const ed=table(EP,T,['U',1,2],['U',1,0],['L','D','l','d','M','E']);
  const co=table(CP,Y,['U',0,0],['R',2,0],['R','D','F']);
  out.push({ev:'333bf',id:'op-e',name:'OP edges (Speffz)',kind:'swap',desc:'Old Pochmann edge targets: setup, T perm, undo. Buffer B (UR).',cases:ed});
  out.push({ev:'333bf',id:'op-c',name:'OP corners (Speffz)',kind:'swap',desc:'Old Pochmann corner targets: setup, modified Y perm, undo. Buffer A (UBL).',cases:co});
  console.error('OP',ed.length,co.length);
}

/* ---------- 4BLD / 5BLD centre and wing commutators ---------- */
function comms(n,kindTest,maxN,slices,outer,cnt){cnt=cnt||3;
  const res=[],seenK=new Set(),amts=['',"'",'2'];
  for(const x of slices)for(const xa of amts)for(const y of outer)for(const ya of amts)for(const z of outer)for(const za of amts){
    if(y==z)continue;const A=x+xa+' '+y+ya+' '+inv(x+xa),B=z+za;const alg=A+' '+B+' '+invAlg(A)+' '+inv(B);
    const p=nxnPerm(n,alg);const moved=p.map((d,i)=>d!=i?i:-1).filter(i=>i>=0);if(moved.length!=cnt)continue;
    const sc=C.solvedCube(n);if(!moved.every(i=>kindTest(sc[i],n)))continue;
    const k=moved.sort().join();if(seenK.has(k))continue;seenK.add(k);res.push(alg);if(res.length>=maxN)return res}
  for(const x of slices)for(const xa of amts)for(const y of outer)for(const ya of amts)for(const z of slices)for(const za of amts){
    const A=x+xa,B=y+ya+' '+z+za+' '+inv(y+ya);const alg=A+' '+B+' '+inv(A)+' '+invAlg(B);
    const p=nxnPerm(n,alg);const moved=p.map((d,i)=>d!=i?i:-1).filter(i=>i>=0);if(moved.length!=cnt)continue;
    const sc=C.solvedCube(n);if(!moved.every(i=>kindTest(sc[i],n)))continue;
    const k=moved.sort().join();if(seenK.has(k))continue;seenK.add(k);res.push(alg);if(res.length>=maxN)return res}
  return res}
const posType=(k,n)=>{const h=n-1,c=k.p.map((v,i)=>k.nm[i]?null:v).filter(v=>v!==null);const ext=c.filter(v=>Math.abs(v)==h).length;return ext==2?'corner':ext==1?'edge':'centre'};
{
  const cen=comms(4,(k,n)=>posType(k,n)=='centre',16,['2R','2L','2F','2B'],['U','D']);
  const wing=comms(4,(k,n)=>posType(k,n)=='edge',16,['2R','2L'],['U','D','F','B'],6);
  out.push({ev:'444bf',id:'c4',name:'Centre commutators',kind:'cyc4',n:4,desc:'Pure 3-cycles of centre pieces: [slice setup, face turn].',cases:cen.map((a,i)=>['Centre '+(i+1),a])});
  out.push({ev:'444bf',id:'w4',name:'Wing commutators',kind:'cyc4',n:4,desc:'Pure 3-cycles of wing edges.',cases:wing.map((a,i)=>['Wing '+(i+1),a])});
  const x5=comms(5,(k,n)=>{if(posType(k,n)!='centre')return false;const c=k.p.map((v,i)=>k.nm[i]?null:v).filter(v=>v!==null);return c.every(v=>v!=0)},12,['2R','2L','2F','2B'],['U','D']);
  const t5=comms(5,(k,n)=>{if(posType(k,n)!='centre')return false;const c=k.p.map((v,i)=>k.nm[i]?null:v).filter(v=>v!==null);return c.some(v=>v==0)&&c.some(v=>v!=0)},12,['2R','2L','2F','2B','M','S'],['U','D']);
  const w5=comms(5,(k,n)=>posType(k,n)=='edge'&&k.p.filter(v=>v==0).length==0,12,['2R','2L'],['U','D','F','B'],6);
  out.push({ev:'555bf',id:'x5',name:'X-centre commutators',kind:'cyc4',n:5,desc:'Pure 3-cycles of x-centres.',cases:x5.map((a,i)=>['X-centre '+(i+1),a])});
  out.push({ev:'555bf',id:'t5',name:'+-centre commutators',kind:'cyc4',n:5,desc:'Pure 3-cycles of +-centres (t-centres).',cases:t5.map((a,i)=>['+-centre '+(i+1),a])});
  out.push({ev:'555bf',id:'w5',name:'Wing commutators',kind:'cyc4',n:5,desc:'Pure 3-cycles of wing edges.',cases:w5.map((a,i)=>['Wing '+(i+1),a])});
  console.error('comms',cen.length,wing.length,x5.length,t5.length,w5.length);
}

fs.writeFileSync(path.join(__dirname,'../web/js/algs-gen.js'),'/* generated by tools/gen-algs.js — do not edit */\nvar ALG_GEN='+JSON.stringify(out)+';\nif(typeof module!=\'undefined\')module.exports=ALG_GEN;\n');
console.error('wrote',out.length,'sets,',out.reduce((a,s)=>a+s.cases.length,0),'algs');
