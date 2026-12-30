// 3x3 cubie model and meet-in-the-middle search shared by the generators (taken from gen-ll.js)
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
module.exports={BASIC,ID,mul,MV,run,key,UP,clean,OPP,seqs,mitm,invAlg,invM,classKey,perms4,parity,OCLL,coKey,coName,cyc};
