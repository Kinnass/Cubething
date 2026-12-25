// Generates ZBLL and OLLCP by computer search (every alg correct by construction).
// Fast cubie model on typed arrays, meet in the middle over <R,U,F>: an 8-move table and an 8-move search
// (up to 16 moves), deeper for the few cases that need it.
// Run: node --max-old-space-size=8000 tools/gen-zbll.js  -> writes web/js/algs-gen4.js (takes a while)
const fs=require('fs'),path=require('path');
const C=require('../web/js/cube.js');
const T0=Date.now(),log=(...a)=>console.error(((Date.now()-T0)/1000).toFixed(0)+'s',...a);
/* ---------- cubie model: [cp0..7, co0..7, ep0..11, eo0..11] ---------- */
const BASIC={
  U:[[3,0,1,2,4,5,6,7],[0,0,0,0,0,0,0,0],[3,0,1,2,4,5,6,7,8,9,10,11],[0,0,0,0,0,0,0,0,0,0,0,0]],
  R:[[4,1,2,0,7,5,6,3],[2,0,0,1,1,0,0,2],[8,1,2,3,11,5,6,7,4,9,10,0],[0,0,0,0,0,0,0,0,0,0,0,0]],
  F:[[1,5,2,3,0,4,6,7],[1,2,0,0,2,1,0,0],[0,9,2,3,4,8,6,7,1,5,10,11],[0,1,0,0,0,1,0,0,1,1,0,0]],
  D:[[0,1,2,3,5,6,7,4],[0,0,0,0,0,0,0,0],[0,1,2,3,5,6,7,4,8,9,10,11],[0,0,0,0,0,0,0,0,0,0,0,0]],
  L:[[0,2,6,3,4,1,5,7],[0,1,2,0,0,2,1,0],[0,1,10,3,4,5,9,7,8,2,6,11],[0,0,0,0,0,0,0,0,0,0,0,0]],
  B:[[0,1,3,7,4,5,2,6],[0,0,1,2,0,0,2,1],[0,1,2,11,4,5,6,10,8,9,3,7],[0,0,0,1,0,0,0,1,0,0,1,1]]};
const N=40;
const pack=([cp,co,ep,eo])=>Int8Array.from([...cp,...co,...ep,...eo]);
const ID=pack([[0,1,2,3,4,5,6,7],[0,0,0,0,0,0,0,0],[0,1,2,3,4,5,6,7,8,9,10,11],[0,0,0,0,0,0,0,0,0,0,0,0]]);
function mulInto(r,a,b){for(let i=0;i<8;i++){const j=b[i];r[i]=a[j];const o=a[8+j]+b[8+i];r[8+i]=o>=3?o-3:o}
  for(let i=0;i<12;i++){const j=b[16+i];r[16+i]=a[16+j];r[28+i]=(a[28+j]+b[28+i])&1}return r}
const mul=(a,b)=>mulInto(new Int8Array(N),a,b);
const MV={};for(const f in BASIC){const p=pack(BASIC[f]);MV[f]=p;MV[f+'2']=mul(p,p);MV[f+"'"]=mul(MV[f+'2'],p)}
const run=(s,alg)=>{for(const m of alg.split(' ').filter(Boolean))s=mul(s,MV[m]);return s};
function hash(s){let h1=0x811c9dc5|0,h2=17;for(let i=0;i<N;i++){h1=Math.imul(h1^(s[i]+3),16777619);h2=(h2*31+s[i]+3)&0x1fffff}return (h1>>>0)*2097152+h2}
const invM=m=>m.endsWith("'")?m.slice(0,-1):m.endsWith('2')?m:m+"'";
const invAlg=a=>a.split(' ').filter(Boolean).reverse().map(invM).join(' ');
function clean(alg){const o=[];for(const m of alg.split(' ').filter(Boolean)){const q=x=>x.endsWith('2')?2:x.endsWith("'")?3:1;
  if(o.length&&o[o.length-1][0]==m[0]){const t=(q(o.pop())+q(m))%4;if(t)o.push(m[0]+['','',"2","'"][t])}else o.push(m)}return o.join(' ')}
const UP=[ID,MV.U,MV.U2,MV["U'"]];
/* ---------- search over <R,U,F> ---------- */
const MOVES=['R','R2',"R'",'U','U2',"U'",'F','F2',"F'"],MP=MOVES.map(m=>MV[m]),FACE=MOVES.map(m=>m[0]);
const decode=c=>{const o=[];while(c>0){o.unshift(MOVES[c%10-1]);c=Math.floor(c/10)}return o.join(' ')};
function dfs(root,depth,visit){const buf=[root];for(let d=1;d<=depth;d++)buf.push(new Int8Array(N));
  const rec=(d,code,lf)=>{visit(buf[d],code,d);if(d==depth)return;for(let m=0;m<9;m++){if(FACE[m]===lf)continue;mulInto(buf[d+1],buf[d],MP[m]);rec(d+1,code*10+m+1,FACE[m])}};rec(0,0,null)}
/* table: key(proj(g*B)) -> shortest B (as a code) */
function table(depth,proj,goals){const T=new Map();
  for(const g of goals)dfs(g,depth,(s,code)=>{const k=proj(s),v=T.get(k);if(v===undefined||v>code)T.set(k,code)});
  log('table',depth,T.size);return T}
function solve(T,s,depth,proj,best){
  dfs(s,depth,(x,code)=>{const b=T.get(proj(x));if(b===undefined)return;const alg=clean((decode(code)+' '+invAlg(decode(b))).trim());if(!alg)return;
    const len=alg.split(' ').length,score=len*10+(alg.match(/F/g)||[]).length;if(!best.v||score<best.v.score)best.v={alg,len,score}});return best.v}
/* ---------- cases ---------- */
const perms4=(()=>{const r=[];const p=(a,rest)=>{if(!rest.length)r.push(a);rest.forEach((x,i)=>p(a.concat(x),rest.filter((_,j)=>j!=i)))};p([],[0,1,2,3]);return r})();
const parity=p=>{let c=0;for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++)if(p[i]>p[j])c++;return c%2};
const mk=(cp,co,ep,eo)=>pack([cp.concat([4,5,6,7]),co.concat([0,0,0,0]),ep.concat([4,5,6,7,8,9,10,11]),eo.concat([0,0,0,0,0,0,0,0])]);
const cos=[];for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let c=0;c<3;c++)cos.push([a,b,c,(6-a-b-c)%3]);
const eos=[];for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++)eos.push([a,b,c,(a+b+c)%2]);
const fullProj=hash;
// OLLCP goal: corners solved (up to AUF), edges oriented, top edges interchangeable
const cpProj=s=>{const t=new Int8Array(N);t.set(s);for(let i=0;i<12;i++)if(t[16+i]<4)t[16+i]=0;return hash(t)};
function classes(states,keyOf){const m=new Map();for(const s of states){let ks=[];for(const a of UP)for(const b of UP)ks.push(keyOf(mul(mul(a,s),b)));const k=ks.sort()[0];if(!m.has(k))m.set(k,s)}return [...m.values()]}
const strKey=s=>Array.from(s).join(',');
const ocKey=s=>{const t=new Int8Array(N);t.set(s);for(let i=0;i<12;i++)if(t[16+i]<4)t[16+i]=0;return strKey(t)};
const cyc=co=>{const ks=[];for(let r=0;r<4;r++)ks.push([0,1,2,3].map(i=>co[(i+r)%4]).join(''));return ks.sort()[0]};
const OCLL=[['Sune',"R U R' U R U2 R'"],['Antisune',"R U2 R' U' R U' R'"],['H',"R U R' U R U' R' U R U2 R'"],['Pi',"R U2 R2 U' R2 U' R2 U2 R"],['U',"R2 D R' U2 R D' R' U2 R'"],['T',"R U R' U' R' F R F'"],['L',"F R' F' R U R U' R'"]];
const coName=new Map(OCLL.map(([nm,a])=>[cyc(Array.from(run(ID,invAlg(a)).slice(8,12))),nm]));

const zb=[];for(const cp of perms4)for(const co of cos){if(!co.some(Boolean))continue;for(const ep of perms4){if(parity(ep)!=parity(cp))continue;zb.push(mk(cp,co,ep,[0,0,0,0]))}}
const ZB=classes(zb,strKey);log('ZBLL cases',ZB.length);
const oc=[];for(const cp of perms4)for(const co of cos)for(const eo of eos){if(!eo.some(Boolean))continue;oc.push(mk(cp,co,parity(cp)?[1,0,2,3]:[0,1,2,3],eo))}
const OC=classes(oc,ocKey);log('OLLCP cases',OC.length);

const D1=8;
function solveAll(list,proj,name){const T=table(D1,proj,UP);const res=[];let i=0;
  for(const s of list){const best={v:null};solve(T,s,8,proj,best);res.push(best.v);if(++i%25==0)log(name,i,'/',list.length,'missing',res.filter(x=>!x).length)}
  const miss=res.map((r,j)=>r?-1:j).filter(j=>j>=0);log(name,'missing after 16:',miss.length);
  for(const j of miss){const best={v:null};solve(T,list[j],9,proj,best);if(!best.v)solve(T,list[j],10,proj,best);res[j]=best.v;log(name,'deep case',j,best.v&&best.v.len)}
  return res}
const out=[];
{
  const sol=solveAll(ZB,fullProj,'ZBLL');
  const groups={};ZB.forEach((s,i)=>{if(!sol[i])return;const nm=coName.get(cyc(Array.from(s.slice(8,12))))||'Other';(groups[nm]=groups[nm]||[]).push(sol[i])});
  for(const [nm] of OCLL){const L=(groups[nm]||[]).sort((a,b)=>a.score-b.score);
    out.push({ev:'333',id:'zbll-'+nm.toLowerCase(),name:'ZBLL '+nm,kind:'ll',color:1,desc:`The whole last layer in one alg when the edges are oriented: the ${L.length} ZBLL cases with ${nm} corners (computer search, <R,U,F>).`,cases:L.map((c,i)=>[nm+' '+(i+1),c.alg])})}
  log('ZBLL done',Object.values(groups).reduce((a,g)=>a+g.length,0));
}
{
  const sol=solveAll(OC,cpProj,'OLLCP');
  // name by OLL number: match the orientation pattern of each case with the OLL algs in cube.js
  const oriKey=s=>{const ks=[];for(const a of UP){const t=mul(mul(a,s),ID);ks.push(Array.from(t.slice(8,12)).join('')+Array.from(t.slice(28,32)).join(''))}
    // orientation is about pieces in slots: conjugate by U to compare
    const ks2=[];for(let r=0;r<4;r++){const t=mul(mul(UP[r],s),UP[(4-r)%4]);ks2.push(Array.from(t.slice(8,12)).join('')+Array.from(t.slice(28,32)).join(''))}return ks2.sort()[0]};
  const ollOf=new Map();for(const k in C.OLL){const st=run(ID,invAlg(C.cleanMoves(C.toFaceMoves(C.OLL[k]).moves)));ollOf.set(oriKey(st),k)}log('OLL patterns',ollOf.size);
  const flips=s=>Array.from(s.slice(28,32)).reduce((a,b)=>a+b,0);
  const shape=s=>{const f=flips(s);if(f==4)return 'dot';const e=Array.from(s.slice(28,32));return (e[0]&&e[2])||(e[1]&&e[3])?'line':'L shape'};
  const groups={dot:[],line:[],'L shape':[]};
  OC.forEach((s,i)=>{if(!sol[i])return;groups[shape(s)].push({...sol[i],oll:ollOf.get(oriKey(s))})});
  for(const g of ['dot','line','L shape']){const L=groups[g].sort((a,b)=>(+a.oll||99)-(+b.oll||99)||a.score-b.score);const cnt={};
    out.push({ev:'333',id:'ollcp-'+g.replace(' ','').toLowerCase(),name:'OLLCP: '+(g=='dot'?'dot':g=='line'?'line':'L shape')+' edges',kind:'ll',color:1,
      desc:`Orient the last layer and permute its corners in one alg, so only an edge PLL is left: the ${L.length} cases where the top edges form a${g=='L shape'?'n':''} ${g} (computer search, <R,U,F>).`,
      cases:L.map(c=>{const b=c.oll?'OLL '+c.oll:'OLL ?';cnt[b]=(cnt[b]||0)+1;return [b+' · '+cnt[b],c.alg]})})}
  log('OLLCP done',OC.length);
}
fs.writeFileSync(path.join(__dirname,'../web/js/algs-gen4.js'),'/* generated by tools/gen-zbll.js — do not edit */\nvar ALG_GEN4='+JSON.stringify(out)+';\nif(typeof module!=\'undefined\')module.exports=ALG_GEN4;\n');
log('wrote',out.length,'sets,',out.reduce((a,s)=>a+s.cases.length,0),'algs');
