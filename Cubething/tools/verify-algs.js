const fs=require('fs');
// Checks every hand-written alg with the cube simulators. Run: node tools/verify-algs.js
const C=require('../web/js/cube.js'),SQ=require('../web/js/sq1.js'),P=require('../web/js/puzzles.js'),SRC=require('../web/js/algs-src.js');
const {netGrid,cubeState,solvedCube,applyMoves}=C;
const solvedNet=n=>netGrid(n,'');
const ROTS=[];for(const a of ['','x','x2',"x'",'z',"z'"])for(const b of ['','y','y2',"y'"])ROTS.push((a+' '+b).trim());
function diff(n,alg){let best=null;for(const r of ROTS){const d=diff0(n,alg+' '+r);if(!best||d.length<best.length)best=d}return best}
function diff0(n,alg){// list of [face,row,col] stickers whose colour differs from the centre-relative solved state
  const g=netGrid(n,alg),s=solvedNet(n),o=[];for(const f in g)for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(g[f][r][c]!=s[f][r][c])o.push([f,r,c]);return o}
const isU=([f,r])=>f=='U'||(f!='D'&&r==0);
function cnt(n,alg){return diff(n,alg).length}
function check(kind,alg,n){
  n=n||({ll2:2,pbl2:2}[kind])||3;
  if(kind=='text')return '';
  if(kind=='fto'){const F=P.get('fto'),s=P.state('fto',alg),Um=P.algPerm('fto','U');let out=0,any=0;F.st.forEach((x,i)=>{if(s[i]!=x.f){any++;if(Um[i]==i)out++}});return !any?'does nothing':out?'moves pieces outside the U layer':''}
  if(kind=='sq1'){const s=SQ.apply(SQ.solved(),SQ.invert(alg)),e=s&&SQ.apply(s,alg);return !s||!e?'cannot slice':SQ.isSolved(e)?'':'does not solve'}
  if(kind=='cmll'){// only the top layer and the M slice may change
    const d=diff0(3,alg);if(!d.length)return 'does nothing';return d.every(([f,r,c])=>f=='U'||r==0&&f!='D'||(f=='F'||f=='B'||f=='D')&&c==1)?'':'breaks the blocks'}
  if(kind=='eg'){const g=C.netGrid(2,alg);return diff(2,alg).length?'':'does nothing'}
  if(kind=='minx'){const g=P.get('minx'),U=g.N.U,s=P.state('minx',alg);let bad=0,ll=0;g.st.forEach((x,i)=>{if(s[i]!=x.f){if(x.p[0]*U[0]+x.p[1]*U[1]+x.p[2]*U[2]>0.95)ll++;else bad++}});return bad?'breaks F2L':ll?'':'does nothing'}
  if(kind=='f2l'){const g=netGrid(3,alg);// cross + 3 of 4 slots relative to centres
    const D=g.D[1][1];if(![[0,1],[1,0],[1,2],[2,1]].every(([r,c])=>g.D[r][c]==D))return 'cross broken';
    for(const f of 'FRBL')if(g[f][2][1]!=g[f][1][1])return 'cross broken';
    // slots: corner sticker on D + side stickers rows 1-2
    const slot=(a,b,dr,dc)=>g.D[dr][dc]==D&&g[a][1][2]==g[a][1][1]&&g[a][2][2]==g[a][1][1]&&g[b][1][0]==g[b][1][1]&&g[b][2][0]==g[b][1][1];
    const sl=[slot('F','R',0,2),slot('R','B',2,2),slot('B','L',2,0),slot('L','F',0,0)];const k=sl.filter(Boolean).length;
    return k==3?'':k==4?'does nothing':'breaks other slots'}
  const d=diff(n,alg);
  if(!d.length)return 'does nothing';
  if(kind=='ll'||kind=='pll'||kind=='ll2'||kind=='lln'){if(d.some(x=>!isU(x)))return 'breaks F2L ('+d.filter(x=>!isU(x)).length+')';
    if(kind=='pll'){const g=netGrid(n,alg);if(g.U.some(r=>r.some(c=>c!=g.U[0][0])))return 'not a PLL (U face changes)'}
    return ''}
  if(kind=='pbl2'){const g=netGrid(2,alg);for(const f of 'UD')if(g[f].some(r=>r.some(c=>c!=g[f][0][0])))return 'faces not oriented';return ''}
  if(kind=='pair'){// centres must stay solved
    const bad=d.filter(([f,r,c])=>r>0&&r<n-1&&c>0&&c<n-1);return bad.length?'moves centres':''}
  if(kind=='swap'){if(cnt(n,alg+' '+alg)&&check('pll',alg))return 'not a swap';return ''}
  if(kind=='cyc'){if(d.length>(n>3?6:9))return 'not a 3-cycle ('+d.length+' stickers)';if(cnt(n,alg+' '+alg+' '+alg))return 'order is not 3';return ''}
  return 'unknown kind'}
const GEN=require('../web/js/algs-gen.js').concat(require('../web/js/algs-gen3.js'),require('../web/js/algs-gen5.js'),require('../web/js/algs-gen6.js'),require('../web/js/algs-gen7.js'),fs.existsSync(__dirname+'/../web/js/algs-gen8.js')?require('../web/js/algs-gen8.js'):[],fs.existsSync(__dirname+'/../web/js/algs-gen4.js')?require('../web/js/algs-gen4.js'):[]);
// every edge paired and every centre solved (relative to its face)
function paired(n,alg){const g=netGrid(n,alg);for(const f in g){const m=g[f][1][1];for(let r=1;r<n-1;r++)for(let c=1;c<n-1;c++)if(g[f][r][c]!=m)return false;
    for(const row of [[0,1],[n-1,1]])for(let c=2;c<n-1;c++){if(g[f][row[0]][c]!=g[f][row[0]][1])return false}
    for(let r=2;r<n-1;r++){if(g[f][r][0]!=g[f][1][0]||g[f][r][n-1]!=g[f][1][n-1])return false}}return true}
let bad=0;
for(const set of SRC.concat(GEN)){if(['pyr','sk'].includes(set.kind))continue;if(set.kind=='cyc4')set.kind='cyc';const cases=set.from?null:set.cases;if(!cases)continue;
  for(const [nm,alg] of cases){let r=check(set.id=='cmll'?'cmll':set.kind,alg,set.n);if(r=='does nothing'&&/^zbls-/.test(set.id))r='';// edge-orientation-only ZBLS cases leave the slots solved
    if(r=='does nothing'&&/^[45][xt]-/.test(set.id))r='';// same-colour centre cycle: checked by sticker id in gen-bigbld
    if(!r&&/^l2e/.test(set.id)){const c=cases.find(x=>x[1]==alg),su=c[2]||C.invert?.(alg)||'';if(c[2]){if(paired(set.n,su))r='setup is already paired';else if(!paired(set.n,su+' '+alg))r='does not pair the edges'}}
    if(r){bad++;console.log(`${set.ev} ${set.id} ${nm}: ${r}  [${alg}]`)}}}
for(const [k,o] of [['OLL',C.OLL],['PLL',C.PLL]])for(const nm in o){const r=check(k=='PLL'?'pll':'ll',o[nm]);if(r){bad++;console.log(`333 ${k} ${nm}: ${r}`)}}
/* FMC lessons: each example must really solve its scramble, NISS solutions must be normal + inverted inverse moves,
   and the DR cases named in the text must be what the cube shows */
{const K=require('./cubie.js'),FM=require('../web/js/algs-fmc.js');
  const solved=s=>s.cp.every((x,i)=>x==i)&&s.co.every(x=>!x)&&s.ep.every((x,i)=>x==i)&&s.eo.every(x=>!x);
  const isDR=s=>s.eo.every(x=>!x)&&s.co.every(x=>!x)&&[8,9,10,11].every(i=>s.ep[i]>=8);
  const lab=s=>s.co.filter(x=>x).length+'c'+[8,9,10,11].filter(i=>s.ep[i]<8).length+'e';
  for(const set of FM)for(const c of set.cases){const ex=c[3];if(!ex)continue;const err=m=>{bad++;console.log(`333fm ${set.id} ${c[0]}: ${m}`)};
    const N=ex.steps.filter(x=>x.side!='i').map(x=>x.m).join(' '),Iv=ex.steps.filter(x=>x.side=='i').map(x=>x.m).join(' ');
    const want=K.clean((N+' '+(Iv?K.invAlg(Iv):'')).trim());if(K.clean(ex.sol)!=want)err('solution is not normal + inverted inverse moves');
    if(!solved(K.run(K.ID(),ex.scr+' '+ex.sol)))err('example does not solve the scramble');
    const st=ex.steps.find(x=>/^DR/.test(x.l)||/DR on/.test(x.l));if(st){const pre=ex.steps.slice(0,ex.steps.indexOf(st)).filter(x=>x.side!='i').map(x=>x.m).join(' ');
      const base=st.side=='i'?K.run(K.ID(),K.invAlg(ex.scr+' '+pre)):K.run(K.ID(),ex.scr+' '+pre);if(!isDR(K.run(base,st.m)))err('DR step does not reach DR');
      const m=/Case: (\d+c\d+e)/.exec(ex.steps[0].note);if(m&&lab(base)!=m[1])err('case label '+m[1]+' but the cube shows '+lab(base))}}
  for(const [t,c] of [['R','4c2e'],["R U R'",'3c1e'],["R U' R'",'3c1e'],["R' U R",'3c1e'],["R U2 R'",'4c1e'],["R F2 R'",'4c1e'],['R L','8c4e']]){
    const s=K.run(K.ID(),K.invAlg(t));if(lab(s)!=c||!isDR(K.run(s,t))){bad++;console.log('333fm trigger '+t+': not '+c)}}}
/* Skewb NS / EG-2: the case (inverse of the alg) must be what the set says, and the alg must solve it */
{const S9=require('../web/js/algs-gen9.js'),G=P.get('skewb'),inv=a=>a.split(' ').filter(Boolean).reverse().map(m=>m.endsWith("'")?m.slice(0,-1):m+"'").join(' ');
  for(const set of S9)for(const [nm,alg] of set.cases){const st=P.state('skewb',inv(alg));const err=m=>{bad++;console.log(`skewb ${set.id} ${nm}: ${m}`)};
    const face=G.st.every((x,j)=>x.n[1]!=1||st[j]=='U'),layer=G.st.every((x,j)=>x.p[1]<=0||st[j]==x.f);
    if(/^ns-/.test(set.id)&&!layer)err('top layer is not solved');if(/^eg2-/.test(set.id)&&!(face&&!layer))err('not a face-solved, corners-swapped case');
    const fin=P.state('skewb',inv(alg)+' '+alg);if(!G.st.every((x,j)=>fin[j]==x.f))err('does not solve it');
    if(/^ns-(\d)/.test(set.id)){const n=+set.id.slice(3),u=G.st.filter((x,j)=>x.k.startsWith('c')&&st[j]!=x.f).length;if(u!=n)err(u+' centres unsolved, set says '+n)}}}
console.log(bad?bad+' problems':'all good');
module.exports={check,diff};
