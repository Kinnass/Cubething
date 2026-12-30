// Generates more algorithm sets by computer search, so every alg is correct by construction.
// 3x3: full COLL, ELL, Winter Variation, Summer Variation (cubie model, meet-in-the-middle search)
// 2x2: EG-1, EG-2 (breadth-first search over <R,U,F>)
// Run: node --max-old-space-size=6000 tools/gen-ll.js  -> writes web/js/algs-gen3.js
const fs=require('fs'),path=require('path');
const C=require('../web/js/cube.js');
const out=[];
const invM=m=>m.endsWith("'")?m.slice(0,-1):m.endsWith('2')?m:m+"'";
const invAlg=a=>a.split(' ').filter(Boolean).reverse().map(invM).join(' ');

/* ---------- 3x3 cubie model (Kociemba order) ---------- */
// corners URF UFL ULB UBR DFR DLF DBL DRB; edges UR UF UL UB DR DF DL DB FR FL BL BR
const BASIC={
  U:{cp:[3,0,1,2,4,5,6,7],co:[0,0,0,0,0,0,0,0],ep:[3,0,1,2,4,5,6,7,8,9,10,11],eo:[0,0,0,0,0,0,0,0,0,0,0,0]},
  R:{cp:[4,1,2,0,7,5,6,3],co:[2,0,0,1,1,0,0,2],ep:[8,1,2,3,11,5,6,7,4,9,10,0],eo:[0,0,0,0,0,0,0,0,0,0,0,0]},
  F:{cp:[1,5,2,3,0,4,6,7],co:[1,2,0,0,2,1,0,0],ep:[0,9,2,3,4,8,6,7,1,5,10,11],eo:[0,1,0,0,0,1,0,0,1,1,0,0]},
  D:{cp:[0,1,2,3,5,6,7,4],co:[0,0,0,0,0,0,0,0],ep:[0,1,2,3,5,6,7,4,8,9,10,11],eo:[0,0,0,0,0,0,0,0,0,0,0,0]},
  L:{cp:[0,2,6,3,4,1,5,7],co:[0,1,2,0,0,2,1,0],ep:[0,1,10,3,4,5,9,7,8,2,6,11],eo:[0,0,0,0,0,0,0,0,0,0,0,0]},
  B:{cp:[0,1,3,7,4,5,2,6],co:[0,0,1,2,0,0,2,1],ep:[0,1,2,11,4,5,6,10,8,9,3,7],eo:[0,0,0,1,0,0,0,1,0,0,1,1]}};
const ID=()=>({cp:[0,1,2,3,4,5,6,7],co:[0,0,0,0,0,0,0,0],ep:[0,1,2,3,4,5,6,7,8,9,10,11],eo:[0,0,0,0,0,0,0,0,0,0,0,0]});
function mul(a,b){const r=ID();for(let i=0;i<8;i++){r.cp[i]=a.cp[b.cp[i]];r.co[i]=(a.co[b.cp[i]]+b.co[i])%3}
  for(let i=0;i<12;i++){r.ep[i]=a.ep[b.ep[i]];r.eo[i]=(a.eo[b.ep[i]]+b.eo[i])%2}return r}
const MV={};for(const f in BASIC){let p=BASIC[f];MV[f]=p;MV[f+'2']=mul(p,p);MV[f+"'"]=mul(MV[f+'2'],p)}
const run=(s,alg)=>{for(const m of alg.split(' ').filter(Boolean))s=mul(s,MV[m]);return s};
const key=s=>s.cp.join('')+s.co.join('')+s.ep.map(x=>x.toString(16)).join('')+s.eo.join('');
const UP=[ID(),MV.U,MV.U2,MV["U'"]];
/* merge moves on the same face that end up next to each other */
function clean(alg){const o=[];for(const m of alg.split(' ').filter(Boolean)){const q=x=>x.endsWith('2')?2:x.endsWith("'")?3:1;
  if(o.length&&o[o.length-1][0]==m[0]){const t=(q(o.pop())+q(m))%4;if(t)o.push(m[0]+['','',"2","'"][t])}else o.push(m)}return o.join(' ')}
const OPP={U:'D',D:'U',R:'L',L:'R',F:'B',B:'F'};
function seqs(faces,depth,cb){const ms=faces.flatMap(f=>[f,f+'2',f+"'"]);
  const rec=(s,alg,lf,d)=>{cb(s,alg);if(!d)return;for(const m of ms){const f=m[0];if(f==lf||(OPP[f]==lf&&f<lf))continue;rec(mul(s,MV[m]),alg?alg+' '+m:m,f,d-1)}};return ms&&rec}
/* meet in the middle: find short algs taking state s into the goal set.
   proj(x) maps a state to a key that is the same for every goal state times the same moves. goals: left factors to try. */
function mitm(engines,cases,proj,goals){
  const res=cases.map(()=>null);
  for(const E of engines){if(E.missing&&res.every(Boolean))continue;const T=new Map();const t0=Date.now();
    const rec0=seqs(E.faces,E.d1,(s,alg)=>{for(const g of goals){const k=proj(mul(g,s));if(!T.has(k))T.set(k,alg)}});rec0(ID(),'',null,E.d1);
    cases.forEach((c,i)=>{let best=res[i];if(E.missing&&best)return;
      const rec=seqs(E.faces,E.d2,(s,alg)=>{const b=T.get(proj(s));if(b==null)return;const full=clean((alg+' '+invAlg(b)).trim());if(!full)return;
        const len=full.split(' ').length,score=len*10+(full.match(/[LDB]/g)||[]).length*2+(full.match(/F/g)||[]).length;
        if(!best||score<best.score)best={alg:full,len,score}});
      rec(c.s,'',null,E.d2);res[i]=best});
    process.stderr.write(`engine ${E.faces} ${E.d1}+${E.d2}: ${T.size} table, ${((Date.now()-t0)/1000).toFixed(1)}s, found ${res.filter(Boolean).length}/${cases.length}\n`)}
  return res}
const fullKey=key;
const ENG=[{faces:['R','U','F'],d1:7,d2:7},{faces:['R','U','F','L','D'],d1:5,d2:5},{faces:['R','U','F'],d1:7,d2:9,missing:true}];
/* LL case equivalence: U^a * s * U^b */
const classKey=s=>{let ks=[];for(const a of UP)for(const b of UP)ks.push(key(mul(mul(a,s),b)));return ks.sort()[0]};
const perms4=(()=>{const r=[];const p=(a,rest)=>{if(!rest.length)r.push(a);rest.forEach((x,i)=>p(a.concat(x),rest.filter((_,j)=>j!=i)))};p([],[0,1,2,3]);return r})();
const parity=p=>{let c=0;for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++)if(p[i]>p[j])c++;return c%2};
/* names: corner orientation pattern of the top layer, as the OCLL cases */
const OCLL=[['Sune',"R U R' U R U2 R'"],['Antisune',"R U2 R' U' R U' R'"],['H',"R U R' U R U' R' U R U2 R'"],['Pi',"R U2 R2 U' R2 U' R2 U2 R"],['U',"R2 D R' U2 R D' R' U2 R'"],['T',"R U R' U' R' F R F'"],['L',"F R' F' R U R U' R'"]];
const cyc=co=>{const ks=[];for(let r=0;r<4;r++)ks.push([0,1,2,3].map(i=>co[(i+r)%4]).join(''));return ks.sort()[0]};
const coKey=s=>cyc(s.co.slice(0,4));
const coName=new Map();for(const [nm,a] of OCLL)coName.set(coKey(run(ID(),invAlg(a))),nm);

const ONLY2=!!process.env.ONLY2;
/* ---------- COLL: top edges solved, corners any ---------- */
function llCases(gen){const m=new Map(),k0=classKey(ID());for(const s of gen()){if(classKey(s)==k0)continue;const k=classKey(s);if(!m.has(k))m.set(k,{s})}return [...m.values()]}
{
  const cproj=s=>s.cp.join('')+s.co.join('')+'|'+s.ep.map((p,i)=>p<4?'L'+s.eo[i]:p.toString(16)+s.eo[i]).join('');
  const cm=new Map();for(const cp of perms4)for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let c=0;c<3;c++){const co=[a,b,c,(6-a-b-c)%3];if(!co.some(Boolean))continue;
    const s=ID();s.cp=cp.concat([4,5,6,7]);s.co=co.concat([0,0,0,0]);if(parity(cp))s.ep=[1,0,2,3,4,5,6,7,8,9,10,11];
    let ks=[];for(const x of UP)for(const y of UP){const t=mul(mul(x,s),y);ks.push(t.cp.join('')+t.co.join(''))}const k=ks.sort()[0];if(!cm.has(k))cm.set(k,{s})}
  const coll=[...cm.values()];
  console.error('COLL cases',coll.length);
  const sol=mitm(ENG,coll,cproj,UP);
  const groups={};coll.forEach((c,i)=>{if(!sol[i])return;const nm=coName.get(coKey(c.s))||'Other';(groups[nm]=groups[nm]||[]).push(sol[i])});
  const cases=[];for(const [nm] of OCLL)(groups[nm]||[]).sort((a,b)=>a.score-b.score).forEach((c,i)=>cases.push([nm+' '+(i+1),c.alg]));
  if(groups.Other)console.error('unnamed',groups.Other.length);
  out.push({ev:'333',id:'coll',name:'COLL',kind:'ll',color:1,desc:'Corners of the last layer when the edges are already oriented: orients and permutes the corners in one go, then finish with an edge PLL (U, H or Z perm). All cases, computer search.',cases});
  console.error('COLL',cases.length);
}
/* ---------- ELL: corners solved, edges any ---------- */
if(!ONLY2){
  const ell=llCases(function*(){for(const ep of perms4)for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++){const eo=[a,b,c,(a+b+c)%2];
    for(let k=0;k<4;k++){if(k%2!=parity(ep))continue;const s=ID();s.cp=[0,1,2,3].map(i=>(i+k)%4).concat([4,5,6,7]);s.ep=ep.concat([4,5,6,7,8,9,10,11]);s.eo=eo.concat([0,0,0,0,0,0,0,0]);yield s}}});
  console.error('ELL cases',ell.length);
  const sol=mitm(ENG,ell,fullKey,UP);
  const flips=s=>s.eo.slice(0,4).reduce((a,b)=>a+b,0);
  const list=ell.map((c,i)=>({c,r:sol[i]})).filter(x=>x.r).sort((a,b)=>flips(a.c.s)-flips(b.c.s)||a.r.score-b.r.score);
  const cnt={};const cases=list.map(x=>{const f=flips(x.c.s),g=f==0?'Edge permutation':f==2?'Two flipped':'Four flipped';cnt[g]=(cnt[g]||0)+1;return [g+' '+cnt[g],x.r.alg]});
  out.push({ev:'333',id:'ell',name:'ELL',kind:'ll',color:1,desc:'Edges of the last layer when the corners are solved: flips and cycles the top edges (computer search).',cases});
  console.error('ELL',cases.length,'of',ell.length);
}
/* ---------- Winter / Summer variation: insert the last pair and orient the corners ---------- */
if(!ONLY2){
  // goal: F2L solved and every top piece oriented; top pieces are interchangeable
  const proj=s=>s.cp.map((p,i)=>p<4?'L'+s.co[i]:p+''+s.co[i]).join('')+'|'+s.ep.map((p,i)=>p<4?'L'+s.eo[i]:p.toString(16)+s.eo[i]).join('');
  for(const [id,name,ins,desc] of [['wv','Winter Variation',"R U R'",'Last pair paired up above its slot (inserted with R U R′): insert it and orient all top corners at once.'],
                                   ['sv','Summer Variation',"R U' R'",'Last pair split above its slot (inserted with R U′ R′): insert it and orient all top corners at once.']]){
    const cases=[];const seen=new Set();
    for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let c=0;c<3;c++){const co=[a,b,c,(6-a-b-c)%3];if(!co.some(Boolean))continue;
      const t=ID();t.co=co.concat([0,0,0,0]);const s=run(t,invAlg(ins));const k=proj(s);if(seen.has(k))continue;seen.add(k);cases.push({s,co})}
    const sol=mitm(ENG,cases,proj,[ID()]);
    const groups={};cases.forEach((c,i)=>{if(!sol[i])return;const nm=coName.get(cyc(c.co))||'Other';(groups[nm]=groups[nm]||[]).push(sol[i])});
    const L=[];for(const [nm] of OCLL)(groups[nm]||[]).sort((a,b)=>a.score-b.score).forEach((x,i)=>L.push([nm+' '+(i+1),x.alg]));
    out.push({ev:'333',id,name,kind:'f2l',desc:desc+' (computer search)',cases:L});
    console.error(name,L.length,'of',cases.length);
  }
}

/* ---------- 2x2 EG-1 and EG-2 ---------- */
{
  const n=2,sc=C.solvedCube(2);
  const keyOf=k=>k.p.join()+'|'+k.nm.join(),pos={};sc.forEach((k,i)=>pos[keyOf(k)]=i);
  const perm=alg=>{const st=C.solvedCube(2);st.forEach((k,i)=>k.c=i);C.applyMoves(st,2,alg);const p=[];st.forEach(k=>p[k.c]=pos[keyOf(k)]);return p};
  const apply=(s,m)=>{const r=new Array(s.length);for(let i=0;i<s.length;i++)r[m[i]]=s[i];return r};
  const moves=[];for(const f of 'RUF')for(const sfx of ['','2',"'"])moves.push([f+sfx,perm(f+sfx),f]);
  const solved=[...Array(24).keys()],colOf=i=>sc[i].c;
  const seen=new Map([[solved.join(','),'']]);let fr=[[solved,'',null]];
  for(let d=0;d<11;d++){const nx=[];for(const [s,a,lf] of fr)for(const [nm,m,f] of moves){if(f===lf)continue;const t=apply(s,m),k=t.join(',');if(seen.has(k))continue;const na=a?a+' '+nm:nm;seen.set(k,na);nx.push([t,na,f])}fr=nx}
  process.stderr.write('2x2 states '+seen.size+'\n');
  const Dsl=sc.map((k,i)=>k.nm[1]==-1?i:-1).filter(i=>i>=0);// the D-face sticker slots
  // corner slot of a sticker: the cubie position
  const cpos=i=>sc[i].p.join();const Dpos=[...new Set(Dsl.map(cpos))];
  // order the 4 D positions around the D face
  const ang=p=>{const [x,,z]=p.split(',').map(Number);return Math.atan2(z,x)};Dpos.sort((a,b)=>ang(a)-ang(b));
  const pre=[],post=[];for(const a of ['','U','U2',"U'"])for(const d of ['','D','D2',"D'"])pre.push((a+' '+d).trim());
  const PP=pre.map(perm);
  const EG={1:new Map(),2:new Map()};
  for(const [k,scr] of seen){if(!scr)continue;const s=k.split(',').map(Number);
    if(!Dsl.every(j=>colOf(s[j])=='D'))continue;// bottom face all bottom colour
    // which piece sits in each D position
    const q=Dpos.map(p=>{const j=Dsl.find(x=>cpos(x)==p);return Dpos.indexOf(cpos(s[j]))});
    let type=null;for(let r=0;r<4;r++){const wrong=[0,1,2,3].filter(i=>q[i]!=(i+r)%4);if(!wrong.length){type=0;break}if(wrong.length==2&&type==null)type=(wrong[1]-wrong[0])%2?1:2}
    if(!type)continue;
    // case equivalence: U/D turns before and after (colour pattern)
    const P=[];s.forEach((x,j)=>P[x]=j);// the scramble as one move
    const vs=[];for(const A of PP){const s2=apply(apply(solved,A),P);for(const B of PP)vs.push(apply(s2,B).map(colOf).join(''))}
    const ck=vs.sort()[0];
    const solve=invAlg(scr),len=solve.split(' ').length,f=(solve.match(/F/g)||[]).length,cur=EG[type].get(ck);
    if(!cur||len<cur.len||(len==cur.len&&f<cur.f))EG[type].set(ck,{alg:solve,len,f})}
  // name by the top-layer orientation, like CLL
  const OLLN=[['Sune',"R U R' U R U2 R'"],['Antisune',"R U2 R' U' R U' R'"],['H',"R2 U2 R U2 R2"],['Pi',"F R U R' U' R U R' U' F'"],['U',"F R U R' U' F'"],['T',"R U R' U' R' F R F'"],['L',"F R U' R' U' R U R' F'"],['Oriented','']];
  const oriKey=alg=>{const ks=[];for(const a of ['','U','U2',"U'"]){const g=C.netGrid(2,invAlg(alg)+' '+a);ks.push(g.U.flat().map(c=>c=='U'?1:0).join('')+[g.F[0],g.R[0],g.B[0],g.L[0]].map(r=>r.map(c=>c=='U'?1:0).join('')).join(''))}return ks.sort()[0]};
  const oriName=new Map(OLLN.map(([nm,a])=>[a?oriKey(a):'111100000000',nm]));
  for(const t of [1,2]){const groups={};for(const c of EG[t].values()){const nm=oriName.get(oriKey(c.alg))||'Other';(groups[nm]=groups[nm]||[]).push(c)}
    const cases=[];for(const [nm] of OLLN)(groups[nm]||[]).sort((a,b)=>a.len-b.len||a.f-b.f).forEach((c,i)=>cases.push([nm+' '+(i+1),c.alg]));
    if(groups.Other)console.error('EG other',groups.Other.length);
    out.push({ev:'222',id:'eg'+t,name:'EG-'+t,kind:'eg',desc:(t==1?'Bottom layer has an adjacent swap (a bar at the back)':'Bottom layer has a diagonal swap')+': solve the whole cube in one look (computer search, <R,U,F>).',cases});
    console.error('EG-'+t,cases.length)}
  tcll(seen,perm,apply,sc,solved);
}

/* ---------- 2x2 TCLL: one bottom corner (front-left) is twisted ---------- */
function tcll(seen,perm,apply,sc,solved){
  const colOf=i=>sc[i].c,cpos=i=>sc[i].p.map(Math.sign).join();// a corner piece: the signs of its position
  const Dsl=sc.map((k,i)=>k.nm[1]==-1?i:-1).filter(i=>i>=0);
  const FL='-1,-1,1';// the bottom front-left corner position
  const slotAt=(p,ax,sg)=>sc.findIndex((k,i)=>cpos(i)==p&&k.nm[ax]==sg);
  const flD=slotAt(FL,1,-1),flF=slotAt(FL,2,1),flL=slotAt(FL,0,-1);
  const Dpos=[...new Set(Dsl.map(cpos))];const ang=p=>{const [x,,z]=p.split(',').map(Number);return Math.atan2(z,x)};Dpos.sort((a,b)=>ang(a)-ang(b));
  const preU=['','U','U2',"U'"].map(perm),post=[];for(const a of ['','U','U2',"U'"])for(const d of ['','D','D2',"D'"])post.push(perm((a+' '+d).trim()));
  const R={'+':new Map(),'-':new Map()};
  for(const [k,scr] of seen){if(!scr)continue;const s=k.split(',').map(Number);
    if(!Dsl.every(j=>j==flD||colOf(s[j])=='D'))continue;
    const tw=colOf(s[flL])=='D'?'+':colOf(s[flF])=='D'?'-':null;if(!tw)continue;
    const q=Dpos.map(p=>{const j=Dsl.find(x=>cpos(x)==p);return Dpos.indexOf(cpos(s[j]))});
    if(![0,1,2,3].some(r=>q.every((v,i)=>v==(i+r)%4)))continue;// bottom layer in order (up to a D turn)
    const P=[];s.forEach((x,j)=>P[x]=j);const vs=[];for(const A of preU){const s2=apply(apply(solved,A),P);for(const B of post)vs.push(apply(s2,B).map(colOf).join(''))}
    const ck=vs.sort()[0],solve=invAlg(scr),len=solve.split(' ').length,f=(solve.match(/F/g)||[]).length,cur=R[tw].get(ck);
    if(!cur||len<cur.len||(len==cur.len&&f<cur.f))R[tw].set(ck,{alg:solve,len,f})}
  for(const tw of ['+','-']){const L=[...R[tw].values()].sort((a,b)=>a.len-b.len||a.f-b.f);
    out.push({ev:'222',id:tw=='+'?'tcllp':'tcllm',name:'TCLL'+(tw=='+'?'+':'−'),kind:'eg',desc:'The bottom layer is done except its front-left corner, which is twisted '+(tw=='+'?'clockwise (bottom colour facing left)':'counter-clockwise (bottom colour facing front)')+': solve the whole cube in one look (computer search, <R,U,F>).',cases:L.map((c,i)=>['Case '+(i+1),c.alg])});
    console.error('TCLL'+tw,L.length)}
}
if(ONLY2)fs.writeFileSync('/tmp/claude-0/s/242285032665/scratchpad/g2.json',JSON.stringify(out));else fs.writeFileSync(path.join(__dirname,'../web/js/algs-gen3.js'),'/* generated by tools/gen-ll.js — do not edit */\nvar ALG_GEN3='+JSON.stringify(out)+';\nif(typeof module!=\'undefined\')module.exports=ALG_GEN3;\n');
console.error('wrote',out.length,'sets,',out.reduce((a,s)=>a+s.cases.length,0),'algs');
