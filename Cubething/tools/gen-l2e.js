// Last-two-edges (L2E) on 4x4 to 7x7, every case, one wing orbit at a time. Correct by construction:
// - a case: every edge paired except the wings of one orbit in the front-left and front-right edges, which are mixed up
// - the goal: every edge paired and every centre solved (corners and the 3x3 edge positions may change, as in a real L2E)
// - search: meet in the middle with a key that ignores which edge is which (so every paired cube has the same key)
// - the diagram setup is a 3x3 move sequence plus the inverse alg, so it shows the clean case
// Run: node --max-old-space-size=12000 tools/gen-l2e.js [n ...]  -> web/js/algs-gen8.js
const fs=require('fs'),path=require('path');
const C=require('../web/js/cube.js'),K=require('./cubie.js');
const OUT=path.join(__dirname,'../web/js/algs-gen8.js');
const T0=Date.now(),log=(...a)=>console.error(((Date.now()-T0)/1000).toFixed(0)+'s',...a);
const want=process.argv.slice(2).map(Number);
let out=[];if(want.length&&fs.existsSync(OUT))out=require(OUT).filter(s=>!want.includes(s.n));
const invM=m=>m.endsWith("'")?m.slice(0,-1):m.endsWith('2')?m:m+"'";
const invA=a=>a.split(' ').filter(Boolean).reverse().map(invM).join(' ');
const base=m=>m.replace(/['2]+$/,'');
function clean(alg){const q=x=>x.endsWith('2')?2:x.endsWith("'")?3:1,o=[];
  for(const m of alg.split(' ').filter(Boolean)){if(o.length&&base(o[o.length-1])==base(m)){const t=(q(o.pop())+q(m))%4;if(t)o.push(base(m)+['','',"2","'"][t])}else o.push(m)}return o.join(' ')}
const len=a=>a.split(' ').filter(Boolean).length;
const axis=m=>'UDRLFB'.indexOf(m.replace(/^\d/,'')[0])>>1;

for(const n of [4,5,6,7]){if(want.length&&!want.includes(n))continue;
  const sc=C.solvedCube(n),S=sc.length,h=n-1,sk=k=>k.p.join()+'|'+k.nm.join(),pos={};sc.forEach((k,i)=>pos[sk(k)]=i);
  const permOf=alg=>{const st=C.solvedCube(n);st.forEach((k,i)=>k.c=i);C.applyMoves(st,n,alg);const p=new Int16Array(S);st.forEach(k=>p[k.c]=pos[sk(k)]);return p};
  const cub=i=>sc[i].p.map(v=>Math.abs(v)==n?Math.sign(v)*h:v);
  // sticker info: type, edge id, index along the edge, side
  const info=sc.map((k,i)=>{const q=cub(i),b=q.map(v=>Math.abs(v)==h);const nb=b.filter(Boolean).length;
    if(nb==3)return {t:'k'};if(nb==1)return {t:'c',col:k.c};
    const ax=[0,1,2].filter(j=>b[j]),free=[0,1,2].find(j=>!b[j]);const e=ax.map(j=>j+''+(q[j]>0?'+':'-')).join('');
    // index along the edge, measured in a right-handed direction (side 0 normal x side 1 normal), so that
    // i* (i on side 0, h-i on side 1) is the same however the edge is placed
    const s0=Math.sign(q[ax[0]]),s1=Math.sign(q[ax[1]]),eps=(ax[0]==0&&ax[1]==2)?-1:1,dir=s0*s1*eps;
    const ii=(q[free]*dir+h)/2,sd=k.nm.findIndex(v=>v!=0)==ax[0]?0:1;
    return {t:'e',e,i:ii,s:sd,is:sd?h-ii:ii}});
  const EDGES=[...new Set(info.filter(x=>x.t=='e').map(x=>x.e))].sort();
  const EPOS=[...Array(S).keys()].filter(i=>info[i].t=='e').sort((a,b)=>EDGES.indexOf(info[a].e)-EDGES.indexOf(info[b].e)||info[a].i-info[b].i||info[a].s-info[b].s);
  const CPOS=[...Array(S).keys()].filter(i=>info[i].t=='c'),KPOS=[...Array(S).keys()].filter(i=>info[i].t=='k');
  // key: centre colours, then edge labels with edge names and flips canonicalised by first appearance
  const mv=(s,m)=>{const r=new Int16Array(S);for(let i=0;i<S;i++)r[i]=m[s[i]];return r};
  const runA0=(s,alg)=>{for(const m of alg.split(' ').filter(Boolean))s=mv(s,permOf(m));return s};
  function key(s){const at=new Int16Array(S);for(let i=0;i<S;i++)at[s[i]]=i;
    let k='';for(const p of CPOS)k+=info[at[p]].col;k+='|';
    const id=new Map();for(const p of EPOS){const L=info[at[p]],P=info[p];let m=id.get(L.e);
      if(!m){m={n:id.size,b:L.s^P.s};id.set(L.e,m)}
      k+=m.n.toString(36)+L.is.toString(36)+(L.s^P.s^m.b)+','}
    return k}
  const PM={},getP=m=>PM[m]||(PM[m]=permOf(m));
  const ID=Int16Array.from({length:S},(_,i)=>i),K0=key(ID);
  for(const t of ["F'",'R','U2','2U','R U F']){const kk=key(runA0(ID,t));if(kk!=K0)log('KEY NOT INVARIANT',t)}

  const runA=(s,alg)=>{for(const m of alg.split(' ').filter(Boolean))s=mv(s,getP(m));return s};
  // 3x3-level key (corners and one sticker of each paired edge), for the diagram setups
  const E1=EPOS.filter(p=>info[p].i==1);
  const key3=s=>{const at=new Int16Array(S);for(let i=0;i<S;i++)at[s[i]]=i;let k='';for(const p of KPOS)k+=sc[at[p]].c;for(const p of E1)k+=sc[at[p]].c;return k};
  const OUTER=['U','D','R','L','F','B'].flatMap(f=>[f,f+'2',f+"'"]);
  function seqs(moves,d,start,cb){const rec=(s,alg,last,dd)=>{cb(s,alg);if(!dd)return;for(const m of moves){if(last){const a=axis(m),b=axis(last);if(base(m)==base(last)||(a==b&&m<last))continue}
    rec(mv(s,getP(m)),alg?alg+' '+m:m,m,dd-1)}};rec(start,'',null,d)}
  const T3=new Map();seqs(OUTER,5,ID,(s,alg)=>{const k=key3(s);if(!T3.has(k))T3.set(k,alg)});log(n+'x'+n,'3x3 table',T3.size);

  // the reduced 3x3 of a paired cube, in the cubie model (Kociemba order), and a deeper 3x3 search for it
  const AX={U:[1,1],D:[1,-1],R:[0,1],L:[0,-1],F:[2,1],B:[2,-1]};
  const CN=['URF','UFL','ULB','UBR','DFR','DLF','DBL','DRB'],EN=['UR','UF','UL','UB','DR','DF','DL','DB','FR','FL','BL','BR'];
  const stickerAt=(faces,face,i0)=>{// big-cube sticker on 'face' of the cubie at the corner/edge given by faces
    const q=[0,0,0];for(const f of faces){const [a,sg]=AX[f];q[a]=sg*h}
    return [...Array(S).keys()].find(j=>{if(sc[j].c!=face&&false)return false;const nm=sc[j].nm,[a,sg]=AX[face];if(nm[a]!=sg)return false;const c=cub(j);
      return [0,1,2].every(x=>q[x]?c[x]==q[x]:faces.length==3||c[x]==-h+2*i0)})};
  const CS=CN.map(nm=>nm.split('').map(f=>stickerAt(nm.split(''),f,1))),ES=EN.map(nm=>nm.split('').map(f=>stickerAt(nm.split(''),f,1)));
  const toCubie=g=>{const at=new Int16Array(S);for(let j=0;j<S;j++)at[g[j]]=j;const col=j=>sc[at[j]].c;const s=K.ID();
    CS.forEach((st,i)=>{const cs=st.map(col);const o=cs.findIndex(c=>c=='U'||c=='D');const t=[0,1,2].map(r=>cs[(o+r)%3]).join('');s.cp[i]=CN.findIndex(n=>n==t);s.co[i]=o});
    ES.forEach((st,i)=>{const cs=st.map(col).join('');let j=EN.indexOf(cs),o=0;if(j<0){j=EN.indexOf(cs[1]+cs[0]);o=1}s.ep[i]=j;s.eo[i]=o});return s};
  for(const t of ["R U F D L","D R F' U R' F D'"]){const a=K.key(toCubie(runA(ID,t))),b=K.key(K.run(K.ID(),t));if(a!=b)throw new Error('cubie map wrong '+t+' '+a+' '+b)}
  const ENG3=[{faces:['U','D','R','L','F','B'],d1:5,d2:6}];
  const solveC=g=>{const r=K.mitm(ENG3,[{s:K.mul(K.ID(),toCubie(g))}],K.key,[K.ID()])[0];return r?invA(r.alg):null};
  function solve3(g,d=5){let best=null;seqs(OUTER,d,g,(s,alg)=>{const y=T3.get(key3(s));if(y==null)return;const G=clean(y+' '+invA(alg));if(!best||len(G)<len(best))best=G});return best}
  const sets=[];
  // reduced-cube parities on even cubes (pure): a 3x3 state with these can only be set up with them
  const PP=n==4?"2R2 U2 2R2 Uw2 2R2 Uw2":n==6?"3Rw2 R2 U2 3Rw2 R2 3Uw2 3Rw2 R2 3Uw2":'',OP=n==4?"2R2 B2 U2 2L U2 2R' U2 2R U2 F2 2R F2 2L' B2 2R2":n==6?"3Rw2 R2 B2 U2 3Lw L' U2 3Rw' R U2 3Rw R' U2 F2 3Rw R' F2 3Lw' L B2 3Rw2 R2":'';
  // a short outer sequence that brings each edge position to UF (Kociemba edge order)
  const MOVER={};{let fr=[[K.ID(),'']];MOVER[1]='';for(let d=0;d<3;d++){const nx=[];for(const [st,a] of fr)for(const m of OUTER){const t=K.mul(st,K.MV[m]),p=t.ep[1];const na=(a+' '+m).trim();if(MOVER[p]==null)MOVER[p]=na;nx.push([t,na])}fr=nx}}
  for(let k=1;k<=Math.floor((n-2)/2)+(n%2?0:0)&&k<=(n%2?(n-3)/2:(n-2)/2);k++){
    const sl=(k+1)+'',moves=[...OUTER,...['U','D'].flatMap(f=>[sl+f,sl+f+'2',sl+f+"'"])];
    // the four wings of this orbit in the FL and FR edges
    const isW=i=>{const x=info[i];return x.t=='e'&&(x.e=='0-2+'||x.e=='0+2+')&&(x.i==k||x.i==h-k)};
    const W=[...new Set([...Array(S).keys()].filter(isW).map(i=>cub(i).join()))];
    const stk=w=>[...Array(S).keys()].filter(i=>info[i].t=='e'&&cub(i).join()==w).sort((a,b)=>info[a].s-info[b].s);
    // which sticker of piece a lands on which sticker of spot b: search the moves
    const where=(a,b)=>{const A=stk(a),B=stk(b);let fr=[[A[0],A[1]]],seen=new Set([A.join()]);const all=[...OUTER,...['U','D','R','L','F','B'].flatMap(f=>[sl+f,sl+f+"'"])];
      while(fr.length){const nx=[];for(const [x,y] of fr){if(x==B[0]&&y==B[1])return [[A[0],B[0]],[A[1],B[1]]];if(x==B[1]&&y==B[0])return [[A[0],B[1]],[A[1],B[0]]];
        for(const m of all){const p=getP(m),q=[p[x],p[y]],kk=q.join();if(!seen.has(kk)){seen.add(kk);nx.push(q)}}}fr=nx}throw new Error('no route')};
    const perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms(a.slice(0,i).concat(a.slice(i+1))).map(p=>[x].concat(p)));
    const F2=getP('F2'),cls=new Map();
    for(const pm of perms([0,1,2,3])){const s=ID.slice();W.forEach((w,j)=>{for(const [a,b] of where(w,W[pm[j]]))s[a]=b});
      const kk=[key(s),key(mv(s,F2))].sort()[0];if(kk==K0||key(s)==K0||key(mv(s,F2))==K0)continue;if(!cls.has(kk))cls.set(kk,{s,pm})}
    const cases=[...cls.values()];log(n+'x'+n,'orbit',k,'cases',cases.length);
    // meet in the middle: table of sequences from the paired cube, keyed without edge names
    const res=cases.map(()=>null),ALTS=[];
    const ENG=process.env.QUICK?[[moves,3,3]]:[[moves,4,4],[['R','U','F',sl+'U',sl+'D'].flatMap(f=>[f,f+'2',f+"'"]),5,5]];
    const ENGT=[];for(const [mvs,d1,d2] of ENG){if(res.every(Boolean))break;const T=new Map();seqs(mvs,d1,ID,(s,alg)=>{const kk=key(s);if(!T.has(kk))T.set(kk,alg)});ENGT.push({mvs,d2,T});
      cases.forEach((c,i)=>{seqs(mvs,d2,c.s,(s,alg)=>{const y=T.get(key(s));if(y==null)return;const a=clean(alg+' '+invA(y));if(!a)return;
        const sc_=len(a)*10+(a.match(/\d/g)||[]).length;const al=ALTS[i]||(ALTS[i]=new Map());if(al.size<60)al.set(a,sc_);if(!res[i]||sc_<res[i].sc)res[i]={alg:a,sc:sc_}})});
      log(n+'x'+n,'orbit',k,`engine ${d1}+${d2}: table ${T.size}, found ${res.filter(Boolean).length}/${cases.length}`)}
    // still unsolved (the parity cases): a pure wing swap first
    const PAR=`${sl}R2 B2 U2 ${sl}L U2 ${sl}R' U2 ${sl}R U2 F2 ${sl}R F2 ${sl}L' B2 ${sl}R2`;
    if(!res.every(Boolean)&&!process.env.NOPAR){const Qs=[];
      for(const a of ['',...OUTER])for(const b of ['',...OUTER]){const S_=clean(a+' '+b),X=clean(S_+' '+PAR+' '+invA(S_)),s=runA(ID,X);
        // must only touch this orbit's FL/FR wings (centres by colour)
        let ok=true;for(let i=0;i<S&&ok;i++)if(s[i]!=i){if(info[i].t=='c'){if(info[s[i]].col!=info[i].col)ok=false}else if(!isW(i))ok=false}if(ok)Qs.push(X)}
      if(!Qs.length)throw new Error('no parity alg for '+n+' orbit '+k);log('parity algs',Qs.length,Qs[0]);
      const T=new Map();seqs(moves,4,ID,(s,alg)=>{const kk=key(s);if(!T.has(kk))T.set(kk,alg)});
      for(const Q of Qs){if(res.every(Boolean))break;cases.forEach((c,i)=>{if(res[i])return;const c2=runA(c.s,Q);if(key(c2)==K0){res[i]={alg:Q,sc:0,par:1};return}
        seqs(moves,4,c2,(s,alg)=>{const y=T.get(key(s));if(y==null)return;const a=clean(Q+' '+alg+' '+invA(y));const sc_=len(a);if(!res[i]||sc_<res[i].sc)res[i]={alg:a,sc:sc_,par:1}})})}
      // compose: a known alg (after an outer setup) that turns this case into another solved case
      for(let pass=0;pass<3&&!res.every(Boolean);pass++){const known=new Map();cases.forEach((c,i)=>{if(res[i]&&!known.has(key(c.s)))known.set(key(c.s),res[i].alg)});
        const algs=[...new Set(res.filter(Boolean).map(r=>r.alg))];
        cases.forEach((c,i)=>{if(res[i])return;for(const X of ['',...OUTER])for(const A of algs){const s1=runA(c.s,X?X+' '+A:A);
          for(const Y of ['',...OUTER]){const s2=Y?mv(s1,getP(Y)):s1,kk=key(s2);const z=kk==K0?'':known.get(kk);if(z==null)continue;
            const a=clean([X,A,Y,z].join(' '));const sc_=len(a);if(!res[i]||sc_<res[i].sc)res[i]={alg:a,sc:sc_}}}});
        log('compose pass',pass,res.filter(Boolean).length,'/',cases.length)}
      // two wing swaps (both edges flipped against each other, and the like)
      if(!res.every(Boolean))for(const Q1 of Qs)for(const Q2 of Qs){if(res.every(Boolean))break;cases.forEach((c,i)=>{if(res[i])return;const c2=runA(runA(c.s,Q1),Q2);
        seqs(moves,4,c2,(s,alg)=>{const y=T.get(key(s));if(y==null)return;const a=clean(Q1+' '+Q2+' '+alg+' '+invA(y));const sc_=len(a);if(!res[i]||sc_<res[i].sc)res[i]={alg:a,sc:sc_,par:1}})})}
      // a wing swap, then the deeper tables
      for(const E of ENGT.slice(1))for(const Q of Qs){if(res.every(Boolean))break;cases.forEach((c,i)=>{if(res[i])return;const c2=runA(c.s,Q);
        seqs(E.mvs,E.d2,c2,(s,alg)=>{const y=E.T.get(key(s));if(y==null)return;const a=clean(Q+' '+alg+' '+invA(y));const sc_=len(a);if(!res[i]||sc_<res[i].sc)res[i]={alg:a,sc:sc_,par:1}})})}
      log(n+'x'+n,'orbit',k,'with parity',res.filter(Boolean).length,'/',cases.length)}
    if(!res.every(Boolean)){cases.forEach((c,i)=>{if(!res[i])log('UNSOLVED pm',c.pm.join(),'W',W.join(' | '))});throw new Error('unsolved L2E cases')}
    // check, and the diagram setup: the 3x3 state the alg leaves, solved back by outer turns
    const setupG=(c,alg,deep)=>{const g=runA(c.s,alg);if(key(g)!=K0)throw new Error('bad alg');const d3=deep?5:4;let G=solve3(g,d3);
      if(G==null){const x=toCubie(g),odd=x.eo.reduce((a,b)=>a+b)%2,pm=K.parity(x.cp)!=K.parity(x.ep);
        const Xs=odd&&OP?[8,9,0,1,2,3,4,5,6,7,10,11].map(p=>clean(MOVER[p]+' '+OP+' '+invA(MOVER[p]))):[''];
        const Ys=pm&&PP?['',...OUTER].map(a=>clean(a+' '+PP+' '+invA(a))):[''];
        const combos=[];for(const X of Xs)for(const Y of Ys)combos.push(clean(X+' '+Y));
        for(const XX of combos){const G2=solve3(XX?runA(g,invA(XX)):g,d3);if(G2!=null){G=clean(G2+' '+XX);break}}
        if(G==null&&deep)for(const XX of combos.slice(0,4)){const G2=solveC(XX?runA(g,invA(XX)):g);if(G2!=null){G=clean(G2+' '+XX);break}}}
      return G};
    // classic short L2E algs, as more choices for a clean diagram
    const CL=[];for(const X of ['U2','D2','U','D',"U'","D'"])for(const M of ['R2 F2','R2 B2','L2 F2','L2 B2','F2 R2','F2 L2','B2 R2','B2 L2',"R F' U R' F","L F' D L' F","R' F R F'"]){const sx=sl+X;CL.push(clean(sx+' '+M+' '+invA(sx)+' '+invA(M)+' '+sx));CL.push(clean(sx+' '+M+' '+invA(sx)))}
    const L=cases.map((c,i)=>{for(const a of CL)if(key(runA(c.s,a))==K0){const al=ALTS[i]||(ALTS[i]=new Map());if(!al.has(a))al.set(a,len(a)*10)}
      let G=setupG(c,res[i].alg,true);
      // no clean setup for this alg: another alg as short (or one move longer) may leave a simpler 3x3
      if(G==null&&ALTS[i]){const best=res[i].sc;for(const [a,sc_] of [...ALTS[i]].sort((x,y)=>x[1]-y[1])){if(sc_>best+30||a==res[i].alg)continue;const G2=setupG(c,a,false);if(G2!=null){res[i]={alg:a,sc:sc_,par:res[i].par};G=G2;break}}}
      if(G==null){log('no clean setup for',res[i].alg);return {alg:res[i].alg,su:null,len:len(res[i].alg),par:!!res[i].par||/R2 B2 U2/.test(res[i].alg)}}
      const su=clean(G+' '+invA(res[i].alg));const chk=runA(ID,su);// the setup must give the clean case (same colours)
      const col=s=>{const at=new Int16Array(S);for(let j=0;j<S;j++)at[s[j]]=j;return Array.from(at,j=>sc[j].c).join('')};if(col(chk)!=col(c.s)){const a=col(chk),b=col(c.s);const d=[];for(let j=0;j<S;j++)if(a[j]!=b[j])d.push(info[j].t+sc[j].c+sc[j].p.join('/'));console.error('MISMATCH',res[i].alg,'| G',G,'|',d.join(' '));throw new Error('setup mismatch')}
      return {alg:res[i].alg,su,len:len(res[i].alg),par:!!res[i].par||/R2 B2 U2/.test(res[i].alg)}}).sort((a,b)=>a.par-b.par||a.len-b.len);
    const orb=n<6?'':k==1?' (outer wings)':' (inner wings)';
    sets.push({ev:n+''+n+''+n,id:'l2e'+n+'-'+k,name:'L2E'+orb+': every case',kind:'pair',n,group:'L2E: every case',
      gdesc:'Last two edges: every way the wings of the front-left and front-right edges can be mixed up, with one alg each.',
      desc:'All edges paired except the '+(n<6?'':k==1?'outer ':'inner ')+'wings of the front-left and front-right edges. Each alg pairs them and keeps the centres (the rest of the cube may move, as in any L2E). Computer search; parity cases start with a wing swap.',
      cases:L.map((c,i)=>c.su?[(c.par?'Parity ':'Case ')+(i+1),c.alg,c.su]:[(c.par?'Parity ':'Case ')+(i+1),c.alg])});
    log(n+'x'+n,'orbit',k,'done',L.length,'max',Math.max(...L.map(x=>x.len)))}
  out=out.concat(sets)}
out.sort((a,b)=>a.n-b.n);
// names: parity cases are the ones that start with a wing swap; shortest first within each kind
for(const st of out){const isP=c=>/R2 B2 U2/.test(c[1]);st.cases.sort((a,b)=>isP(a)-isP(b)||len(a[1])-len(b[1]));st.cases.forEach((c,i)=>c[0]=(isP(c)?'Parity ':'Case ')+(i+1))}
fs.writeFileSync(OUT,'/* generated by tools/gen-l2e.js — do not edit */\nvar ALG_GEN8='+JSON.stringify(out)+';\nif(typeof module!=\'undefined\')module.exports=ALG_GEN8;\n');
log('wrote',out.length,'sets,',out.reduce((a,s)=>a+s.cases.length,0),'algs');
