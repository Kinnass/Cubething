// Generates the advanced alg sets by computer search, so every alg is correct by construction:
//   2x2  TEG-1 / TEG-2 (twisted EG), both twist directions        (breadth-first search, <R,U,F>, optimal)
//   3x3  CMLL (Roux), ZBLS (last slot + edge orientation)          (cubie model, meet in the middle)
//   4x4  OLL parity and PLL parity, every case                      (parity alg + searched 3x3 OLL/PLL)
//   Skewb  Sarah's Advanced (whole L2L)                             (breadth-first search, optimal)
//   Pyraminx  full L4E                                              (breadth-first search, optimal)
//   Square-1  Cubeshape, every shape                                (breadth-first search, fewest slices)
// Run: node --max-old-space-size=8000 tools/gen-adv.js [section ...]  -> web/js/algs-gen7.js
// With section names (teg cmll zbls par4 skewb pyram sq1) only those are redone; the rest is kept from the file.
const fs=require('fs'),path=require('path');
const C=require('../web/js/cube.js'),P=require('../web/js/puzzles.js'),SQ=require('../web/js/sq1.js'),K=require('./cubie.js');
const OUT=path.join(__dirname,'../web/js/algs-gen7.js');
const T0=Date.now(),log=(...a)=>console.error(((Date.now()-T0)/1000).toFixed(0)+'s',...a);
const want=process.argv.slice(2),run=s=>!want.length||want.includes(s);
let out=[];if(want.length&&fs.existsSync(OUT))out=require(OUT);
const put=(sec,sets)=>{out=out.filter(s=>s.sec!=sec).concat(sets.map(s=>({...s,sec})))};
const invM=m=>m.endsWith("'")?m.slice(0,-1):m.endsWith('2')?m:m+"'";
const invAlg=a=>a.split(' ').filter(Boolean).reverse().map(invM).join(' ');
const len=a=>a.split(' ').filter(Boolean).length;
const applyP=(s,m)=>{const r=new Array(s.length);for(let i=0;i<s.length;i++)r[m[i]]=s[i];return r};
const compose=(a,b)=>{const r=new Array(a.length);for(let i=0;i<a.length;i++)r[i]=b[a[i]];return r};
/* breadth-first search from solved; returns Map key -> scramble */
function bfs(solved,moves,maxDepth,keyOf){const seen=new Map([[keyOf(solved),'']]);let fr=[[solved,'',null]];
  for(let d=0;d<maxDepth&&fr.length;d++){const nx=[];for(const [s,a,lf] of fr)for(const [nm,m,f] of moves){if(f===lf)continue;const t=applyP(s,m),k=keyOf(t);if(seen.has(k))continue;const na=a?a+' '+nm:nm;seen.set(k,na);nx.push([t,na,f])}fr=nx}
  log('bfs',seen.size);return seen}

/* ================= 2x2 TEG ================= */
if(run('teg')){
  const sc=C.solvedCube(2),kk=k=>k.p.join()+'|'+k.nm.join(),pos={};sc.forEach((k,i)=>pos[kk(k)]=i);
  const perm=alg=>{const st=C.solvedCube(2);st.forEach((k,i)=>k.c=i);C.applyMoves(st,2,alg);const p=[];st.forEach(k=>p[k.c]=pos[kk(k)]);return p};
  const moves=[];for(const f of 'RUF')for(const x of ['','2',"'"])moves.push([f+x,perm(f+x),f]);
  const solved=[...Array(24).keys()],colOf=i=>sc[i].c,cpos=i=>sc[i].p.map(Math.sign).join();
  const seen=bfs(solved,moves,11,s=>s.join(','));
  const Dsl=sc.map((k,i)=>k.nm[1]==-1?i:-1).filter(i=>i>=0),FL='-1,-1,1';
  const slotAt=(p,ax,sg)=>sc.findIndex((k,i)=>cpos(i)==p&&k.nm[ax]==sg);
  const flD=slotAt(FL,1,-1),flF=slotAt(FL,2,1),flL=slotAt(FL,0,-1);
  const Dpos=[...new Set(Dsl.map(cpos))];const ang=p=>{const [x,,z]=p.split(',').map(Number);return Math.atan2(z,x)};Dpos.sort((a,b)=>ang(a)-ang(b));
  const preU=['','U','U2',"U'"].map(perm),post=[];for(const a of ['','U','U2',"U'"])for(const d of ['','D','D2',"D'"])post.push(perm((a+' '+d).trim()));
  const R={};
  for(const [k,scr] of seen){if(!scr)continue;const s=k.split(',').map(Number);
    if(!Dsl.every(j=>j==flD||colOf(s[j])=='D'))continue;
    const tw=colOf(s[flL])=='D'?'p':colOf(s[flF])=='D'?'m':null;if(!tw)continue;
    const q=Dpos.map(p=>{const j=Dsl.find(x=>cpos(x)==p);return Dpos.indexOf(cpos(s[j]))});
    let type=null;for(let r=0;r<4;r++){const wrong=[0,1,2,3].filter(i=>q[i]!=(i+r)%4);if(!wrong.length){type=0;break}if(wrong.length==2&&type==null)type=(wrong[1]-wrong[0])%2?1:2}
    if(!type)continue;
    const Pm=[];s.forEach((x,j)=>Pm[x]=j);const vs=[];for(const A of preU){const s2=applyP(applyP(solved,A),Pm);for(const B of post)vs.push(applyP(s2,B).map(colOf).join(''))}
    const id=type+tw,ck=vs.sort()[0],solve=invAlg(scr),l=len(solve),f=(solve.match(/F/g)||[]).length;R[id]=R[id]||new Map();const cur=R[id].get(ck);
    if(!cur||l<cur.len||(l==cur.len&&f<cur.f))R[id].set(ck,{alg:solve,len:l,f})}
  const sets=[];
  for(const t of [1,2])for(const tw of ['p','m']){
    // with a twisted bottom corner the top twist does not add up, so the OCLL names do not apply: number the cases
    const cases=[...R[t+tw].values()].sort((a,b)=>a.len-b.len||a.f-b.f).map((c,i)=>['Case '+(i+1),c.alg]);
    sets.push({ev:'222',id:'teg'+t+tw,name:'TEG-'+t+(tw=='p'?'+':'−'),kind:'eg',group:'TEG',gdesc:'Twisted EG: one bottom corner is twisted and the bottom layer has a swap. Every case, optimal <R,U,F> algs.',
      desc:'The bottom layer has '+(t==1?'an adjacent':'a diagonal')+' swap and its front-left corner is twisted '+(tw=='p'?'clockwise (bottom colour facing left)':'counter-clockwise (bottom colour facing front)')+': solve the whole cube in one look (computer search, optimal <R,U,F>).',cases});
    log('TEG-'+t+tw,cases.length)}
  put('teg',sets)}

/* ================= 3x3 CMLL and ZBLS (cubie model) ================= */
const ENG=[{faces:['R','U','F'],d1:7,d2:7},{faces:['R','U','F','L','D'],d1:5,d2:5},{faces:['R','U','F'],d1:7,d2:9,missing:true}];
if(run('cmll')){
  const MSET=new Set([0,1,2,3,5,7]);// UR UF UL UB DF DB: free during CMLL
  const proj=s=>s.cp.join('')+s.co.join('')+'|'+s.ep.map((p,i)=>MSET.has(p)?'M':p.toString(16)+s.eo[i]).join('');
  const ckey=s=>{const ks=[];for(const x of K.UP)for(const y of K.UP){const t=K.mul(K.mul(x,s),y);ks.push(t.cp.join('')+t.co.join(''))}return ks.sort()[0]};
  const k0=ckey(K.ID()),kAdj=ckey(K.run(K.ID(),"R U R' U' R' F R2 U' R' U' R U R' F'"));
  const cm=new Map();for(const cp of K.perms4)for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let c=0;c<3;c++){const co=[a,b,c,(6-a-b-c)%3];
    const s=K.ID();s.cp=cp.concat([4,5,6,7]);s.co=co.concat([0,0,0,0]);if(K.parity(cp))s.ep=[1,0,2,3,4,5,6,7,8,9,10,11];
    const k=ckey(s);if(k==k0)continue;if(!cm.has(k))cm.set(k,{s,adj:k==kAdj})}
  const cases=[...cm.values()];log('CMLL cases',cases.length);
  const sol=K.mitm(ENG,cases,proj,K.UP);
  const groups={};cases.forEach((c,i)=>{if(!sol[i]){log('CMLL missing');return}const nm=K.coName.get(K.coKey(c.s))||(K.coKey(c.s)=='0000'?'O':'Other');(groups[nm]=groups[nm]||[]).push({...sol[i],adj:c.adj})});
  if(groups.O)groups.O.sort((a,b)=>b.adj-a.adj);
  const L=[];for(const nm of ['O','H','Pi','U','T','L','Sune','Antisune','Other'])(groups[nm]||[]).sort((a,b)=>nm=='O'?0:a.len-b.len).forEach((c,i)=>L.push([(nm=='O'?(c.adj?'O Adjacent':'O Diagonal'):nm+' '+(i+1)),c.alg]));
  put('cmll',[{ev:'333',id:'cmll',name:'CMLL',kind:'ll',color:1,desc:'Roux: solve the last-layer corners in one look while keeping both 1x2x3 blocks. The M slice and top edges may move. Computer search.',cases:L}]);log('CMLL',L.length)}
if(run('zbls')){
  // FR slot: corner DFR (4), edge FR (8). LL pieces are anonymous; LL edge orientation counts, LL corner orientation does not.
  const proj=s=>s.cp.map((p,i)=>p<4?'L':p+''+s.co[i]).join('')+'|'+s.ep.map((p,i)=>p<4?'L'+s.eo[i]:p.toString(16)+s.eo[i]).join('');
  const goal=proj(K.ID()),cm=new Map();
  for(const cpos of [0,1,2,3,4])for(let co=0;co<3;co++)for(const epos of [0,1,2,3,8])for(let eo=0;eo<2;eo++)for(let f=0;f<16;f++){
    const s=K.ID();const cl=[0,1,2,3,4].filter(x=>x!=cpos),cp=s.cp.slice();cp[cpos]=4;[0,1,2,3].forEach((p,i)=>cp[cl[i]]=p);s.cp=cp;
    const co2=s.co.slice();co2[cpos]=co;const lc=cl.find(x=>x<4);co2[lc]=(3-co)%3;s.co=co2;
    const el=[0,1,2,3,8].filter(x=>x!=epos),ep=s.ep.slice();ep[epos]=8;[0,1,2,3].forEach((p,i)=>ep[el[i]]=p);
    const eo2=s.eo.slice();eo2[epos]=eo;el.forEach((p,i)=>eo2[p]=(f>>i)&1);if(eo2.reduce((a,b)=>a+b)%2)continue;s.eo=eo2;
    if(K.parity(cp)!=K.parity(ep)){const a=el[0],b=el[1];[ep[a],ep[b]]=[ep[b],ep[a]]}s.ep=ep;
    if(proj(s)==goal)continue;
    const ks=K.UP.map(u=>proj(K.mul(s,u)));if(ks.includes(goal))continue;const k=ks.sort()[0];if(!cm.has(k))cm.set(k,{s,pair:cpos+''+co+epos+eo})}
  const cases=[...cm.values()];log('ZBLS cases',cases.length);
  const sol=K.mitm(ENG,cases,proj,[K.ID()]);
  // name: the pair's case (corner and edge spots after the best AUF), then a letter per edge-orientation variant
  const pairKey=s=>{const ks=K.UP.map(u=>{const t=K.mul(s,u);const ci=t.cp.indexOf(4),ei=t.ep.indexOf(8);return ci+''+t.co[ci]+(ei<10?ei:'x')+t.eo[ei]});return ks.sort()[0]};
  const byPair=new Map();cases.forEach((c,i)=>{if(!sol[i]){log('ZBLS missing');return}const pk=pairKey(c.s);if(!byPair.has(pk))byPair.set(pk,[]);byPair.get(pk).push(sol[i])});
  const order=[...byPair.entries()].sort((a,b)=>Math.min(...a[1].map(x=>x.len))-Math.min(...b[1].map(x=>x.len)));
  const all=[];order.forEach(([pk,L],gi)=>L.sort((a,b)=>a.len-b.len).forEach((c,i)=>all.push(['Pair '+(gi+1)+' · '+String.fromCharCode(97+i),c.alg])));
  const ch=[[1,10],[11,20],[21,30],[31,99]].map(([a,b],k)=>({ev:'333',id:'zbls-'+(k+1),name:`ZBLS: pairs ${a}–${Math.min(b,order.length)}`,kind:'f2l',group:'ZBLS',
    gdesc:'Insert the last F2L pair and orient every edge at the same time, so the last layer is always a ZBLL. Every pair case with every edge-orientation variant.',
    desc:'Last slot (front-right) plus edge orientation. Each pair case is numbered; its letters are the different edge flips. Computer search, shortest <R,U,F> algs.',
    cases:all.filter(([nm])=>{const g=+nm.split(' ')[1];return g>=a&&g<=b})})).filter(s=>s.cases.length);
  put('zbls',ch);log('ZBLS',all.length,'in',order.length,'pairs')}

/* ================= 4x4 OLL and PLL parity ================= */
if(run('par4')){
  const OLLP="2R2 B2 U2 2L U2 2R' U2 2R U2 F2 2R F2 2L' B2 2R2",PLLP="2R2 U2 2R2 Uw2 2R2 Uw2";
  // 3x3 OLL and PLL solutions by search (face turns only, so they act on 4x4 exactly as on the reduced cube)
  const oproj=s=>s.cp.map((p,i)=>p<4?'L'+s.co[i]:p+''+s.co[i]).join('')+'|'+s.ep.map((p,i)=>p<4?'L'+s.eo[i]:p.toString(16)+s.eo[i]).join('');
  const om=new Map();for(let a=0;a<81;a++){const co=[a%3,(a/3|0)%3,(a/9|0)%3,(a/27|0)%3];if((co[0]+co[1]+co[2]+co[3])%3)continue;for(let f=0;f<16;f++){const eo=[0,1,2,3].map(i=>(f>>i)&1);if(eo.reduce((x,y)=>x+y)%2)continue;
    const s=K.ID();s.co=co.concat([0,0,0,0]);s.eo=eo.concat([0,0,0,0,0,0,0,0]);const k=K.UP.map(u=>oproj(K.mul(K.mul(u,s),u))).sort()[0];if(!om.has(k))om.set(k,{s})}}
  const ocases=[...om.values()],osol=K.mitm(ENG.slice(0,2),ocases,oproj,[K.ID()]);log('OLLs',ocases.length,osol.filter(Boolean).length);
  const pm=new Map();for(const cp of K.perms4)for(const ep of K.perms4){if(K.parity(cp)!=K.parity(ep))continue;const s=K.ID();s.cp=cp.concat([4,5,6,7]);s.ep=ep.concat([4,5,6,7,8,9,10,11]);
    const k=K.classKey(s);if(!pm.has(k))pm.set(k,{s})}
  const pcases=[...pm.values()],psol=K.mitm(ENG,pcases,K.key,K.UP);log('PLLs',pcases.length,psol.filter(Boolean).length);
  // 4x4 cases: parity alg, an AUF, then a 3x3 OLL/PLL. Keep the shortest per 4x4 top-layer pattern.
  const AUF=['','U','U2',"U'"];
  function build(par,sols,keyOf){const best=new Map();for(const so of [{alg:''},...sols.filter(Boolean)])for(const a of AUF){const alg=clean4((par+' '+a+' '+so.alg).trim());
      const ks=[];for(const x of AUF)for(const y of AUF)ks.push(keyOf(C.netGrid(4,(x+' '+invAlg4(alg)+' '+y).trim())));const k=ks.sort()[0],l=len(alg),cur=best.get(k);if(!cur||l<cur.l)best.set(k,{alg,l})}
    return [...best.values()].sort((a,b)=>a.l-b.l)}
  const oKey=g=>g.U.flat().map(c=>c=='U'?1:0).join('')+[g.F[0],g.R[0],g.B[0],g.L[0]].map(r=>r.map(c=>c=='U'?1:0).join('')).join('');
  const pKey=g=>['F','R','B','L'].map(f=>g[f][0].join('')).join('|');
  const O=build(OLLP,osol,oKey),Pp=build(PLLP,psol,pKey);
  put('par4',[{ev:'444',id:'par4-oll',name:'OLL parity (all cases)',kind:'lln',n:4,group:'Parity: every case',gdesc:'Every last-layer case that has a parity: one alg per case instead of parity plus a 3x3 alg.',
      desc:'Every orientation case with an odd number of flipped edges. Each alg is the pure dedge flip '+OLLP+' then a searched OLL.',cases:O.map((c,i)=>['OLL parity '+(i+1),c.alg])},
    {ev:'444',id:'par4-pll',name:'PLL parity (all cases)',kind:'lln',n:4,group:'Parity: every case',gdesc:'',
      desc:'Every permutation case with a dedge parity: '+PLLP+' then a searched PLL.',cases:Pp.map((c,i)=>['PLL parity '+(i+1),c.alg])}]);
  log('4x4 OLL parity',O.length,'PLL parity',Pp.length)}
function clean4(alg){const base=m=>m.replace(/['2]+$/,''),q=x=>x.endsWith('2')?2:x.endsWith("'")?3:1,o=[];
  for(const m of alg.split(' ').filter(Boolean)){if(o.length&&base(o[o.length-1])==base(m)){const t=(q(o.pop())+q(m))%4;if(t)o.push(base(m)+['','',"2","'"][t])}else o.push(m)}return o.join(' ')}
function invAlg4(a){return a.split(' ').filter(Boolean).reverse().map(invM).join(' ')}

/* ================= Skewb: Sarah's Advanced (whole L2L) ================= */
if(run('skewb')){
  const G=P.get('skewb'),N=G.st.length,solved=[...Array(N).keys()];
  const pw=(p,q)=>{let r=solved.slice();for(let i=0;i<q;i++)r=compose(r,p);return r};
  const moves=['R','L','B'].flatMap(f=>[[f,G.M[f],f],[f+"'",pw(G.M[f],2),f]]);
  const seen=bfs(solved,moves,12,s=>s.join(','));
  const close=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2])<1e-6;
  const Y=G.st.map(s=>{const r=v=>[v[2],v[1],-v[0]];const p=r(s.p),n=r(s.n);return G.st.findIndex(t=>close(t.p,p)&&close(t.n,n))});
  const Ys=[solved,Y,compose(Y,Y),compose(compose(Y,Y),Y)];
  const colOf=i=>G.st[i].f,isTop=j=>G.st[j].p[1]>0;
  const best=new Map();
  for(const [k,scr] of seen){if(!scr)continue;const s=k.split(',').map(Number);
    if(!s.every((x,j)=>!isTop(j)||colOf(x)==colOf(j)))continue;
    const Pm=[];s.forEach((x,j)=>Pm[x]=j);const vs=[];for(let r=0;r<4;r++)vs.push(applyP(applyP(applyP(solved,Ys[r]),Pm),Ys[(4-r)%4]).map(colOf).join(''));
    const ck=vs.sort()[0],solve=invAlg(scr),l=len(solve),cur=best.get(ck);if(!cur||l<cur.len)best.set(ck,{alg:solve,len:l})}
  const ctrOK=c=>{const s=P.state('skewb',invAlg(c.alg));return G.st.every((x,j)=>!x.k.startsWith('c')||s[j]==x.f)};
  const all=[...best.values()].sort((a,b)=>a.len-b.len),cor=all.filter(ctrOK),ctr=all.filter(c=>!ctrOK(c));
  const sets=[{ev:'skewb',id:'sa-cor',replaces:['sk-ll','sk-ctr'],name:"Sarah's Advanced: corners only",kind:'sk',cases:cor.map((c,i)=>['Corners '+(i+1),c.alg])}];
  const half=Math.ceil(ctr.length/2);[ctr.slice(0,half),ctr.slice(half)].forEach((L,k)=>sets.push({ev:'skewb',id:'sa-'+(k+1),name:"Sarah's Advanced: centres "+(k?'part 2':'part 1'),kind:'sk',cases:L.map((c,i)=>['Case '+(k*half+i+1),c.alg])}));
  sets.forEach(s=>{s.group="Sarah's Advanced";s.gdesc="Whole L2L: with the top layer solved, solve everything else in one look. Every case (up to turning the puzzle), optimal algs.";s.desc='Top layer (centre and four corners) solved; one alg finishes the puzzle. Optimal computer search, R L B moves.'});
  put('skewb',sets);log('skewb L2L',all.length,'(corners only',cor.length+')')}

/* ================= Pyraminx: full L4E ================= */
if(run('pyram')){
  const G=P.get('pyram'),solved=[...Array(G.st.length).keys()];
  const moves=['U','L','R','B'].flatMap(f=>[[f,G.M[f],f],[f+"'",compose(G.M[f],G.M[f]),f]]);
  const tip=j=>G.st[j].k.startsWith('tip'),noTip=solved.filter(j=>!tip(j));
  const seen=bfs(solved,moves,11,s=>noTip.map(j=>s[j]).join(','));
  const isCtr=i=>G.st[i].k.startsWith('ctr'),edge=i=>G.st[i].k.startsWith('e'),keep=k=>k=='eLB'||k=='eRB';
  const best=new Map();
  for(const [k,scr] of seen){if(!scr)continue;const s=solved.slice();noTip.forEach((j,i)=>s[j]=+k.split(',')[i]);
    if(!noTip.every(j=>!(isCtr(j)||edge(j)&&keep(G.st[j].k))||G.st[s[j]].f==G.st[j].f))continue;
    if(noTip.every(j=>G.st[s[j]].f==G.st[j].f))continue;
    const vs=[];for(const a of ['','U',"U'"])for(const b of ['','U',"U'"]){const t=P.state('pyram',(a+' '+scr+' '+b).trim());vs.push(t.map((c,j)=>tip(j)?'-':c).join(''))}
    const ck=vs.sort()[0],solve=invAlg(scr),l=len(solve),cur=best.get(ck);if(!cur||l<cur.len)best.set(ck,{alg:solve,len:l})}
  const all=[...best.values()].sort((a,b)=>a.len-b.len);
  put('pyram',[{ev:'pyram',id:'l4e',name:'L4E (all cases)',kind:'pyr',desc:'Last 4 edges: centres and the two bottom edges solved. Every case, optimal algs (tips ignored).',cases:all.map((c,i)=>['Case '+(i+1),c.alg])}]);
  log('L4E',all.length)}

/* ================= Square-1: cubeshape ================= */
if(run('sq1')){
  const shapeOf=L=>L.map((x,k)=>x%2?(x!=L[(k+11)%12]?'C':'c'):'e').join('');
  const skey=s=>shapeOf(s.t)+'|'+shapeOf(s.b);
  const rotK=str=>{let b=null;for(let r=0;r<12;r++){const x=str.slice(r)+str.slice(0,r);if(!b||x<b)b=x}return b};
  const caseKey=s=>rotK(shapeOf(s.t))+'|'+rotK(shapeOf(s.b));
  const start=SQ.solved(),seen=new Map([[skey(start),'']]);let fr=[[start,'']];const cases=new Map([[caseKey(start),{alg:'',sl:0}]]);
  for(let d=1;d<=8&&fr.length;d++){const nx=[];
    for(const [s,a] of fr)for(let x=-5;x<=6;x++)for(let y=-5;y<=6;y++){const t=SQ.apply(s,`(${x},${y})/`);if(!t)continue;const k=skey(t);if(seen.has(k))continue;
      const na=(a+` (${x},${y})/`).trim();seen.set(k,na);nx.push([t,na]);const ck=caseKey(t);if(!cases.has(ck))cases.set(ck,{alg:na,sl:d})}
    fr=nx;log('sq1 depth',d,'shapes',seen.size,'cases',cases.size)}
  const names={e:'',C:''};
  const L=[...cases.entries()].filter(([,c])=>c.sl).sort((a,b)=>a[1].sl-b[1].sl).map(([k,c])=>{const sol=SQ.invert(c.alg);return [c.sl+' slice'+(c.sl>1?'s':''),sol,c.sl]});
  const cnt={};const named=L.map(([nm,a,sl])=>{cnt[sl]=(cnt[sl]||0)+1;return [`${sl}/ · ${cnt[sl]}`,a,sl]});
  const parts=[[1,3],[4,4],[5,5],[6,9]].map(([a,b])=>named.filter(x=>x[2]>=a&&x[2]<=b));
  put('sq1',parts.map((P,i)=>({ev:'sq1',id:'sq1-cs'+(i+1),name:'Cubeshape: '+(()=>{const a=Math.min(...P.map(x=>x[2])),b=Math.max(...P.map(x=>x[2]));return a==b?a+' slices':a+'–'+b+' slices'})(),kind:'sq1',group:'Cubeshape',
    gdesc:'Every shape, back to a cube in the fewest slices. Pick a part by how many slices the case needs.',desc:'Shapes that need this many slices to reach cube shape. Fewest-slice algs by computer search (the middle layer may end flipped).',
    cases:P.map(([nm,a])=>[nm,a])})).filter(s=>s.cases.length));
  log('sq1 cubeshape',L.length)}

/* ================= Megaminx: full OLL (sticker-position model, meet in the middle over <R,U,F>) ================= */
if(run('minx')){
  const G=P.get('minx'),Up=G.N.U;
  const SUF=[['',1],['2',2],["2'",3],["'",4]],invMx=m=>m.endsWith("2'")?m.slice(0,-1):m.endsWith('2')?m+"'":m.endsWith("'")?m.slice(0,-1):m+"'";
  const pw=(p,q)=>{let r=p.map((_,i)=>i);for(let i=0;i<q;i++)r=compose(r,p);return r};
  const Q={'':1,'2':2,"2'":3,"'":4},cleanMx=alg=>{const o=[];for(const m of alg.split(' ').filter(Boolean)){const f=m.replace(/[2']+$/,''),q=Q[m.slice(f.length)];
    if(o.length&&o[o.length-1][0]==f){const t=(o.pop()[1]+q)%5;if(t)o.push([f,t])}else o.push([f,q])}return o.map(([f,q])=>f+['','','2',"2'","'"][q]).join(' ')};
  const MV=[];for(const f of ['R','U','F'])for(const [x,q] of SUF)MV.push([f+x,Int16Array.from(pw(G.M[f],q)),f]);
  const moved=new Set();for(const [,m] of MV)m.forEach((v,i)=>{if(v!=i)moved.add(i)});
  const pieces={};G.st.forEach((s,i)=>{if(!s.k.startsWith('c'))(pieces[s.k]=pieces[s.k]||[]).push(i)});
  const LLk=Object.keys(pieces).filter(k=>pieces[k].some(i=>G.st[i].f=='U'));
  const F2L=Object.keys(pieces).filter(k=>!LLk.includes(k)&&pieces[k].some(i=>moved.has(i))).map(k=>pieces[k][0]);
  const UST=[...G.st.keys()].filter(i=>G.st[i].f=='U'&&!G.st[i].k.startsWith('c'));
  const TR=F2L.concat(UST),NT=TR.length,NF=F2L.length;// state: where each tracked sticker is now
  const mv=(s,m)=>{const r=new Int16Array(NT);for(let i=0;i<NT;i++)r[i]=m[s[i]];return r};
  const proj=s=>{let k='';for(let i=0;i<NF;i++)k+=s[i]+',';const u=Array.from(s.subarray(NF)).sort((a,b)=>a-b);return k+u.join(',')};
  const ID=Int16Array.from(TR),goal=proj(ID),run2=(s,alg)=>{for(const m of alg.split(' ').filter(Boolean))s=mv(s,Int16Array.from(P.algPerm('minx',m)));return s};
  const UPm=[1,2,3,4].map(q=>Int16Array.from(pw(G.M.U,q)));
  const canon=s=>{let b=proj(s);for(const u of UPm){const k=proj(mv(s,u));if(k<b)b=k}return b};
  // every orientation case: breadth-first over orientation patterns, using LL-only macros
  const MAC=["R U R' U R U2' R'","F R U R' U' F'","R U R' U' R' F R F'","U"];
  const cases=new Map(),seenK=new Set([goal]);let fr=[[ID,'']];
  while(fr.length){const nx=[];for(const [s,a] of fr)for(const m of MAC){const t=run2(s,m),k=proj(t);if(seenK.has(k))continue;seenK.add(k);const na=(a+' '+m).trim();nx.push([t,na]);
    const ck=canon(t);if(ck!=canon(ID)&&!cases.has(ck))cases.set(ck,{s:t})}fr=nx}
  const CS=[...cases.values()];log('minx OLL patterns',seenK.size,'cases',CS.length);
  function seqs(d,start,cb){const rec=(s,alg,lf,dd)=>{cb(s,alg);if(!dd)return;for(const [nm,m,f] of MV){if(f===lf)continue;rec(mv(s,m),alg?alg+' '+nm:nm,f,dd-1)}};rec(start,'',null,d)}
  const res=CS.map(()=>null);
  for(const [d1,d2,only] of [[6,6,false],[7,6,true],[7,7,true]]){if(only&&res.every(Boolean))break;const T=new Map();seqs(d1,ID,(s,alg)=>{const k=proj(s);if(!T.has(k))T.set(k,alg)});const t0=Date.now();
    CS.forEach((c,i)=>{if(only&&res[i])return;let best=res[i];seqs(d2,c.s,(s,alg)=>{const b=T.get(proj(s));if(b==null)return;
      const full=cleanMx((alg+' '+b.split(' ').filter(Boolean).reverse().map(invMx).join(' ')).trim());if(!full)return;const l=len(full),sc=l*10+(full.match(/F/g)||[]).length;if(!best||sc<best.sc)best={alg:full,len:l,sc}});res[i]=best});
    log(`minx ${d1}+${d2}: table ${T.size}, ${((Date.now()-t0)/1000).toFixed(0)}s, found ${res.filter(Boolean).length}/${CS.length}`)}
  // name by how many edges and corners are already oriented
  const ori=c=>{const fl=UST.filter((u,i)=>G.st[c.s[NF+i]]&&G.st[c.s[NF+i]].f=='U');const e=fl.filter(i=>G.st[i].k.startsWith('e')).length;return e};
  const L=CS.map((c,i)=>({...res[i],e:ori(c)})).filter(x=>x.alg).sort((a,b)=>b.e-a.e||a.len-b.len);
  const miss=CS.length-L.length;if(miss)log('minx OLL missing',miss);
  const chunk=Math.ceil(L.length/4),sets=[];for(let k=0;k*chunk<L.length;k++)sets.push({ev:'minx',id:'mxoll-'+(k+1),name:'OLL: cases '+(k*chunk+1)+'–'+Math.min(L.length,(k+1)*chunk),kind:'minx',group:'Megaminx OLL',
    gdesc:'Every megaminx last-layer orientation case in one look (1-look OLL). Computer search over R, U and F.',desc:'Orient the whole last layer in one alg. Cases with more edges already oriented come first. Computer search, shortest <R,U,F> algs.',
    cases:L.slice(k*chunk,(k+1)*chunk).map((c,i)=>['OLL '+(k*chunk+i+1),c.alg])});
  put('minx',sets);log('minx OLL',L.length)}

out=out.filter(s=>s.cases&&s.cases.length);
fs.writeFileSync(OUT,'/* generated by tools/gen-adv.js — do not edit */\nvar ALG_GEN7='+JSON.stringify(out)+';\nif(typeof module!=\'undefined\')module.exports=ALG_GEN7;\n');
log('wrote',out.length,'sets,',out.reduce((a,s)=>a+s.cases.length,0),'algs');
