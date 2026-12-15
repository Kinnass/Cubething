// Generates the advanced alg sets by computer search, so every alg is correct by construction:
//   2x2  TEG-1 / TEG-2 (twisted EG), both twist directions        (breadth-first search, <R,U,F>, optimal)
//   3x3  CMLL (Roux), ZBLS (last slot + edge orientation)          (cubie model, meet in the middle)
//   4x4  OLL parity and PLL parity, every case                      (parity alg + searched 3x3 OLL/PLL)
//   Skewb  Sarah's Advanced (whole L2L)                             (breadth-first search, optimal)
//   Pyraminx  full L4E                                              (breadth-first search, optimal)
//   Square-1  Cubeshape, every shape                                (breadth-first search, fewest slices)
// Also: OH OLL/PLL, 6x6 parity, Megaminx PLL, FTO last layer, Clock formulas.
// Run: node --max-old-space-size=12000 tools/gen-adv.js [section ...]  -> web/js/algs-gen7.js
// With section names (teg cmll zbls par4 par6 skewb pyram sq1 minx mxpll oh fto clock) only those are redone; the rest is kept from the file.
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
if(run('par4')||run('par6')){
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
  function build(n,par,sols,keyOf){const best=new Map();for(const so of [{alg:''},...sols.filter(Boolean)])for(const a of AUF){const alg=clean4((par+' '+a+' '+so.alg).trim());
      const ks=[];for(const x of AUF)for(const y of AUF)ks.push(keyOf(C.netGrid(n,(x+' '+invAlg4(alg)+' '+y).trim())));const k=ks.sort()[0],l=len(alg),cur=best.get(k);if(!cur||l<cur.l)best.set(k,{alg,l})}
    return [...best.values()].sort((a,b)=>a.l-b.l)}
  const oKey=g=>g.U.flat().map(c=>c=='U'?1:0).join('')+[g.F[0],g.R[0],g.B[0],g.L[0]].map(r=>r.map(c=>c=='U'?1:0).join('')).join('');
  const pKey=g=>['F','R','B','L'].map(f=>g[f][0].join('')).join('|');
  const OLLP=k=>"kR2 B2 U2 kL U2 kR' U2 kR U2 F2 kR F2 kL' B2 kR2".replace(/k/g,k),PLLP=(k,w)=>`${k}R2 U2 ${k}R2 ${w}2 ${k}R2 ${w}2`;
  const G='Parity: every case',GD='Every last-layer case that has a parity: one alg per case instead of parity plus a 3x3 alg.';
  for(const [n,ev,orbits] of [[4,'444',[[2,'Uw','']]],[6,'666',[[0,'3Uw','']]]]){if(!run('par'+n))continue;const sets=[];
    for(const [k,w,tag] of orbits){// 6x6: both inner slices together (3Rw R'), so whole tredges flip or swap
      const oa=n==6?"3Rw2 R2 B2 U2 3Lw L' U2 3Rw' R U2 3Rw R' U2 F2 3Rw R' F2 3Lw' L B2 3Rw2 R2":OLLP(k),pa=n==6?"3Rw2 R2 U2 3Rw2 R2 3Uw2 3Rw2 R2 3Uw2":PLLP(k,w);
      const O=build(n,oa,osol,oKey),Pp=build(n,pa,psol,pKey),id='';
      sets.push({ev,id:'par'+n+'-oll'+id,name:'OLL parity'+tag,kind:'lln',n,group:G,gdesc:GD,desc:'Every orientation case with an odd number of flipped '+(n==4?'edges':'tredges')+'. Each alg is the pure flip '+oa+' then a searched OLL.',cases:O.map((c,i)=>['OLL parity '+(i+1),c.alg])},
        {ev,id:'par'+n+'-pll'+id,name:'PLL parity'+tag,kind:'lln',n,group:G,gdesc:GD,desc:'Every permutation case with a parity'+''+': '+pa+' then a searched PLL.',cases:Pp.map((c,i)=>['PLL parity '+(i+1),c.alg])});
      log(n+'x'+n+' orbit',k,'OLL parity',O.length,'PLL parity',Pp.length)}
    put('par'+n,sets)}}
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

/* ================= OH: full OLL and PLL, one-handed friendly (R U first, then F and D) ================= */
if(run('oh')){
  const ohScore=a=>len(a)*10+(a.match(/F/g)||[]).length*12+(a.match(/D/g)||[]).length*8+(a.match(/[LB]/g)||[]).length*40;
  const OHE=[{faces:['R','U'],d1:9,d2:9},{faces:['R','U','F'],d1:7,d2:7},{faces:['R','U','D'],d1:6,d2:6},{faces:['R','U','F','D'],d1:5,d2:5},{faces:['R','U','F'],d1:7,d2:9},{faces:['R','U','F','L','D'],d1:5,d2:6}];
  function solveAll(cases,proj,goals){const best=cases.map(()=>null);
    for(const E of OHE){const todo=cases.map((c,i)=>i).filter(i=>E.d2<9||!best[i]);if(!todo.length)continue;
      const r=K.mitm([E],todo.map(i=>cases[i]),proj,goals);
      todo.forEach((ci,j)=>{const x=r[j];if(x&&(!best[ci]||ohScore(x.alg)<ohScore(best[ci].alg)))best[ci]={alg:x.alg,len:x.len}})}
    return best}
  const AUF=['','U','U2',"U'"];
  const oPat=alg=>AUF.map(a=>{const g=C.netGrid(3,(alg+' '+a).trim());return g.U.flat().map(c=>c=='U'?1:0).join('')+[g.F[0],g.R[0],g.B[0],g.L[0]].map(r=>r.map(c=>c=='U'?1:0).join('')).join('')}).sort()[0];
  const pPat=alg=>{const ks=[];for(const a of AUF)for(const b of AUF){const g=C.netGrid(3,(a+' '+alg+' '+b).trim());if(g.U.flat().some(c=>c!='U'))return null;
    // relative colours: each side's top row as offsets from its centre
    const F='FRBL';ks.push(F.split('').map(f=>g[f][0].map(c=>(F.indexOf(c)-F.indexOf(f)+4)%4).join('')).join('|'))}return ks.sort()[0]};
  const oName=new Map(Object.entries(C.OLL).map(([k,a])=>[oPat(C.invert?C.invert(a):invAlg(a)),k]));
  const pName=new Map(Object.entries(C.PLL).map(([k,a])=>[pPat(C.invert?C.invert(a):invAlg(a)),k]));
  // OLL cases
  const oproj=s=>s.cp.map((p,i)=>p<4?'L'+s.co[i]:p+''+s.co[i]).join('')+'|'+s.ep.map((p,i)=>p<4?'L'+s.eo[i]:p.toString(16)+s.eo[i]).join('');
  const om=new Map();for(let a=0;a<81;a++){const co=[a%3,(a/3|0)%3,(a/9|0)%3,(a/27|0)%3];if((co[0]+co[1]+co[2]+co[3])%3)continue;for(let f=0;f<16;f++){const eo=[0,1,2,3].map(i=>(f>>i)&1);if(eo.reduce((x,y)=>x+y)%2)continue;
    const s=K.ID();s.co=co.concat([0,0,0,0]);s.eo=eo.concat([0,0,0,0,0,0,0,0]);const k=K.UP.map(u=>oproj(K.mul(K.mul(u,s),u))).sort()[0];if(k==oproj(K.ID()))continue;if(!om.has(k))om.set(k,{s})}}
  const oc=[...om.values()],os=solveAll(oc,oproj,[K.ID()]);
  const OL=oc.map((c,i)=>({alg:os[i].alg,nm:oName.get(oPat(invAlg(os[i].alg)))})).sort((a,b)=>(+a.nm||99)-(+b.nm||99));
  log('OH OLL',OL.length,'named',OL.filter(x=>x.nm).length);
  const pm=new Map();for(const cp of K.perms4)for(const ep of K.perms4){if(K.parity(cp)!=K.parity(ep))continue;const s=K.ID();s.cp=cp.concat([4,5,6,7]);s.ep=ep.concat([4,5,6,7,8,9,10,11]);
    const k=K.classKey(s);if(k==K.classKey(K.ID()))continue;if(!pm.has(k))pm.set(k,{s})}
  const pc=[...pm.values()],ps=solveAll(pc,K.key,K.UP);
  const PO=Object.keys(C.PLL);const PL=pc.map((c,i)=>({alg:ps[i].alg,nm:pName.get(pPat(invAlg(ps[i].alg)))})).sort((a,b)=>PO.indexOf(a.nm)-PO.indexOf(b.nm));
  log('OH PLL',PL.length,'named',PL.filter(x=>x.nm).length);
  put('oh',[{ev:'333oh',id:'oh-oll',name:'OH OLL (all 57)',kind:'ll',desc:'Every OLL with one-handed algs: R and U first, then F and D; no L or B where it can be avoided. Computer search.',cases:OL.map(x=>[x.nm?'OLL '+x.nm:'OLL',x.alg])},
    {ev:'333oh',id:'oh-pll2',name:'OH PLL (all 21)',kind:'pll',desc:'Every PLL with one-handed algs: R and U first, then F and D. Computer search.',cases:PL.map(x=>[x.nm?x.nm+' perm':'PLL',x.alg])}])}

/* ================= Megaminx: full PLL ================= */
// 1) collect last-layer-only algs: two <R,U,F> sequences that agree on everything but the last layer combine into one (up to 15 moves)
// 2) every PLL class not reached that way gets the shortest join of two of them with a U turn between
if(run('mxpll')){
  const G=P.get('minx');
  const SUF=[['',1],['2',2],["2'",3],["'",4]],invMx=m=>m.endsWith("2'")?m.slice(0,-1):m.endsWith('2')?m+"'":m.endsWith("'")?m.slice(0,-1):m+"'",invA=a=>a.split(' ').filter(Boolean).reverse().map(invMx).join(' ');
  const Q={'':1,'2':2,"2'":3,"'":4},cleanMx=alg=>{const o=[];for(const m of alg.split(' ').filter(Boolean)){const f=m.replace(/[2']+$/,''),q=Q[m.slice(f.length)];
    if(o.length&&o[o.length-1][0]==f){const t=(o.pop()[1]+q)%5;if(t)o.push([f,t])}else o.push([f,q])}return o.map(([f,q])=>f+['','',"2","2'","'"][q]).join(' ')};
  const pw=(p,q)=>{let r=p.map((_,i)=>i);for(let i=0;i<q;i++)r=compose(r,p);return r};
  const MV=[];for(const f of ['R','U','F'])for(const [x,q] of SUF)MV.push([f+x,Int16Array.from(pw(G.M[f],q)),f]);const MP={};MV.forEach(([n,m])=>MP[n]=m);
  const moved=new Set();for(const [,m] of MV)m.forEach((v,i)=>{if(v!=i)moved.add(i)});
  const pieces={};G.st.forEach((s,i)=>{if(!s.k.startsWith('c'))(pieces[s.k]=pieces[s.k]||[]).push(i)});
  const LLk=Object.keys(pieces).filter(k=>pieces[k].some(i=>G.st[i].f=='U'));
  const F2L=Object.keys(pieces).filter(k=>!LLk.includes(k)&&pieces[k].some(i=>moved.has(i))).map(k=>pieces[k][0]);
  const UST=[...G.st.keys()].filter(i=>G.st[i].f=='U'&&!G.st[i].k.startsWith('c'));
  const TR=F2L.concat(UST),NT=TR.length,NF=F2L.length;
  const mv=(s,m)=>{const r=new Int16Array(NT);for(let i=0;i<NT;i++)r[i]=m[s[i]];return r};
  const proj=s=>{let k='';for(let i=0;i<NF;i++)k+=s[i]+',';const u=Array.from(s.subarray(NF)).sort((a,b)=>a-b);return k+u.join(',')};
  const ID=Int16Array.from(TR),runA=alg=>{let s=ID;for(const m of alg.split(' ').filter(Boolean))s=mv(s,MP[m]);return s};
  const uIdx=new Map(UST.map((u,i)=>[u,i]));
  // sigma[i] = index of the U sticker whose spot U-sticker i ends on
  const sigOf=s=>Array.from(s.subarray(NF),p=>uIdx.get(p));
  const Uq=[0,1,2,3,4].map(q=>UST.map(u=>uIdx.get(pw(G.M.U,q)[u])));
  const cmp=(a,b)=>a.map(x=>b[x]);// a then b
  const ckey=sg=>{let best=null;for(const A of Uq)for(const B of Uq){const k=cmp(cmp(A,sg),B).join(',');if(best==null||k<best)best=k}return best};
  const idKey=ckey(UST.map((_,i)=>i));
  const found=new Map();// class -> {alg,len,sg}
  const consider=alg=>{alg=cleanMx(alg);if(!alg)return;const s=runA(alg);if(proj(s)!=proj(ID))return;const sg=sigOf(s),k=ckey(sg);if(k==idKey)return;const l=len(alg),cur=found.get(k);if(!cur||l<cur.len)found.set(k,{alg,len:l,sg})};
  function seqs(d,cb){const rec=(s,alg,lf,dd)=>{cb(s,alg);if(!dd)return;for(const [nm,m,f] of MV){if(f===lf)continue;rec(mv(s,m),alg?alg+' '+nm:nm,f,dd-1)}};rec(ID,'',null,d)}
  const T=new Map();seqs(7,(s,alg)=>{const k=proj(s),o=T.get(k);if(o==null)T.set(k,alg);else consider(alg+' '+invA(o))});
  log('mxpll table',T.size,'classes',found.size);
  // all PLL classes: corner and edge permutations, both even
  const all=new Set();{const ci=UST.map((u,i)=>i).filter(i=>G.st[UST[i]].k.startsWith('k')),ei=UST.map((u,i)=>i).filter(i=>!G.st[UST[i]].k.startsWith('k'));
    const perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms(a.slice(0,i).concat(a.slice(i+1))).map(p=>[x].concat(p)));
    const par=p=>{let c=0;for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++)if(p[i]>p[j])c++;return c%2};
    const CP=perms([0,1,2,3,4]).filter(p=>!par(p)),EP=CP;
    for(const a of CP)for(const b of EP){const sg=new Array(10);a.forEach((x,i)=>sg[ci[i]]=ci[x]);b.forEach((x,i)=>sg[ei[i]]=ei[x]);const k=ckey(sg);if(k!=idKey)all.add(k)}}
  log('mxpll classes total',all.size);
  if(found.size<all.size){T.clear();// one more move on one side: 8 + 7
    const T7=new Map();seqs(7,(s,alg)=>{const k=proj(s);if(!T7.has(k))T7.set(k,alg)});
    seqs(8,(s,alg)=>{if(alg.split(' ').length<8)return;const o=T7.get(proj(s));if(o!=null)consider(alg+' '+invA(o))});log('mxpll after 8+7',found.size)}
  // joins of two algs with a U turn between
  const base=[...found.values()];const Ualg=['','U','U2',"U2'","U'"];
  for(let round=0;round<2&&found.size<all.size;round++){const cur=[...found.values()];
    for(const a of cur)for(const b of base)for(let q=0;q<5;q++){const sg=cmp(cmp(a.sg,Uq[q]),b.sg),k=ckey(sg);if(k==idKey||!all.has(k))continue;const l=a.len+b.len+(q?1:0),c=found.get(k);
      if(!c||l<c.len)found.set(k,{alg:null,parts:[a,q,b],len:l,sg})}
    for(const [k,v] of found)if(!v.alg){const [a,q,b]=v.parts;v.alg=cleanMx(a.alg+' '+Ualg[q]+' '+b.alg);v.len=len(v.alg)}
    log('mxpll after joins',found.size,'/',all.size)}
  for(const [k,v] of found)if(!all.has(k))found.delete(k);
  const L=[...found.values()].filter(v=>{const s=runA(v.alg);return proj(s)==proj(ID)}).sort((a,b)=>a.len-b.len);
  if(L.length<all.size)log('mxpll MISSING',all.size-L.length);
  const chunk=Math.ceil(L.length/3),sets=[];for(let k=0;k*chunk<L.length;k++)sets.push({ev:'minx',id:'mxpll-'+(k+1),name:'PLL: cases '+(k*chunk+1)+'–'+Math.min(L.length,(k+1)*chunk),kind:'minx',group:'Megaminx PLL',
    gdesc:'Every megaminx last-layer permutation case in one look (1-look PLL). Computer search over R, U and F; shortest first.',desc:'Permute the whole last layer in one alg. Up to 15 moves the algs are found directly; longer cases join two of those with a U turn between.',
    cases:L.slice(k*chunk,(k+1)*chunk).map((c,i)=>['PLL '+(k*chunk+i+1),c.alg])});
  put('mxpll',sets);log('minx PLL',L.length,'max',Math.max(...L.map(x=>x.len)))}

/* ================= FTO: last layer in one look ================= */
// Everything solved except the pieces one U turn moves (3 corners, 3 edges, 9 centres).
// 1) pure last-layer algs: two sequences of up to 6 moves that agree outside the layer combine into one alg (up to 12 moves)
// 2) every reachable layer state gets its shortest product of those algs and U turns (so every case is covered)
if(run('fto')){
  const F=P.get('fto'),st=F.st,N=st.length;
  const MV=[];for(const f of F.axes)for(const x of ['',"'"])MV.push([f+x,Int8Array.from(P.algPerm('fto',f+x)),f]);
  const Um=P.algPerm('fto','U'),L=new Set(st.map((s,i)=>Um[i]!=i?i:-1).filter(i=>i>=0));
  const cmp=(a,b)=>{const r=new Int8Array(N);for(let i=0;i<N;i++)r[i]=b[a[i]];return r};
  const inv=m=>m.endsWith("'")?m.slice(0,-1):m+"'";
  const clean=alg=>{const o=[];for(const m of alg){const f=m.replace("'",''),q=m.endsWith("'")?2:1;if(o.length&&o[o.length-1][0]==f){o[o.length-1][1]=(o[o.length-1][1]+q)%3;if(!o[o.length-1][1])o.pop()}else o.push([f,q])}return o.map(([f,q])=>q==1?f:f+"'")};
  const out_=[...Array(N).keys()].filter(i=>!L.has(i));
  const buckets=new Map(),pures=new Map();
  const add=(seq,p)=>{const k=out_.map(i=>p[i]).join(',');const o=buckets.get(k);if(!o){buckets.set(k,seq);return}
    const a=clean(seq.concat(o.slice().reverse().map(inv)));if(!a.length)return;const g=Int8Array.from(P.algPerm('fto',a.join(' ')));const ck=g.join();const c=pures.get(ck);if(!c||c.a.length>a.length)pures.set(ck,{a,g})};
  let fr=[[[],Int8Array.from({length:N},(_,i)=>i)]];add([],fr[0][1]);
  for(let d=1;d<=6;d++){const nf=[];for(const [s,p] of fr)for(const [m,mp,f] of MV){const l=s[s.length-1];if(l&&l.replace("'",'')==f)continue;const q=cmp(p,mp),e=[s.concat(m),q];if(d<6)nf.push(e);add(e[0],q)}fr=nf}
  buckets.clear();log('fto pure algs',pures.size);
  const col=p=>{const r=new Array(N);for(let i=0;i<N;i++)r[p[i]]=st[i].f;return r.join(',')};
  const gens=[['U',Int8Array.from(Um)],["U'",Int8Array.from(P.algPerm('fto',"U'"))],...[...pures.values()].map(x=>[x.a.join(' '),x.g])];
  // shortest product reaching each layer state (Dijkstra by move count); the state's alg is the inverse of that path
  const id=Int8Array.from({length:N},(_,i)=>i),dist=new Map([[col(id),{p:id,path:[],l:0}]]);let changed=true;
  while(changed){changed=false;for(const [k,v] of [...dist])for(const [n,g] of gens){const r=cmp(v.p,g),kk=col(r),l=v.l+n.split(' ').length,c=dist.get(kk);
      if(!c||l<c.l){dist.set(kk,{p:r,path:v.path.concat(n),l});changed=true}}}
  log('fto layer states',dist.size);
  const Upre=['','U',"U'"].map(a=>a?Int8Array.from(P.algPerm('fto',a)):id);
  const ckey=p=>{let b=null;for(const A of Upre)for(const B of Upre){const k=col(cmp(cmp(A,p),B));if(b==null||k<b)b=k}return b};
  const classes=new Map(),k0=ckey(id),Uname=['','U',"U'"],Uinv=['',"U'",'U'];
  const wrong=p=>{const cc=col(p).split(','),bad={k:0,e:0,c:0};for(let i=0;i<N;i++)if(cc[i]!=st[i].f)bad[st[i].k]++;return bad};
  for(const [k,v] of dist){const ck=ckey(v.p);if(ck==k0)continue;const A=v.path.join(' ').split(' ').reverse().map(inv);
    // show the case turned so that as little as possible looks unsolved: state U^a X U^b is solved by U^-b, alg, U^-a
    let best=null;for(let a=0;a<3;a++)for(let b=0;b<3;b++){const Y=cmp(cmp(Upre[a],v.p),Upre[b]),w=wrong(Y),n=w.k+w.e+w.c;
      const alg=clean([Uinv[b],...A,Uinv[a]].filter(Boolean)).join(' ');if(!best||n<best.n||n==best.n&&len(alg)<best.len)best={n,w,alg,len:len(alg)}}
    const c=classes.get(ck);if(!c||best.len<c.len||best.len==c.len&&best.n<c.n)classes.set(ck,{alg:best.alg,len:best.len,n:best.n,type:best.w.k||best.w.e?(best.w.c?'mixed':'ce'):'ctr'})}
  const all=[...classes.values()].sort((a,b)=>a.len-b.len);log('fto cases',all.length,all.filter(x=>x.type=='ce').length,all.filter(x=>x.type=='ctr').length,'max',Math.max(...all.map(x=>x.len)));
  const parts=[['ctr','Centres only','The corners and edges of the layer are solved; only centres move.'],['ce','Corners & edges','The layer centres are solved; corners and edges are not.'],['mixed','Everything','Corners, edges and centres all need solving.']];
  const sets=[];for(const [t,nm,d] of parts){const Lx=all.filter(x=>x.type==t);const ch=Math.ceil(Lx.length/Math.ceil(Lx.length/90));
    for(let k=0;k*ch<Lx.length;k++)sets.push({ev:'fto',id:'ftoll-'+t+(k+1),name:nm+(Lx.length>ch?' '+(k+1):''),kind:'fto',group:'FTO last layer',
      gdesc:'Everything solved except the pieces one U turn moves (3 corners, 3 edges, 9 centres): every case, one alg each.',
      desc:d+' Every case. Computer search: algs up to 12 moves found directly, longer ones are the shortest join of those.',
      cases:Lx.slice(k*ch,(k+1)*ch).map((x,i)=>[nm.split(' ')[0]+' '+(k*ch+i+1),x.alg])})}
  put('fto',sets)}

/* ================= Clock: a formula for every move ================= */
// Solve in a fixed pin order; each move's amount is a short sum of the dials you can see at that moment.
if(run('clock')){
  const CK=require('../web/js/clock.js');
  const ORDER=['U','R','D','L','ALL','y2','UR','DR','DL','UL','U','R','D','L','ALL'];
  const NM=['UL','U','UR','L','C','R','DL','D','DR'],PIN={U:'UL+UR',R:'UR+DR',D:'DL+DR',L:'UL+DL',ALL:'all four',UR:'UR',DR:'DR',DL:'DL',UL:'UL'};
  const tok=(m,a)=>m=='y2'?'y2':m+Math.abs(a)+(a>=0?'+':'-');
  const S=[];for(let k=0;k<200;k++){const x=ORDER.map(m=>m=='y2'?0:Math.floor(Math.random()*12)-5);S.push({x,scr:ORDER.map((m,i)=>tok(m,x[i])).join(' ')})}
  const cases=[],FM=[];let step=0;
  for(let m=0;m<ORDER.length;m++){if(ORDER[m]=='y2'){cases.push([++step+'. Flip','Turn the clock over (y2). From here on, "front" is the side you now look at.']);continue}
    const data=S.map(({x,scr})=>{const pre=ORDER.slice(0,m).map((mm,i)=>tok(mm,-x[i])).join(' ');const st=CK.apply(CK.solved(),(scr+' y2 '+pre).trim());return {d:st.f.concat(st.b),a:((-x[m])%12+12)%12}});
    let best=null;
    outer:for(let sz=1;sz<=4;sz++){const rec=(st0,arr)=>{if(best)return;if(arr.length==sz){if(data.every(({d,a})=>((arr.reduce((s,[j,w])=>s+w*d[j],0))%12+12)%12==a))best=arr;return}
        for(let j=st0;j<18;j++)for(const w of [1,-1])rec(j+1,arr.concat([[j,w]]))};rec(0,[]);if(best)break}
    if(!best)throw new Error('clock: no formula for step '+m);FM[m]=best;
    const pos=best.filter(([,w])=>w>0).map(([j])=>(j<9?NM[j]:'back '+NM[j-9])),neg=best.filter(([,w])=>w<0).map(([j])=>(j<9?NM[j]:'back '+NM[j-9]));
    const f=pos.length?pos.join(' + ')+(neg.length?' − '+neg.join(' − '):''):'−'+neg.join(' − ');
    const what=best.length==2&&pos.length==1?` (this makes ${neg[0]} show the same time as ${pos[0]})`:best.length==1&&neg.length==1?` (this sets ${neg[0]} to 12)`:'';
    cases.push([++step+'. '+ORDER[m]+' — pins '+PIN[ORDER[m]]+' up',`Turn the front ${f} hours clockwise${what}.`])}
  // check: the formulas solve random states
  for(let k=0;k<500;k++){const x=ORDER.map(m=>m=='y2'?0:Math.floor(Math.random()*12));let st=CK.apply(CK.solved(),ORDER.map((m,i)=>tok(m,x[i])).join(' ')+' y2');
    ORDER.forEach((mm,i)=>{if(mm=='y2'){st=CK.apply(st,'y2');return}const d=st.f.concat(st.b),a=((FM[i].reduce((s,[j,w])=>s+w*d[j],0))%12+12)%12;st=CK.apply(st,tok(mm,a))});
    if(!CK.isSolved(st))throw new Error('clock formula check failed')}
  cases.unshift(['How to read this','Dial names are as you look at a side: UL U UR / L C R / DL D DR, and "back X" is a dial on the other side. A dial\'s value is the hour it shows, with 12 counting as 0. Work out each turn from the dials at that moment, modulo 12 (−3 is 9 clockwise).']);
  put('clock',[{ev:'clock',id:'clock-formula',name:'Formula solve (every move)',kind:'text',desc:'A complete solve in 14 moves: for every pin setting, the exact number of hours to turn, read off the dials. Found and checked by computer.',cases}]);log('clock formulas',cases.length)}

out=out.filter(s=>s.cases&&s.cases.length);
fs.writeFileSync(OUT,'/* generated by tools/gen-adv.js — do not edit */\nvar ALG_GEN7='+JSON.stringify(out)+';\nif(typeof module!=\'undefined\')module.exports=ALG_GEN7;\n');
log('wrote',out.length,'sets,',out.reduce((a,s)=>a+s.cases.length,0),'algs');
