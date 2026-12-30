// M2 (3BLD edges): buffer DF, helper UB, Speffz letters. Every alg is searched or checked here, then the whole method
// is tested end to end on random scrambles (memo -> algs with the odd/even rule -> every edge and centre solved).
// Run: node tools/gen-m2.js  -> web/js/algs-m2.js
const fs=require('fs'),path=require('path'),K=require('./cubie.js'),C=require('../web/js/cube.js');
const OUT=path.join(__dirname,'../web/js/algs-m2.js');
// Speffz letter -> [face, neighbour face]; Kociemba edge + orientation for the setup search
const LET={A:'UB',B:'UR',C:'UF',D:'UL',E:'LU',F:'LF',G:'LD',H:'LB',I:'FU',J:'FR',K:'FD',L:'FL',M:'RU',N:'RB',O:'RD',P:'RF',Q:'BU',R:'BL',S:'BD',T:'BR',U:'DF',V:'DR',W:'DB',X:'DL'};
const KE=['UR','UF','UL','UB','DR','DF','DL','DB','FR','FL','BL','BR'];
const REF=f=>'UD'.includes(f);
function kOf(l){const [f,g]=LET[l];const e=KE.findIndex(x=>x==f+g||x==g+f);const name=KE[e];const ref=REF(name[0])?name[0]:name[0];// U/D edges: U/D sticker; slice: F/B sticker
  const refFace='UD'.includes(name[0])?name[0]:name[0];return [e,f==refFace?0:1]}
const BUF=['U','K'],SPECIAL={C:"U2 M' U2 M'",W:"M U2 M U2",I:"D M' U R2 U' M U R2 U' D' M2",S:"M2 D U R2 U' M' U R2 U' M D'"};
const SWAPPED={C:'W',W:'C',I:'S',S:'I'};
// setup search: face moves mapping the target to UB (U sticker), keeping DF, UF and DB in place
const MOVES=[...'URFDLB'].flatMap(f=>[f,f+'2',f+"'"]);
function setup(l){const [e,o]=kOf(l);for(let d=0;d<=6;d++){const found=[];const rec=(s,alg,lf,k)=>{if(!k){if(s.ep[3]==e&&s.eo[3]==o&&[1,5,7].every(i=>s.ep[i]==i&&!s.eo[i]))found.push(alg.join(' '));return}
    for(const m of MOVES){if(m[0]==lf)continue;rec(K.mul(s,K.MV[m]),[...alg,m],m[0],k-1)}};rec(K.ID(),[],'',d);
  if(found.length){const score=a=>a.split(' ').filter(m=>'FB'.includes(m[0])).length*2+a.split(' ').filter(m=>m[0]=='D').length;found.sort((a,b)=>score(a)-score(b));return found[0]}}return null}
const ALG={};for(const l of Object.keys(LET)){if(BUF.includes(l))continue;if(SPECIAL[l]){ALG[l]=SPECIAL[l];continue}const su=setup(l);if(su===null)throw 'no setup '+l;ALG[l]=(su+' M2 '+K.invAlg(su)).trim()}
/* ---- end-to-end test on the sticker model ---- */
const faceOf=nm=>nm[1]==1?'U':nm[1]==-1?'D':nm[2]==1?'F':nm[2]==-1?'B':nm[0]==1?'R':'L';
const FD={U:[1,1],D:[1,-1],R:[0,1],L:[0,-1],F:[2,1],B:[2,-1]};
const loc=l=>{const [f,g]=LET[l],p=[0,0,0],nm=[0,0,0];p[FD[f][0]]=FD[f][1]*3;nm[FD[f][0]]=FD[f][1];p[FD[g][0]]=FD[g][1]*2;return {p,nm}};
const eq=(a,b)=>a[0]==b[0]&&a[1]==b[1]&&a[2]==b[2];
const at=(st,l)=>{const L=loc(l);return st.find(k=>eq(k.p,L.p)&&eq(k.nm,L.nm)).c};
const partner=l=>Object.keys(LET).find(x=>LET[x]==LET[l][1]+LET[l][0]);
const letterOf=(c1,c2)=>Object.keys(LET).find(x=>LET[x]==c1+c2);
function memo(st){const col={};for(const l in LET)col[l]=at(st,l);const solved=()=>Object.keys(LET).every(l=>col[l]==LET[l][0]);const T=[];
  for(let g=0;g<40&&!solved();g++){let t=letterOf(col.U,col.K);
    if(BUF.includes(t)){t=Object.keys(LET).find(l=>!BUF.includes(l)&&col[l]!=LET[l][0]);}
    const p=partner(t),a=col.U,a2=col.K;col.U=col[t];col.K=col[p];col[t]=a;col[p]=a2;T.push(t)}return T}
const algsFor=T=>T.map((t,i)=>ALG[i%2&&SWAPPED[t]?SWAPPED[t]:t]);
let ok=0,odd=0,fail=0;
for(let n=0;n<400;n++){const scr=C.nxn(3,25);const T=memo(C.cubeState(3,scr));if(T.length%2){odd++;continue}
  const st=C.cubeState(3,scr+' '+algsFor(T).join(' '));const before=C.cubeState(3,scr);
  const edgesOK=st.every(k=>{const z=k.p.filter(v=>v==0).length;if(z==2)return k.c==faceOf?faceOf(k.nm):true;return true});
  const good=st.every((k,i)=>{const nz=k.p.filter(v=>v===0).length;const isCorner=nz==0;const face=['U','D','R','L','F','B'].find(f=>{const [ax,sg]=FD[f];return k.nm[ax]==sg});return isCorner||k.c==face});
  const cornersSame=JSON.stringify(st.filter(k=>!k.p.includes(0)).map(k=>[k.p,k.nm,k.c]).sort())==JSON.stringify(before.filter(k=>!k.p.includes(0)).map(k=>[k.p,k.nm,k.c]).sort());
  if(good&&cornersSame)ok++;else{fail++;if(fail<3)console.log('FAIL',scr,T.join(''))}}
console.log('end-to-end: ok',ok,'fail',fail,'(odd, skipped:',odd+')');
if(fail)process.exit(1);
const ORDER=Object.keys(LET).filter(l=>!BUF.includes(l));
const PAR="M2 D' L2 R U' R' U' R U R D R' U' R D' R' U2 R' U' L2 D";
{let all=0,good=0;for(let n=0;n<300;n++){const scr=C.nxn(3,25);const T=memo(C.cubeState(3,scr));if(T.length%2==0)continue;all++;
  if(C.cubeState(3,scr+' '+algsFor(T).join(' ')+' '+PAR).every(q=>!q.p.includes(0)||q.c==faceOf(q.nm)))good++}console.log('parity: edges+centres solved',good,'/',all);if(good!=all)process.exit(1)}
const tut={ev:'333bf',id:'m2-guide',name:'M2: how it works',kind:'tut',group:'M2',desc:'Buffer, memo, the M-slice rule and parity.',cases:[
['The idea','Buffer DF, helper UB: one setup, M2, undo the setup.',
`M2 solves edges one target at a time. The buffer is DF and the helper position is UB (Speffz A).

For each target: move that sticker to UB (U face) with a short setup that leaves DF, UF and DB alone, do \`M2\`, then undo the setup. \`M2\` swaps the buffer (DF) with UB, so the piece goes home and the next piece comes into the buffer.

Every letter has one fixed alg (see "M2: edge algs"), so there is nothing to think about while executing. Example, target B (UR): \`F U' F'\` M2 \`F U F'\`.`],
['Memo','Start at the buffer and follow the stickers.',
`Look at the D sticker of the DF edge: the place where it belongs is your first target letter. Then look at the piece that now sits there, and so on.

• When the buffer piece itself comes up, start a new cycle: target any unsolved edge (a cycle break), and continue.
• An edge that is in place but flipped takes two targets: one sticker, then the other.
• Skip the buffer letters U (DF) and K (FD): they are never targets.`],
['The M-slice rule','On even targets, C/W and I/S swap algs.',
`\`M2\` also swaps UF and DB, so after an odd number of targets those two edges are exchanged. Targets in the M slice must account for it:

• 1st, 3rd, 5th… target: use the alg of that letter.
• 2nd, 4th, 6th… target: C uses W's alg, W uses C's, I uses S's, S uses I's.

A (UB) is just \`M2\`. Q (BU) is \`U B' R U' B M2 B' U R' B U'\`. This rule was checked by solving random scrambles with these algs.`],
['Special algs','C, W, I and S are in the M slice and have their own algs.',
`• C (UF): \`U2 M' U2 M'\`
• W (DB): \`M U2 M U2\`
• I (FU): \`D M' U R2 U' M U R2 U' D' M2\`
• S (BD): \`M2 D U R2 U' M' U R2 U' M D'\`

Remember the M-slice rule: on even targets, C↔W and I↔S.`],
['Parity','An odd number of targets: M2, then one swap alg.',
`With an odd number of edge targets, UF and DB end up swapped and the centres are off by \`M2\`. Fix it like this:

• Do \`M2\`: now only DF and UB are swapped.
• Do \`D' L2\` Ra \`L2 D\`, with Ra = \`R U' R' U' R U R D R' U' R D' R' U2 R' U'\`.

Every edge and centre is then solved. This also swaps the UFR and UBR corners: the corners have parity too whenever the edges do, so plan your corner memo with that swap in mind.`]]};
const sets=[{ev:'333bf',id:'m2-edges',name:'M2: edge algs',kind:'swap',group:'M2',gdesc:'The M2 method for edges: buffer DF, every target solved by setting it up to UB, M2, and undoing the setup.',
  desc:'Buffer DF, Speffz letters. C, W, I, S change on even targets (see the rules).',cases:ORDER.map(l=>[l+' ('+LET[l]+')'+(SWAPPED[l]?' · M slice':''),ALG[l]])}];sets.unshift(tut);
fs.writeFileSync(OUT,'/* generated by tools/gen-m2.js — do not edit */\nvar ALG_M2='+JSON.stringify({sets,ALG,SWAPPED})+';\nif(typeof module!=\'undefined\')module.exports=ALG_M2;\n');
for(const l of ORDER)console.log(l,LET[l].padEnd(3),ALG[l]);
if(process.argv[2]=='odd'){const out={};for(let n=0;n<100;n++){const scr=C.nxn(3,25);const T=memo(C.cubeState(3,scr));if(T.length%2==0)continue;
  const st=C.cubeState(3,scr+' '+algsFor(T).join(' '));const wrong=st.filter(k=>k.p.includes(0)&&k.c!=faceOf(k.nm)).map(k=>(k.p.filter(v=>v==0).length==2?'ctr':'edge')+faceOf(k.nm)+k.p.join(',')).sort().join(' ');out[wrong]=(out[wrong]||0)+1}
  console.log(out);
  // with the parity fix "M2 then U2 M U2 M'"? test candidates: what single alg finishes edges+centres
  for(const fix of ["M2","U2 M U2 M'","M2 U2 M2 U2","D' L2 D M2 D' L2 D"]){let good=0,all=0;for(let n=0;n<60;n++){const scr=C.nxn(3,25);const T=memo(C.cubeState(3,scr));if(T.length%2==0)continue;all++;
    const st=C.cubeState(3,scr+' '+algsFor(T).join(' ')+' '+fix);if(st.every(k=>!k.p.includes(0)||k.c==faceOf(k.nm)))good++}console.log(fix,good,'/',all)}}
if(process.argv[2]=='par'){const RA="R U' R' U' R U R D R' U' R D' R' U2 R' U'";const KM=K;
  // after odd + M2, which edges are swapped?
  const tests=[];for(let n=0;n<300&&tests.length<40;n++){const scr=C.nxn(3,25);const T=memo(C.cubeState(3,scr));if(T.length%2)tests.push(scr+' '+algsFor(T).join(' ')+' M2')}
  const w=C.cubeState(3,tests[0]).filter(k=>k.p.includes(0)&&k.c!=faceOf(k.nm)).map(k=>faceOf(k.nm)+k.p.join(','));console.log('after odd+M2 wrong:',w.join(' '));
  const res=[];for(let d=0;d<=4;d++){const rec=(alg,lf,k)=>{if(!k){const fix=(alg.join(' ')+' '+RA+' '+K.invAlg(alg.join(' '))).trim();
      if(tests.every(t=>C.cubeState(3,t+' '+fix).every(q=>!q.p.includes(0)||q.c==faceOf(q.nm))))res.push(fix);return}
    for(const m of MOVES){if(m[0]==lf)continue;rec([...alg,m],m[0],k-1)}};rec([],'',d);if(res.length)break}
  console.log(res.slice(0,6))}
