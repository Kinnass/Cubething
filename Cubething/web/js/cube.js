/* CubeTime — cube engine: scrambles, simulation, net drawing, cross solver, training algs */
var rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)];

var PZ=[['222','2x2'],['333','3x3'],['444','4x4'],['555','5x5'],['666','6x6'],['777','7x7'],['333oh','3x3 OH'],['333bf','3x3 BLD'],['444bf','4x4 BLD'],['555bf','5x5 BLD'],['333fm','3x3 FMC'],['pyram','Pyraminx'],['skewb','Skewb'],['minx','Megaminx'],['clock','Clock'],['sq1','Square-1'],['fto','FTO']];
var PZN=Object.fromEntries(PZ);
var CN={'222':2,'333':3,'444':4,'555':5,'666':6,'777':7,'333oh':3,'333bf':3,'444bf':4,'555bf':5,'333fm':3};
/* training scramble types (3x3) */
var TRAIN=[['pll','PLL'],['oll','OLL'],['ll','Last layer'],['zbls','F2L (cross solved)'],['ru','2-gen <R,U>'],['ruf','3-gen <R,U,F>'],['edges','Easy cross']];
var TRN=Object.fromEntries(TRAIN);

function nxn(n,len,faces){
  var AX={U:0,D:0,R:1,L:1,F:2,B:2};faces=faces||(n==2?'RUF':'URFDLB');var mw=Math.floor(n/2),out=[],ax=-1,used=new Set();
  while(out.length<len){
    var f=pick(faces),w=1;if(n>3&&'URF'.includes(f))w=1+rnd(mw);
    var k=f+w;if(AX[f]===ax){if(used.has(k))continue}else{ax=AX[f];used=new Set()}
    used.add(k);out.push((w>2?w:'')+f+(w>1?'w':'')+pick(['',"'",'2']));
  }return out.join(' ');
}
function rotSuffix(){var a=pick(['','x',"x'",'x2']),b=pick(['','y',"y'",'y2']);return [a,b].filter(Boolean).join(' ')}
function pyram(){var o=[],l='';while(o.length<10){var f=pick('ULRB');if(f==l)continue;l=f;o.push(f+pick(['',"'"]))}for(var t of 'ulrb'){var r=rnd(3);if(r)o.push(t+(r==2?"'":''))}return o.join(' ')}
function skewb(){var o=[],l='';while(o.length<9){var f=pick('RULB');if(f==l)continue;l=f;o.push(f+pick(['',"'"]))}return o.join(' ')}
function minx(){var L=[];for(var i=0;i<7;i++){var r=[];for(var j=0;j<5;j++)r.push('R'+pick(['++','--']),'D'+pick(['++','--']));r.push(pick(['U',"U'"]));L.push(r.join(' '))}return L.join('\n')}
function clock(){var a=v=>Math.abs(v)+(v<0?'-':'+'),r=()=>rnd(12)-5,o=[];for(var p of ['UR','DR','DL','UL','U','R','D','L','ALL'])o.push(p+a(r()));o.push('y2');for(var p2 of ['U','R','D','L','ALL'])o.push(p2+a(r()));return o.concat(['UR','DR','DL','UL'].filter(()=>rnd(2))).join(' ')}
/* FTO: random face turns; opposite faces commute, so no X Y X with X, Y opposite */
function fto(){var F=['U','D','R','BL','F','B','L','BR'],o=[],ax=-1,used=[];while(o.length<30){var i=rnd(8),a=i>>1;if(a==ax){if(used.indexOf(i)>=0)continue}else{ax=a;used=[]}used.push(i);o.push(F[i]+pick(['',"'"]))}return o.join(' ')}
function sq1(){/* random legal moves on the simulator in sq1.js: every slash is possible on a real puzzle */
  var S=typeof SQ1!='undefined'?SQ1:require('./sq1.js'),st=S.solved(),out=[],g=0;
  while(out.length<12&&g++<5000){
    var x=rnd(12)-5,y=rnd(12)-5;if(!x&&!y)continue;
    var t=S.turn(st,x,y);if(!S.canSlice(t))continue;st=S.slice(t);out.push('('+x+','+y+')');
  }return out.join(' / ')+' /';
}
/* ---------- random-state (WCA) scrambles ----------
   Every event comes from cubing.js (js/rs/, the same random-state method as the WCA's TNoodle), searched in a worker.
   A few scrambles per event are kept ready in localStorage, so the next one is there at once, even offline after a restart. */
var RS=(function(){
  var EV={'222':'222','333':'333','333oh':'333oh','333bf':'333bf','333fm':'333fm','444':'444','444bf':'444bf','555':'555','555bf':'555bf','666':'666','777':'777',minx:'minx',pyram:'pyram',skewb:'skewb',sq1:'sq1',clock:'clock',fto:'fto'};
  var KEEP=3,pool={},busy=false,want=[],subs=[],failed=false,waiters={};
  try{pool=JSON.parse(localStorage.getItem('cl.rsq')||'{}')||{}}catch(e){pool={}}
  function save(){try{localStorage.setItem('cl.rsq',JSON.stringify(pool))}catch(e){}}
  function lib(){return typeof window!='undefined'&&window.RSLIB}
  function q(pz){return pool[pz]||(pool[pz]=[])}
  function tick(){
    if(busy||failed||!lib())return;
    var pz=want.find(function(z){return (waiters[z]||[]).length||q(z).length<KEEP});
    want=want.filter(function(z){return (waiters[z]||[]).length||q(z).length<KEEP});
    if(!pz)return;busy=true;
    lib().get(EV[pz]).then(function(sc){busy=false;sc=String(sc).trim();
      var w=waiters[pz];if(w&&w.length)w.shift()(pz=='fto'?ftoTurn(sc,rnd(24)):sc);else{q(pz).push(sc);save();subs.forEach(function(f){try{f(pz)}catch(e){}})}
      tick()},function(e){busy=false;giveUp(e)});
  }
  function fill(pz){if(!EV[pz])return;if(want.indexOf(pz)<0)want.push(pz);tick()}
  function giveUp(why){if(failed)return;failed=true;console.warn('random-state scrambler unavailable:',why);
    Object.keys(waiters).forEach(function(z){(waiters[z]||[]).splice(0).forEach(function(r){r(fallback(z))})});subs.forEach(function(f){try{f(null)}catch(e){}})}
  if(typeof window!='undefined'){window.addEventListener('rslib-ready',tick);
    /* a WebView too old for module workers: say so once, then keep the timer usable */
    window.addEventListener('load',function(){setTimeout(function(){if(!lib())giveUp('library did not load')},15000)})}
  return {
    has:function(pz){return !!EV[pz]},
    ready:function(){return !!lib()&&!failed},failed:function(){return failed},
    /* a scramble now, or null while one is being made (fill() is already asked for) */
    take:function(pz){if(!EV[pz])return null;if(failed)return fallback(pz);var a=q(pz),sc=a.length?a.shift():null;if(sc)save();fill(pz);return sc&&pz=='fto'?ftoTurn(sc,rnd(24)):sc},
    /* a scramble, waiting for one if needed */
    get:function(pz){var sc=this.take(pz);if(sc)return Promise.resolve(sc);return new Promise(function(res){(waiters[pz]=waiters[pz]||[]).push(res);fill(pz)})},
    fill:fill,on:function(f){subs.push(f)},
    count:function(pz){return q(pz).length},
    /* the daily scramble of a date (YYYY-MM-DD) and event: the same on every phone */
    daily:function(pz,date){if(!EV[pz])return Promise.resolve(seededMove('cubetime-daily|'+date+'|'+pz,pz));
      var go=function(){return lib().daily(date,EV[pz]).then(function(v){return v?(pz=='fto'?ftoMix(v):v):seededMove('cubetime-daily|'+date+'|'+pz,pz)}).catch(function(e){console.warn('daily scramble failed',e);return seededMove('cubetime-daily|'+date+'|'+pz,pz)})};
      if(lib())return go();if(failed)return Promise.resolve(seededMove('cubetime-daily|'+date+'|'+pz,pz));
      return new Promise(function(res){var done=false;window.addEventListener('rslib-ready',function(){if(!done){done=true;res(go())}});
        subs.push(function(z){if(z===null&&!done){done=true;res(seededMove('cubetime-daily|'+date+'|'+pz,pz))}})})}
  };
})();
/* FTO: the random-state solver ends with a phase that only turns U R F L D B, so its scrambles read like 3x3 ones.
   Renaming the faces by one of the 24 rotations of the octahedron gives the same kind of scramble for the rotated
   (still uniformly random) state, with moves on all 8 faces. In the basis of the puzzle's vertex axes every face
   normal is a sign vector (U = +++), and every rotation is a signed permutation with determinant +1. */
var FTOF={U:[1,1,1],R:[1,-1,1],F:[-1,-1,1],L:[-1,1,1],D:[-1,-1,-1],BL:[-1,1,-1],B:[1,1,-1],BR:[1,-1,-1]};
var FTOSYM=(function(){var P=[[0,1,2],[1,2,0],[2,0,1],[0,2,1],[2,1,0],[1,0,2]],out=[];
  P.forEach(function(p,pi){for(var m=0;m<8;m++){var sg=[m&1?-1:1,m&2?-1:1,m&4?-1:1];if((pi<3?1:-1)*sg[0]*sg[1]*sg[2]<0)continue;
    var map={};for(var f in FTOF){var x=FTOF[f],y=[sg[0]*x[p[0]],sg[1]*x[p[1]],sg[2]*x[p[2]]];for(var g in FTOF)if(FTOF[g]+''==y+'')map[f]=g}out.push(map)}});
  return out})();
function ftoTurn(scr,k){var m=FTOSYM[((k%24)+24)%24];return String(scr).split(/\s+/).filter(Boolean).map(function(t){var r=t.match(/^(BL|BR|[URFLDB])(.*)$/);return r?m[r[1]]+r[2]:t}).join(' ')}
function ftoMix(scr){var h=0;for(var i=0;i<scr.length;i++)h=Math.imul(h^scr.charCodeAt(i),2654435761)>>>0;return ftoTurn(scr,h%24)}
/* the older random-move generators: used by the node tools, and only if the worker cannot start in this browser */
function fallback(pz){return randomMove(pz)}
/* last resort for the daily scramble when the scrambler cannot run: random moves from a seeded source, still the same everywhere */
function seededMove(seed,pz){var h=1779033703^seed.length;for(var i=0;i<seed.length;i++){h=Math.imul(h^seed.charCodeAt(i),3432918353);h=h<<13|h>>>19}
  var a=h>>>0,r=Math.random;Math.random=function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  try{return randomMove(pz)}finally{Math.random=r}}
function scramble(pz,train){
  if(train&&(pz=='333'||pz=='333oh'))return trainScramble(train);
  if(typeof window!='undefined'&&RS.has(pz))return RS.take(pz)||'';
  return randomMove(pz);
}
function randomMove(pz,train){
  if(train&&(pz=='333'||pz=='333oh'))return trainScramble(train);
  switch(pz){
    case '222':return nxn(2,11);case '333':case '333oh':return nxn(3,20);
    case '444':return nxn(4,40);case '555':return nxn(5,60);case '666':return nxn(6,80);case '777':return nxn(7,100);
    case '333bf':return (nxn(3,20)+' '+rotSuffix()).trim();case '444bf':return (nxn(4,40)+' '+rotSuffix()).trim();case '555bf':return (nxn(5,60)+' '+rotSuffix()).trim();
    case '333fm':return "R' U' F "+nxn(3,20)+" R' U' F";
    case 'pyram':return pyram();case 'skewb':return skewb();case 'minx':return minx();case 'clock':return clock();case 'sq1':return sq1();case 'fto':return fto();
  }return nxn(3,20);
}

/* ---------- simulation (any NxN, sticker model in 3D) ---------- */
var FD={U:[1,1],D:[1,-1],R:[0,1],L:[0,-1],F:[2,1],B:[2,-1]};
var COL={U:'#ffffff',D:'#ffd51f',F:'#19b84a',B:'#1f5fe0',R:'#e8352e',L:'#ff8a1f'};
function r90(p,ax,s){var x=p[0],y=p[1],z=p[2];if(ax==0)return s>0?[x,-z,y]:[x,z,-y];if(ax==1)return s>0?[z,y,-x]:[-z,y,x];return s>0?[-y,x,z]:[y,-x,z]}
function solvedCube(n){var h=n-1,st=[];for(var f of 'UDRLFB'){var a0=FD[f],ax=a0[0],s=a0[1];for(var i=0;i<n;i++)for(var j=0;j<n;j++){var a=-h+2*i,b=-h+2*j;var p=ax==0?[s*n,a,b]:ax==1?[a,s*n,b]:[a,b,s*n];var nm=[0,0,0];nm[ax]=s;st.push({p:p,nm:nm,c:f})}}return st}
/* what one move does: rotate the pieces where test(point) holds, q quarter turns of r90(.,ax,sgn) */
function moveSpec(n,m){
  var r=String(m).match(/^(\d*)([URFDLBxyzMESurfdlb])(w?)(2'?|'|)$/);if(!r)return null;
  var only=false,f=r[2],d=1,q=r[4]=="'"?3:r[4]?2:1;
  if(f=='x'){f='R';d=n}else if(f=='y'){f='U';d=n}else if(f=='z'){f='F';d=n}
  else if(f=='M'||f=='E'||f=='S'){var a=f=='M'?0:f=='E'?1:2;return {ax:a,sgn:f=='S'?-1:1,q:q,test:function(p){return p[a]==0}}}
  else if(f==f.toLowerCase()){f=f.toUpperCase();d=2}
  else if(r[3])d=r[1]?+r[1]:2;
  else if(r[1]){d=+r[1];only=true}
  var ax=FD[f][0],s=FD[f][1];
  return {ax:ax,sgn:-s,q:q,test:function(p){var v=s*p[ax];return d>=n||v>=n+1-2*d&&!(only&&v>=n+3-2*d)}};
}
function applyMoves(st,n,scr){
  for(var m of String(scr).split(/\s+/)){var sp=moveSpec(n,m);if(!sp)continue;
    for(var k of st)if(sp.test(k.p))for(var t=0;t<sp.q;t++){k.p=r90(k.p,sp.ax,sp.sgn);k.nm=r90(k.nm,sp.ax,sp.sgn)}}
  return st;
}
function cubeState(n,scr){return applyMoves(solvedCube(n),n,scr)}
function faceOf(nm){return nm[1]==1?'U':nm[1]==-1?'D':nm[2]==1?'F':nm[2]==-1?'B':nm[0]==1?'R':'L'}
function netGrid(n,scr){
  var h=n-1,st=cubeState(n,scr),g={};for(var f of 'UDFBRL')g[f]=Array.from({length:n},()=>Array(n).fill('U'));
  for(var k of st){var x=k.p[0],y=k.p[1],z=k.p[2],f2=faceOf(k.nm),col,row;
    if(f2=='U'){col=(x+h)/2;row=(z+h)/2}else if(f2=='D'){col=(x+h)/2;row=(h-z)/2}else if(f2=='F'){col=(x+h)/2;row=(h-y)/2}else if(f2=='B'){col=(h-x)/2;row=(h-y)/2}else if(f2=='R'){col=(h-z)/2;row=(h-y)/2}else{col=(z+h)/2;row=(h-y)/2}
    g[f2][row][col]=k.c}
  return g;
}
function netSVG(n,scr,cols){
  cols=cols||COL;var g=netGrid(n,scr),F=30,G=3,c=F/n,OFF={U:[1,0],L:[0,1],F:[1,1],R:[2,1],B:[3,1],D:[1,2]},s='';
  for(var f in OFF)for(var r=0;r<n;r++)for(var q=0;q<n;q++){var X=OFF[f][0]*(F+G)+q*c,Y=OFF[f][1]*(F+G)+r*c;
    s+='<rect x="'+(X+.35).toFixed(2)+'" y="'+(Y+.35).toFixed(2)+'" width="'+(c-.7).toFixed(2)+'" height="'+(c-.7).toFixed(2)+'" rx="'+(c*.14).toFixed(2)+'" fill="'+cols[g[f][r][q]]+'" stroke="#0006" stroke-width=".4"/>'}
  return '<svg viewBox="-1 -1 '+(4*F+3*G+2)+' '+(3*F+2*G+2)+'" role="img" aria-label="Scramble preview">'+s+'</svg>';
}
/* is everything except the U layer solved, relative to the centres? */
function f2lSolved(scr){
  var g=netGrid(3,scr);
  for(var f of 'FRBL'){var c=g[f][1][1];for(var r=1;r<3;r++)for(var q=0;q<3;q++)if(g[f][r][q]!=c)return false}
  var d=g.D[1][1];for(var r2=0;r2<3;r2++)for(var q2=0;q2<3;q2++)if(g.D[r2][q2]!=d)return false;
  return true;
}
function uOriented(scr){var g=netGrid(3,scr),c=g.U[1][1];return g.U.every(r=>r.every(x=>x==c))}

/* ---------- algorithm helpers ---------- */
function invert(alg){return alg.trim().split(/\s+/).reverse().map(m=>m.endsWith("'")?m.slice(0,-1):m.endsWith('2')?m:m+"'").join(' ')}
function cleanMoves(seq){
  // merge consecutive moves on the same face (simple cancellation)
  var out=[];
  for(var m of seq.trim().split(/\s+/).filter(Boolean)){
    var r=m.match(/^(\d*[A-Za-z]w?)(2'?|'|)$/),b=r?r[1]:m,a=r?(r[2]=="'"?3:r[2]?2:1):1;
    var last=out[out.length-1];
    if(last&&last.b==b){last.a=(last.a+a)%4;if(!last.a)out.pop()}else out.push({b:b,a:a});
  }
  return out.map(o=>o.b+(o.a==3?"'":o.a==2?'2':'')).join(' ');
}

var PLL={
 Aa:"x R' U R' D2 R U' R' D2 R2 x'",Ab:"x R2 D2 R U R' D2 R U' R x'",
 E:"x' R U' R' D R U R' D' R U R' D R U' R' D' x",F:"R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R",
 Ga:"R2 U R' U R' U' R U' R2 U' D R' U R D'",Gb:"R' U' R U D' R2 U R' U R U' R U' R2 D",
 Gc:"R2 U' R U' R U R' U R2 U D' R U' R' D",Gd:"R U R' U' D R2 U' R U' R' U R' U R2 D'",
 H:"M2 U M2 U2 M2 U M2",Ja:"R' U L' U2 R U' R' U2 R L",Jb:"R U R' F' R U R' U' R' F R2 U' R'",
 Na:"R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R'",Nb:"R' U R U' R' F' U' F R U R' F R' F' R U' R",
 Ra:"R U' R' U' R U R D R' U' R D' R' U2 R'",Rb:"R2 F R U R U' R' F' R U2 R' U2 R",
 T:"R U R' U' R' F R2 U' R' U' R U R' F'",Ua:"R U' R U R U R U' R' U' R2",Ub:"R2 U R U R' U' R' U' R' U R'",
 V:"R' U R' U' y R' F' R2 U' R' U R' F R F",Y:"F R U' R' U' R U R' F' R U R' U' R' F R F'",Z:"M' U M2 U M2 U M' U2 M2"
};
var OLL={
 1:"R U2 R2 F R F' U2 R' F R F'",2:"F R U R' U' F' f R U R' U' f'",3:"f R U R' U' f' U' F R U R' U' F'",4:"f R U R' U' f' U F R U R' U' F'",
 5:"r' U2 R U R' U r",6:"r U2 R' U' R U' r'",7:"r U R' U R U2 r'",8:"l' U' L U' L' U2 l",
 9:"R U R' U' R' F R2 U R' U' F'",10:"R U R' U R' F R F' R U2 R'",11:"r U R' U R' F R F' R U2 r'",12:"M' R' U' R U' R' U2 R U' R r'",
 13:"F U R U' R2 F' R U R U' R'",14:"R' F R U R' F' R F U' F'",15:"r' U' r R' U' R U r' U r",16:"r U r' R U R' U' r U' r'",
 17:"R U R' U R' F R F' U2 R' F R F'",18:"r U R' U R U2 r2 U' R U' R' U2 r",19:"r' R U R U R' U' M' R' F R F'",20:"r U R' U' M2 U R U' R' U' M'",
 21:"R U2 R' U' R U R' U' R U' R'",22:"R U2 R2 U' R2 U' R2 U2 R",23:"R2 D' R U2 R' D R U2 R",24:"r U R' U' r' F R F'",
 25:"F' r U R' U' r' F R",26:"R U2 R' U' R U' R'",27:"R U R' U R U2 R'",28:"r U R' U' r' R U R U' R'",
 29:"R U R' U' R U' R' F' U' F R U R'",30:"F R' F R2 U' R' U' R U R' F2",31:"R' U' F U R U' R' F' R",32:"L U F' U' L' U L F L'",
 33:"R U R' U' R' F R F'",34:"R U R2 U' R' F R U R U' F'",35:"R U2 R2 F R F' R U2 R'",36:"L' U' L U' L' U L U L F' L' F",
 37:"F R' F' R U R U' R'",38:"R U R' U R U' R' U' R' F R F'",39:"L F' L' U' L U F U' L'",40:"R' F R U R' U' F' U R",
 41:"R U R' U R U2 R' F R U R' U' F'",42:"R' U' R U' R' U2 R F R U R' U' F'",43:"F' U' L' U L F",44:"F U R U' R' F'",
 45:"F R U R' U' F'",46:"R' U' R' F R F' U R",47:"R' U' R' F R F' R' F R F' U R",48:"F R U R' U' R U R' U' F'",
 49:"r U' r2 U r2 U r2 U' r",50:"r' U r2 U' r2 U' r2 U r'",51:"F U R U' R' U R U' R' F'",52:"R U R' U R U' B U' B' R'",
 53:"r' U' R U' R' U R U' R' U2 r",54:"r U R' U R U' R' U R U2 r'",55:"R' F R U R U' R2 F' R2 U' R' U R U R'",
 56:"r' U' r U' R' U R U' R' U R r' U r",57:"R U R' U' M' U R U' r'"
};
/* scramble moves must be plain face turns: rewrite slice/wide/rotation algs into face moves */
function toFaceMoves(alg){
  // track orientation: we express each move in the original frame
  var map={U:'U',D:'D',R:'R',L:'L',F:'F',B:'B'};// current frame face -> original face
  var rotMap=function(axis,q){for(var i=0;i<q;i++){var m=Object.assign({},map);
    if(axis=='x'){map.U=m.F;map.B=m.U;map.D=m.B;map.F=m.D}
    if(axis=='y'){map.F=m.R;map.L=m.F;map.B=m.L;map.R=m.B}
    if(axis=='z'){map.R=m.U;map.D=m.R;map.L=m.D;map.U=m.L}}};
  var out=[];
  var sfx=q=>q==3?"'":q==2?'2':'';
  for(var mv of alg.trim().split(/\s+/)){
    var r=mv.match(/^([URFDLBxyzMESurfdlb])(2'?|'|)$/);if(!r)continue;var f=r[1],q=r[2]=="'"?3:r[2]?2:1;
    var opp={R:'L',L:'R',U:'D',D:'U',F:'B',B:'F'};
    if('xyz'.includes(f)){rotMap(f,q);continue}
    if('MES'.includes(f)){// M = L' slice: R L' x'  ; E = U D' y' ; S = F' B z
      var A=f=='M'?['R','L','x',3]:f=='E'?['U','D','y',3]:['B','F','z',1];
      out.push(map[A[0]]+sfx(q),map[A[1]]+sfx((4-q)%4));rotMap(A[2],(A[3]*q)%4);continue}
    if(f==f.toLowerCase()){var F=f.toUpperCase();// wide = opposite face + rotation
      out.push(map[opp[F]]+sfx(q));var rot={R:['x',1],L:['x',3],U:['y',1],D:['y',3],F:['z',1],B:['z',3]}[F];rotMap(rot[0],(rot[1]*q)%4);continue}
    out.push(map[f]+sfx(q));
  }
  return {moves:out.join(' '),map:map};
}
var AUF=['',"U","U'",'U2'];
function trainScramble(type,opts){
  opts=opts||{};
  var pllK=opts.pll&&opts.pll.length?opts.pll:Object.keys(PLL),ollK=opts.oll&&opts.oll.length?opts.oll:Object.keys(OLL);
  var seq='';
  if(type=='pll')seq=pick(AUF)+' '+invert(PLL[pick(pllK)])+' '+pick(AUF);
  else if(type=='oll')seq=invert(PLL[pick(Object.keys(PLL))])+' '+pick(AUF)+' '+invert(OLL[pick(ollK)])+' '+pick(AUF);
  else if(type=='ll')seq=(rnd(20)?invert(PLL[pick(Object.keys(PLL))]):'')+' '+pick(AUF)+' '+(rnd(60)?invert(OLL[pick(Object.keys(OLL))]):'')+' '+pick(AUF);
  else if(type=='zbls'){var T=["R U R'","R U' R'","R U2 R'","R' F R F'","L' U L","L' U' L","L' U2 L","F' U F","F' U' F","B U B'","B U' B'","B' U B","R' U R","R' U' R","L U L'","L U' L'","F U' F'","B' U' B"];var a=[];for(var i=0;i<12;i++)a.push(pick(AUF),pick(T));seq=a.join(' ')}
  else if(type=='ru')return nxn(3,25,'RU');
  else if(type=='ruf')return nxn(3,25,'RUF');
  else if(type=='edges'){/* scramble whose cross is solvable in 4-6 moves */for(var t=0;t<300;t++){var s=nxn(3,20);var sol=crossSolve(s,'U',6);if(sol!=null){var len=sol?sol.split(' ').length:0;if(len>=4&&len<=6)return s}}return nxn(3,20)}
  var fm=toFaceMoves(seq);
  // undo the net rotation so the cube ends in standard orientation (append nothing: rotation moves don't change the scramble state relative to centres)
  return cleanMoves(fm.moves)||"U U'";
}

/* ---------- cross solver (3x3) ---------- */
var CS=null;
function crossInit(){
  if(CS)return CS;
  // 24 edge states: (edge position, which of its 2 stickers carries the tracked colour)
  var edges=[];// list of [p(position of cubie center), nm(normal of tracked sticker)]
  var axes=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  for(var a of axes)for(var b of axes){if(a.some((v,i)=>v&&b[i]))continue;var p=a.map((v,i)=>2*(v+b[i]));edges.push({p:p,nm:a})}
  var key=e=>e.p.join(',')+'|'+e.nm.join(',');var idx={};edges.forEach((e,i)=>idx[key(e)]=i);
  var MV=[];for(var f of 'URFDLB')for(var q=1;q<=3;q++)MV.push([f,q]);
  var tbl=edges.map(e=>MV.map(([f,q])=>{var ax=FD[f][0],s=FD[f][1],p=e.p.slice(),nm=e.nm.slice();if(s*p[ax]>0){for(var t=0;t<q;t++){p=r90(p,ax,-s);nm=r90(nm,ax,-s)}}return idx[p.join(',')+'|'+nm.join(',')]}));
  CS={edges:edges,idx:idx,MV:MV,tbl:tbl,prune:{}};return CS;
}
function crossPrune(target){
  var cs=crossInit(),k=target.join(',');if(cs.prune[k])return cs.prune[k];
  var enc=a=>((a[0]*24+a[1])*24+a[2])*24+a[3],P=new Int8Array(24**4).fill(-1),fr=[target];P[enc(target)]=0;var d=0;
  while(fr.length){var nx=[];for(var s of fr)for(var m=0;m<18;m++){var t=[cs.tbl[s[0]][m],cs.tbl[s[1]][m],cs.tbl[s[2]][m],cs.tbl[s[3]][m]],e=enc(t);if(P[e]<0){P[e]=d+1;nx.push(t)}}fr=nx;d++}
  cs.prune[k]=P;return P;
}
/* solve the cross of colour `face` (U..B, as the centre colours in WCA orientation) for a scramble; returns move string ('' if solved), null if > maxLen */
function crossSolve(scr,face,maxLen){
  var cs=crossInit();maxLen=maxLen||8;
  // find the 4 edges carrying colour `face` after scramble: track solved edges by their home slots
  var st=cubeState(3,scr);
  var target=[],cur=[];
  var homeNm=[0,0,0];homeNm[FD[face][0]]=FD[face][1];
  // home edges: edges whose tracked sticker normal = face normal
  cs.edges.forEach((e,i)=>{if(e.nm.join(',')==homeNm.join(','))target.push(i)});
  for(var ti of target){var e=cs.edges[ti];// find sticker that started at e.p+e.nm position
    var sp=e.p.map((v,j)=>v/2*3/2);// not used
  }
  // locate pieces: a sticker of colour `face` on an edge cubie
  var stickers=st.filter(k=>k.c==face);
  var homes=solvedCube(3).filter(k=>k.c==face);
  // edge stickers: exactly one zero coordinate in the sticker position among the two non-normal axes
  var isEdge=k=>{var z=0;for(var i=0;i<3;i++)if(k.nm[i]==0&&k.p[i]==0)z++;return z==1};
  var mapTo=k=>{var p=k.p.map((v,i)=>k.nm[i]?0:v);// cubie center grid coords (2 units)
    var cp=p.map((v,i)=>k.nm[i]?k.nm[i]*2:v);return cs.idx[cp.join(',')+'|'+k.nm.join(',')]};
  var homeE=homes.filter(isEdge),curE=stickers.filter(isEdge);
  // order: match by the other colour of each edge
  var other=(set,k)=>{var cp=k.p.map((v,i)=>k.nm[i]?k.nm[i]*2:v);return set.find(s=>s!==k&&s.c!=k.c&&isEdgeAt(s,cp))};
  function isEdgeAt(s,cp){var q=s.p.map((v,i)=>s.nm[i]?s.nm[i]*2:v);return q.join(',')==cp.join(',')}
  var solved=solvedCube(3);
  var tgt=[],now=[];
  for(var h of homeE){var oc=other(solved,h).c;var c=curE.find(k=>other(st,k).c==oc);tgt.push(mapTo(h));now.push(mapTo(c))}
  var P=crossPrune(tgt),enc=a=>((a[0]*24+a[1])*24+a[2])*24+a[3];
  var d0=P[enc(now)];if(d0<0||d0>maxLen)return null;if(d0==0)return '';
  var path=[],AXI={U:0,D:0,R:1,L:1,F:2,B:2},res=null;
  function dfs(s,d,lastF){
    if(d==0)return P[enc(s)]==0;
    for(var m=0;m<18;m++){var f=cs.MV[m][0];if(f==lastF)continue;if(lastF&&AXI[f]==AXI[lastF]&&'URF'.indexOf(f)<0&&'URF'.indexOf(lastF)>=0&&false)continue;
      var t=[cs.tbl[s[0]][m],cs.tbl[s[1]][m],cs.tbl[s[2]][m],cs.tbl[s[3]][m]];if(P[enc(t)]>=d)continue;
      path.push(m);if(dfs(t,d-1,f))return true;path.pop()}
    return false}
  dfs(now,d0,null);
  return path.map(m=>cs.MV[m][0]+(cs.MV[m][1]==3?"'":cs.MV[m][1]==2?'2':'')).join(' ');
}
/* rotation that puts colour `face` on the bottom, and how move letters change */
var CROSS_ROT={D:['',{}],U:['z2',{U:'D',D:'U',R:'L',L:'R'}],F:["x'",{F:'D',D:'B',B:'U',U:'F'}],B:['x',{B:'D',D:'F',F:'U',U:'B'}],R:['z',{R:'D',D:'L',L:'U',U:'R'}],L:["z'",{L:'D',D:'R',R:'U',U:'L'}]};
function crossOnBottom(sol,face){var r=CROSS_ROT[face];return {rot:r[0],moves:sol.split(' ').filter(Boolean).map(m=>(r[1][m[0]]||m[0])+m.slice(1)).join(' ')}}

/* ---------- Xcross solver: shortest cross + one F2L pair ---------- */
var XC=null;
function xcInit(){
  if(XC)return XC;var cs=crossInit(),corners=[],idx={};
  for(var x=-2;x<=2;x+=4)for(var y=-2;y<=2;y+=4)for(var z=-2;z<=2;z+=4)for(var a=0;a<3;a++){var p=[x,y,z],nm=[0,0,0];nm[a]=p[a]/2;corners.push({p:p,nm:nm})}
  corners.forEach(function(c,i){idx[c.p.join(',')+'|'+c.nm.join(',')]=i});
  var tbl=corners.map(function(c){return cs.MV.map(function(mq){var f=mq[0],q=mq[1],ax=FD[f][0],s=FD[f][1],p=c.p.slice(),nm=c.nm.slice();if(s*p[ax]>0){for(var t=0;t<q;t++){p=r90(p,ax,-s);nm=r90(nm,ax,-s)}}return idx[p.join(',')+'|'+nm.join(',')]})});
  XC={corners:corners,idx:idx,tbl:tbl,prune:{}};return XC;
}
function xcPrune(tg){// tg: [slotEdge, corner, e1, e2] -> table over 24^4
  var xc=xcInit(),cs=crossInit(),k=tg.join(',');if(xc.prune[k])return xc.prune[k];
  var enc=function(a){return ((a[0]*24+a[1])*24+a[2])*24+a[3]},P=new Int8Array(24*24*24*24).fill(-1),fr=[tg];P[enc(tg)]=0;var d=0;
  while(fr.length){var nx=[];for(var s of fr)for(var m=0;m<18;m++){var t=[cs.tbl[s[0]][m],xc.tbl[s[1]][m],cs.tbl[s[2]][m],cs.tbl[s[3]][m]],e=enc(t);if(P[e]<0){P[e]=d+1;nx.push(t)}}fr=nx;d++}
  xc.prune[k]=P;return P;
}
/* face: cross colour (U..B). slot: the two side colours, e.g. 'FR'. Returns moves ('' if solved) or null if longer than maxLen */
function xcrossSolve(scr,face,slot,maxLen){
  var cs=crossInit(),xc=xcInit();maxLen=maxLen||11;
  var solved=solvedCube(3),st=cubeState(3,scr);
  var cub=function(k){return k.p.map(function(v,i){return k.nm[i]?k.nm[i]*2:v}).join(',')};
  var group=function(set){var g={};set.forEach(function(k){var c=cub(k);(g[c]=g[c]||[]).push(k)});return g};
  var gs=group(solved),gn=group(st);
  var eIdx=function(k){return cs.idx[cub(k)+'|'+k.nm.join(',')]},cIdx=function(k){return xc.idx[cub(k)+'|'+k.nm.join(',')]};
  // find, in grouping g, the sticker of colour `col` on the piece whose colours are exactly `cols`
  var find=function(g,cols,col){for(var c in g){var ks=g[c];if(ks.length!=cols.length)continue;var cc=ks.map(function(k){return k.c}).sort().join('');if(cc==cols.split('').sort().join(''))return ks.find(function(k){return k.c==col})}};
  var sides='FRBLUD'.split('').filter(function(c){return c!=face&&c!=OPP[face]});
  var cross=sides.map(function(s){return [find(gs,face+s,face),find(gn,face+s,face)]});
  var a=slot[0],b=slot[1];
  var se=[find(gs,a+b,a),find(gn,a+b,a)],sc=[find(gs,face+a+b,face),find(gn,face+a+b,face)];
  var tgC=cross.map(function(x){return eIdx(x[0])}),nowC=cross.map(function(x){return eIdx(x[1])});
  var tgP=[eIdx(se[0]),cIdx(sc[0])],nowP=[eIdx(se[1]),cIdx(sc[1])];
  var P1=crossPrune(tgC),P2=xcPrune([tgP[0],tgP[1],tgC[0],tgC[1]]),P3=xcPrune([tgP[0],tgP[1],tgC[2],tgC[3]]);
  var e4=function(a){return ((a[0]*24+a[1])*24+a[2])*24+a[3]};
  var h=function(s){return Math.max(P1[e4([s[0],s[1],s[2],s[3]])],P2[e4([s[4],s[5],s[0],s[1]])],P3[e4([s[4],s[5],s[2],s[3]])])};
  var s0=nowC.concat(nowP);if(h(s0)==0)return '';
  var path=[],AX={U:0,D:0,R:1,L:1,F:2,B:2},ORD='URFDLB';
  function dfs(s,d,lastF){
    if(d==0)return h(s)==0;
    for(var m=0;m<18;m++){var f=cs.MV[m][0];if(f==lastF)continue;if(lastF&&AX[f]==AX[lastF]&&ORD.indexOf(f)<ORD.indexOf(lastF))continue;
      var t=[cs.tbl[s[0]][m],cs.tbl[s[1]][m],cs.tbl[s[2]][m],cs.tbl[s[3]][m],cs.tbl[s[4]][m],xc.tbl[s[5]][m]];if(h(t)>=d)continue;
      path.push(m);if(dfs(t,d-1,f))return true;path.pop()}
    return false}
  for(var d=h(s0);d<=maxLen;d++){path=[];if(dfs(s0,d,null))return path.map(function(m){return cs.MV[m][0]+(cs.MV[m][1]==3?"'":cs.MV[m][1]==2?'2':'')}).join(' ')}
  return null;
}
var OPP={U:'D',D:'U',F:'B',B:'F',R:'L',L:'R'};

if(typeof module!='undefined')module.exports={scramble,randomMove,ftoTurn,FTOSYM,trainScramble,cubeState,netGrid,f2lSolved,uOriented,invert,PLL,OLL,toFaceMoves,cleanMoves,crossSolve,crossOnBottom,xcrossSolve,nxn,applyMoves,solvedCube,moveSpec};
