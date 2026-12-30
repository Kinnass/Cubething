/* CubeTime — app */
{
const VERSION='1.0';
/* the Android app reports its real version (1.<build number>), the web version uses VERSION */
const appVer=()=>{try{if(AB&&AB.versionName)return AB.versionName()}catch(e){}return VERSION};
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const LS={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
const AB=window.AndroidBridge||null;
const I=p=>`<svg viewBox="0 0 24 24" class="ico">${p}</svg>`;
const IC={
  chev:'<path d="m9 6 6 6-6 6"/>',back:'<path d="m15 18-6-6 6-6"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  sort:'<path d="M7 4v16M3.5 16.5 7 20l3.5-3.5M17 20V4M13.5 7.5 17 4l3.5 3.5"/>',check:'<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16.5 9.5"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  share:'<path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 12v6.5A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V12"/>',trash:'<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',tools:'<path d="M14.5 6.5a4 4 0 0 0 5 5L12 19a2.1 2.1 0 0 1-3-3l7.5-7.5a4 4 0 0 1-2-2zM4 4l4 4"/>',
  more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  timer:'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.6 2.2M9.5 2.5h5"/>',cube:'<path d="M12 2.5 20.5 7v10L12 21.5 3.5 17V7z M3.5 7 12 11.5 20.5 7M12 11.5v10"/>',
  list:'<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/>',calc:'<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/>',
  cross:'<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',metro:'<path d="M9 3h6l4 18H5zM12 17 17 6"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  palette:'<path d="M12 3a9 9 0 0 0 0 18c1.4 0 2-1 2-2s-1-1.5-1-2.5S14 15 15 15h2a4 4 0 0 0 4-4c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
  chart:'<path d="M3 20.5h18M6.5 17v-5M11.5 17V6M16.5 17v-8"/>',db:'<ellipse cx="12" cy="5.5" rx="7.5" ry="3"/><path d="M4.5 5.5v13c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-13M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"/>',
  cam:'<rect x="2.5" y="6" width="13.5" height="12" rx="2.5"/><path d="m16 10.5 5.5-3.2v9.4L16 13.5"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',display:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>'
};

/* ---------- other timers (Cube X, Twisty Timer, CubeDesk, CSV/JSON exports) ---------- */
function pzFrom(v){const r=pzFrom0(v);return r&&PZN[r]?r:null}
function pzFrom0(v){const s=String(v||'').toLowerCase().replace(/\s+/g,'');if(!s)return null;
  if(CST[s])return CST[s];if(PZN[s])return s;
  const m=s.match(/([2-7])x\1/);const bld=/bld|blind|\bbf/.test(s),oh=/oh|one.?hand/.test(s);
  if(m){const n=m[1]+m[1]+m[1];if(n=='333')return bld?'333bf':oh?'333oh':/fm|fewest/.test(s)?'333fm':'333';return bld&&PZN[n+'bf']?n+'bf':n}
  if(/pyra/.test(s))return'pyram';if(/skewb/.test(s))return'skewb';if(/mega|minx/.test(s))return'minx';if(/sq|square/.test(s))return'sq1';if(/clock/.test(s))return'clock';if(/fto|octa/.test(s))return'fto';
  if(/^(222|444|555|666|777)/.test(s))return s.slice(0,3);if(/^333/.test(s))return bld?'333bf':oh?'333oh':'333';return null}
function parseT(v,ms){if(v==null||v==='')return null;if(typeof v=='number')return isFinite(v)?{t:Math.round(ms?v:v*1000),p:0}:null;
  let s=String(v).trim();let p=0;if(/dnf/i.test(s)){p=2;s=s.replace(/dnf/ig,'').replace(/[()]/g,'')}if(/\+\s*$/.test(s)||/\(\+2\)|\+2/.test(s)){p=p||1;s=s.replace(/\(?\+2?\)?\s*$/,'')}
  s=s.replace(/[()s\s]/g,'').replace(',','.');if(!s)return p==2?{t:0,p}:null;
  let t;if(/^\d+(:\d+){1,2}(\.\d+)?$/.test(s)){t=s.split(':').reduce((a,x)=>a*60+ +x,0)*1000}else if(/^\d+(\.\d+)?$/.test(s)){t=ms&&!s.includes('.')?+s:+s*1000}else return null;
  return{t:Math.round(t),p}}
function parseD(v){if(v==null||v==='')return null;if(typeof v=='number'||/^\d{9,14}(\.\d+)?$/.test(String(v).trim())){const n=+v;return n<1e11?n*1000:n}
  const d=Date.parse(String(v).trim().replace(/^(\d{4}-\d\d-\d\d) /,'$1T'));if(isFinite(d))return d;
  const m=String(v).match(/(\d{1,2})[./](\d{1,2})[./](\d{4})(?:[ ,T]+(\d{1,2}):(\d\d)(?::(\d\d))?)?/);if(m)return new Date(+m[3],+m[2]-1,+m[1],+(m[4]||0),+(m[5]||0),+(m[6]||0)).getTime();return null}
function csvRows(text){const lines=text.replace(/^\uFEFF/,'').split(/\r?\n/).filter(l=>l.trim());if(!lines.length)return[];
  const cnt=c=>lines.slice(0,5).reduce((a,l)=>a+l.split(c).length-1,0);const dl=['\t',';',',','|'].sort((a,b)=>cnt(b)-cnt(a))[0];
  const row=l=>{const o=[];let cur='',q=false;for(let i=0;i<l.length;i++){const ch=l[i];if(q){if(ch=='"'&&l[i+1]=='"'){cur+='"';i++}else if(ch=='"')q=false;else cur+=ch}else if(ch=='"')q=true;else if(ch==dl){o.push(cur);cur=''}else cur+=ch}o.push(cur);return o.map(x=>x.trim())};
  return lines.map(row)}
const KEYS={t:/^(time|times|result|solve.?time|duration|value|ms|millis|time.?ms|time.?millis|time.?msec|elapsed|final.?time|raw.?time|solve)$/,s:/scr|scramble/,d:/date|timestamp|created|when|day|^at$|started|ended/,p:/pen|dnf|plus|\+2|state|status/,c:/comment|note|remark/,z:/puzzle|event|cube|category|type|scr.?type|discipline/,n:/session|group|folder|list/};
function colOf(names,k){const i=names.findIndex(n=>KEYS[k].test(n));return i<0?null:i}
function objsToSolves(arr,ctx){/* arr of plain objects */const out=[];
  for(const o of arr){if(!o||typeof o!='object')continue;const ks=Object.keys(o),low=ks.map(k=>k.toLowerCase().replace(/[^a-z0-9+]/g,''));
    const g=k=>{const i=colOf(low,k);return i==null?undefined:o[ks[i]]};let tv=g('t');const msK=low.some(k=>/ms|millis/.test(k));
    if(tv==null||typeof tv=='object')continue;let ms=msK||(typeof tv=='number'&&Number.isInteger(tv)&&tv>=1000);
    const r=parseT(tv,ms);if(!r)continue;let p=r.p;low.forEach((k,i)=>{if(!KEYS.p.test(k))return;const pv=o[ks[i]];if(pv==null||pv===false||pv===''||pv===0&&!/pen/.test(k))return;const ps=String(pv).toLowerCase();
      if(pv===true){p=/dnf/.test(k)?2:Math.max(p,1);return}if(/dnf|^2$|^-1$/.test(ps))p=2;else if(/\+2|plus|^1$|^2000$/.test(ps))p=Math.max(p,1)});
    out.push({t:r.t,p,d:parseD(g('d')),s:String(g('s')||''),c:g('c')?String(g('c')):'',pz:pzFrom(g('z'))||ctx.pz,n:g('n')!=null&&typeof g('n')!='object'?String(g('n')):ctx.n})}
  return out}
function collectJson(j,ctx,out){if(Array.isArray(j)){if(j.some(x=>x&&typeof x=='object'&&!Array.isArray(x)))out.push(...objsToSolves(j,ctx));j.forEach(x=>{if(x&&typeof x=='object')for(const[k,v]of Object.entries(x))if(v&&typeof v=='object')collectJson(v,{n:x.name||x.title||x.sessionName||ctx.n,pz:pzFrom(x.puzzle||x.event||x.cube||x.type||x.category)||ctx.pz},out)});return}
  if(j&&typeof j=='object')for(const[k,v]of Object.entries(j))if(v&&typeof v=='object')collectJson(v,{n:j.name||j.title||(/^\d+$/.test(k)||/solve|time|result|data|session/i.test(k)?ctx.n:k),pz:pzFrom(j.puzzle||j.event||j.cube||j.type||j.category)||pzFrom(k)||ctx.pz},out)}
function importGeneric(text){let rows=[];text=String(text||'').trim();
  let j=null;try{j=JSON.parse(text)}catch(e){}
  if(j&&typeof j=='object')collectJson(j,{n:null,pz:null},rows);
  else{let r=csvRows(text);if(!r.length)throw 0;const nrm=x=>x.toLowerCase().replace(/[^a-z0-9+]/g,'');
    /* the header may come after a label line (Cube X files start with "document:") */
    const hi=r.slice(0,5).findIndex(x=>x.length>1&&x.some(h=>KEYS.t.test(nrm(h))));const hasHead=hi>=0;
    if(hasHead){const H=r[hi];rows=objsToSolves(r.slice(hi+1).filter(v=>v.length>1).map(v=>Object.fromEntries(H.map((h,i)=>[h,v[i]]))),{n:null,pz:null})}
    else if(r[0].length==1&&/:\s*$/.test(r[0][0]))r=r.slice(1);
    else{/* no header: Twisty Timer style "time;scramble;date[;DNF/+2]" or just a list of times */
      const w=Math.max(...r.map(x=>x.length));let ti=-1,bestN=0;for(let i=0;i<w;i++){const n=r.filter(x=>parseT(x[i])&&/[\d]/.test(x[i])&&!/^\d{9,}$/.test(x[i])).length;if(n>bestN){bestN=n;ti=i}}
      if(!hasHead){if(ti<0||bestN<r.length*.5)throw 0;const ints=r.every(x=>/^\d+$/.test(x[ti]||''));const ms=ints&&r.some(x=>+x[ti]>=1000);
      for(const x of r){const t=parseT(x[ti],ms);if(!t)continue;let d=null,s='',p=t.p,c='';
        x.forEach((v,i)=>{if(i==ti||!v)return;const dd=/\d{4}|\d{9,}/.test(v)&&!/[RUFLDB]'?2?\s+[RUFLDB]/.test(v)?parseD(v):null;
          if(dd&&!d)d=dd;else if(/^(dnf|\+2|1|2)$/i.test(v)&&i>ti){if(/dnf|2/i.test(v)&&!/\+2/.test(v))p=2;else p=Math.max(p,1)}else if(/[RUFLDBrufldbxyz/\\(]/.test(v)&&/\s/.test(v)&&!s)s=v;else if(!c&&i>ti)c=v});
        rows.push({t:t.t,p,d,s,c,pz:null,n:null})}}}}
  rows=rows.filter(x=>isFinite(x.t)&&x.t>=0&&(x.t>0||x.p==2));if(!rows.length)throw 0;
  const have=new Set(state.solves.map(x=>x.s+'|'+x.d+'|'+x.t)),byKey=new Map();let base=Date.now()-rows.length*60000,ns=0,nv=0,fx=0,dup=0;
  const bySD=new Map();state.solves.forEach(x=>{if(x.s)bySD.set(x.s+'|'+x.d,x)});
  rows.forEach((x,i)=>{if(!x.d)x.d=base+i*60000});
  for(const x of rows){if(have.has(x.s+'|'+x.d+'|'+x.t)){dup++;continue}const pz=x.pz||'333',k=(x.n||'')+'|'+pz;
    const old=x.s&&bySD.get(x.s+'|'+x.d);if(old){if(old.t==x.t*1000||old.t!=x.t&&old.pz==pz){old.t=x.t;old.p=x.p;op('v',old.id,strip(old));fx++;if(!byKey.has(k)){const os=state.sessions.find(y=>y.id==old.sid);if(os)byKey.set(k,os)}}continue}
    let s=byKey.get(k);
    if(!s){const nm=('Cube X · '+(x.n||PZN[pz]||pz)).slice(0,40);s=state.sessions.find(y=>y.name==nm&&y.puzzle==pz);if(!s){s=newSes({name:nm,puzzle:pz,type:'std'});putSession(s);ns++}byKey.set(k,s)}
    const so={id:rid(),sid:s.id,t:x.t,p:x.p,d:x.d,s:x.s,pz};if(x.c)so.c=x.c;state.solves.push(so);op('v',so.id,strip(so));nv++}
  state.solves.sort((a,b)=>a.d-b.d);saveLocal();return[byKey.size,nv,fx,dup]}

/* ---------- settings ---------- */
const ACC=[['#3d6cff','#5aa9ff'],['#ff4f45','#ffa23a'],['#0f9f63','#7fd45a'],['#f0357f','#ff8a5c'],['#008f95','#36d1c4'],['#7b55ff','#c06bff'],['#e0a100','#ffd447'],['#5a5f6e','#8f95a5']];
const BGP=[['#0f2027','#2c5364',160],['#141e30','#243b55',180],['#ff7e5f','#feb47b',135],['#8360c3','#2ebf91',135],['#00c6ff','#0072ff',150],['#f953c6','#b91d73',135],['#11998e','#38ef7d',135],['#232526','#414345',180],['#ffecd2','#fcb69f',135],['#a1c4fd','#c2e9fb',160]];
const DEF={theme:'system',accent:0,acc1:'#3d6cff',acc2:'#5aa9ff',grad:true,
  bgMode:'none',bgColor:'#16181f',bgG1:'#0f2027',bgG2:'#2c5364',bgAng:160,bgDim:.25,bgBlur:0,bgText:'auto',
  insp:false,inspSec:15,inspDown:true,inspAlert:'voice',cancel:true,hold:.3,input:'timer',update:'realtime',prec:3,hideUI:true,haptic:true,awake:true,
  tcol:'auto',tcolC:'#ffffff',tsize:1,ssize:1,scrFont:'mono',draw:true,showStats:true,showAfter:true,confirmDel:true,
  cardAvgs:'ao5 ao12 ao100',statAvgs:'mo3 ao5 ao12 ao25 ao50 ao100 ao1000',markBW:true,
  cur:null};
let state=LS.get('cl.state',null);
const newSes=(o={})=>Object.assign({id:rid(),name:'3x3',type:'std',puzzle:'333',phases:4,pn:['Cross','F2L','OLL','PLL'],created:Date.now()},o);
if(!state||!Array.isArray(state.sessions)||!state.sessions.length)state={sessions:[newSes({name:'Default Session'})],solves:[]};
let S=Object.assign({},DEF,LS.get('cl.cfg',{}));
if(!state.sessions.find(s=>s.id==S.cur))S.cur=state.sessions[0].id;
let queue=LS.get('cl.q',[]);
const ui=Object.assign({tab:'timer',sort:'new',q:'',trend:{t:1,a5:1,a12:1},setPage:''},LS.get('cl.ui',{}));
let timerOnly=false,selMode=false,sel=new Set(),lastId=null,curScr='',prevScrs=[],showN=300,searchOn=!!ui.q;

const ses=()=>state.sessions.find(s=>s.id==S.cur)||state.sessions[0];
const solvesOf=id=>state.solves.filter(s=>s.sid==id);
const strip=o=>{const r={...o};delete r.id;return r};
function saveLocal(){if(!LS.set('cl.state',state))toast('Storage full: copy a backup in Settings → Data');LS.set('cl.cfg',S)}
function saveUI(){LS.set('cl.ui',ui)}
let bulkQ=null;
function op(k,id,d){if(!DB_ON)return;if(bulkQ){bulkQ.push({k,id,d:d==null?null:JSON.parse(JSON.stringify(d))});return}queue=queue.filter(o=>!(o.k==k&&o.id==id));queue.push({k,id,d:d==null?null:JSON.parse(JSON.stringify(d))});LS.set('cl.q',queue);flush()}
let cfgT=0;
function setCfg(k,v){S[k]=v;saveLocal();applyTheme();clearTimeout(cfgT);cfgT=setTimeout(()=>op('cfg','main',S),700)}
function putSolve(s){const i=state.solves.findIndex(x=>x.id==s.id);if(i<0)state.solves.push(s);else state.solves[i]=s;saveLocal();op('v',s.id,strip(s))}
function delSolves(ids){const set=new Set(ids);const hadV=state.solves.some(s=>s.vid&&set.has(s.id));state.solves=state.solves.filter(s=>!set.has(s.id));saveLocal();for(const id of ids)op('v',id,null);if(hadV)setTimeout(vidPrune,300)}
function putSession(s){const i=state.sessions.findIndex(x=>x.id==s.id);if(i<0)state.sessions.push(s);else state.sessions[i]=s;saveLocal();op('s',s.id,strip(s))}

/* ---------- sync with Claude account (web version only) ---------- */
const DB_ON=!AB;
/* many changes at once (imports): queue them together instead of rewriting the sync queue for every solve */
function bulk(fn){bulkQ=[];try{return fn()}finally{const b=bulkQ;bulkQ=null;if(b.length){const ks=new Set(b.map(o=>o.k+'|'+o.id));queue=queue.filter(o=>!ks.has(o.k+'|'+o.id)).concat(b);LS.set('cl.q',queue);flush()}}}
let DB=null,BASE='',flushing=false,sync=AB?'app':'local';
const pathOf=o=>o.k=='v'?BASE+'/'+o.id:o.k=='s'?BASE+'/lists/sessions/'+o.id:BASE+'/lists/settings/main';
function setSync(v){sync=v;const el=$('#syncSt');if(el)renderSync(el)}
function renderSync(el){const m={app:['ok','Saved in the app on this phone. Copy a backup now and then.'],local:['','Saved in this browser only'],loading:['','Connecting to your Claude account…'],synced:['ok','Synced to your Claude account'],error:['err','Sync paused, will retry. Your times are safe here.']}[sync];el.className='sync '+m[0];el.innerHTML='<b></b>'+m[1]}
async function flush(){
  if(!DB||flushing)return;flushing=true;
  try{while(queue.length){const o=queue[0];const ref=DB.doc(pathOf(o));if(o.d==null)await ref.delete();else await ref.set(o.d);queue=queue.filter(x=>x!==o);LS.set('cl.q',queue)}setSync('synced')}
  catch(e){console.warn(e);setSync('error');setTimeout(()=>{flushing=false;flush()},8000);return}
  flushing=false;
}
function applyOp(o){
  if(o.k=='v'){state.solves=state.solves.filter(s=>s.id!=o.id);if(o.d)state.solves.push({...o.d,id:o.id})}
  else if(o.k=='s'){state.sessions=state.sessions.filter(s=>s.id!=o.id);if(o.d)state.sessions.push({...o.d,id:o.id})}
  else if(o.d)S=Object.assign({},DEF,o.d);
}
const withTO=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error('timeout')),ms))]);
async function initDb(){
  if(AB)return;
  try{
    if(!window.claude||!window.claude.use){setSync('local');return}
    const db=await claude.use('db'),u=await claude.use('user');if(!db||!u){setSync('local');return}
    const id=await u.id();if(!id){setSync('local');return}
    BASE='data/users/'+id;setSync('loading');
    const [a,b,c]=await withTO(Promise.all([db.collection(BASE).get(),db.collection(BASE+'/lists/sessions').get(),db.doc(BASE+'/lists/settings/main').get()]),15000);
    DB=db;
    if(!a.docs.length&&!b.docs.length&&!c.exists){
      if(a.metadata&&a.metadata.fromCache){flush();return}
      for(const s of state.sessions)queue.push({k:'s',id:s.id,d:strip(s)});
      for(const s of state.solves)queue.push({k:'v',id:s.id,d:strip(s)});
      queue.push({k:'cfg',id:'main',d:{...S}});LS.set('cl.q',queue);
    }else{
      const prevPz=ses().puzzle;
      state.solves=a.docs.map(d=>({...d.data(),id:d.id}));
      const ss=b.docs.map(d=>({...d.data(),id:d.id}));if(ss.length)state.sessions=ss;
      if(c.exists)S=Object.assign({},DEF,c.data());
      for(const o of queue)applyOp(o);
      state.solves.sort((x,y)=>x.d-y.d);state.sessions.sort((x,y)=>(x.created||0)-(y.created||0));
      if(!state.sessions.length)state.sessions=[newSes({name:'Default Session'})];
      if(!state.sessions.find(s=>s.id==S.cur))S.cur=state.sessions[0].id;
      saveLocal();applyTheme();if(ses().puzzle!=prevPz)newScr();render();
    }
    flush();
  }catch(e){console.warn(e);setSync('local')}
}

/* ---------- stats ---------- */
const val=s=>s.p==2?Infinity:s.t+(s.p==1?2000:0);
function meanOf(v){if(!v.length)return NaN;if(v.includes(Infinity))return Infinity;return v.reduce((s,x)=>s+x,0)/v.length}
function avgOf(v){const n=v.length;if(!n)return NaN;if(n<5)return meanOf(v);const tr=Math.ceil(n*.05),a=[...v].sort((x,y)=>x-y),m=a.slice(tr,n-tr);if(m.includes(Infinity))return Infinity;return m.reduce((s,x)=>s+x,0)/m.length}
const parseAvgs=str=>String(str).toLowerCase().split(/[\s,]+/).map(t=>{const m=t.match(/^(ao|mo)(\d+)$/);return m&&+m[2]>=3&&+m[2]<=10000?{k:t,n:+m[2],mo:m[1]=='mo'}:null}).filter(Boolean);
const calcA=(v,a)=>a.mo?meanOf(v):avgOf(v);
const curA=(v,a)=>v.length>=a.n?calcA(v.slice(-a.n),a):NaN;
function rolling(v,a){const o=new Array(v.length).fill(NaN);
  if(a.mo){let s=0,inf=0;for(let i=0;i<v.length;i++){if(v[i]===Infinity)inf++;else s+=v[i];if(i>=a.n){if(v[i-a.n]===Infinity)inf--;else s-=v[i-a.n]}if(i>=a.n-1)o[i]=inf?Infinity:s/a.n}return o}
  if(a.n>200&&v.length>3000){for(let i=a.n-1;i<v.length;i+=Math.max(1,Math.floor(v.length/400)))o[i]=avgOf(v.slice(i-a.n+1,i+1));o[v.length-1]=avgOf(v.slice(-a.n));return o}
  for(let i=a.n-1;i<v.length;i++)o[i]=avgOf(v.slice(i-a.n+1,i+1));return o}
function bestOf(arr){let b=NaN,bi=-1;arr.forEach((x,i)=>{if(!isNaN(x)&&(isNaN(b)||x<b)){b=x;bi=i}});return[b,bi]}
/* FMC sessions count moves, not time: a value of 28000 is 28 moves, a mean can be 28.33 */
let FMV=false;
const fmSes=s=>!!s&&s.puzzle=='333fm'&&!timerOnly;
const setFMV=s=>{FMV=fmSes(s)&&solvesOf(s.id).every(x=>x.fm!==undefined)};
function fmt(ms,p){if(ms===Infinity)return 'DNF';if(ms==null||isNaN(ms))return '–';if(FMV){const m=ms/1000;return Number.isInteger(m)?String(m):m.toFixed(2)}p=p??S.prec;const f=10**p,u=Math.floor(ms/(1000/f)+1e-6),sec=u/f;if(sec>=60){const m=Math.floor(sec/60);return m+':'+(sec-m*60).toFixed(p).padStart(p+3,'0')}return sec.toFixed(p)}
const lab=s=>s.p==2?'DNF':s.fm!=null?String(s.fm):fmt(val(s))+(s.p==1?'+':'');
function sessMean(v){const ok=v.filter(x=>x!==Infinity);return ok.length?ok.reduce((a,b)=>a+b,0)/ok.length:NaN}
function parseTime(t){t=String(t).trim();if(!t)return null;if(/^dnf$/i.test(t))return{t:0,p:2};const plus=/\+$/.test(t);t=t.replace(/\+$/,'');let ms;
  if(/^\d+$/.test(t)){const n=+t;ms=n<100?n*10:n<10000?(Math.floor(n/100)+(n%100)/100)*1000:(Math.floor(n/10000)*60+Math.floor(n/100)%100+(n%100)/100)*1000}
  else if(t.includes(':')){const[m,s]=t.split(':');ms=(+m*60+ +s)*1000}else ms=+t*1000;
  if(!isFinite(ms)||ms<0)return null;return{t:Math.round(ms),p:plus?1:0}}

/* ---------- ui helpers ---------- */
let toastT=0;function toast(t,ms=2000){const e=$("#toast");e.textContent=t;e.classList.add("on");clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove("on"),ms)}
function ask(text,yes='Delete'){return new Promise(res=>{$('#dlgT').textContent=text;$('#dlgY').textContent=yes;$('#dlg').classList.add('on');const done=v=>{$('#dlg').classList.remove('on');$('#dlgY').onclick=$('#dlgN').onclick=null;res(v)};$('#dlgY').onclick=()=>done(true);$('#dlgN').onclick=()=>done(false)})}
async function confirmDel(t){return !S.confirmDel||ask(t)}
async function copy(t){if(AB&&AB.copy){AB.copy(t);toast('Copied');return}try{await navigator.clipboard.writeText(t);toast('Copied')}catch(e){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');toast('Copied')}catch(_){toast('Copy failed')}a.remove()}}
function share(t){if(AB&&AB.share){AB.share(t);return}copy(t)}
function saveFile(name,text){if(AB&&AB.saveFile){const r=AB.saveFile(name,text);toast(r?'Saved to Downloads: '+name:'Could not save the file');return}copy(text)}
function pickFile(accept,cb,asData){const f=$('#fileIn');f.accept=accept;f.value='';f.onchange=()=>{const file=f.files[0];if(!file)return;const r=new FileReader();r.onload=()=>cb(r.result,file);r.onerror=()=>toast('Could not read the file');asData?r.readAsDataURL(file):r.readAsText(file)};f.click()}
let sheetStack=[];
function openSheet(title,html,bind,opts={}){const sh=$('#sheet');clearTimeout(sheetT);const was=sh.classList.contains('on');sh.classList.toggle('swap',was);if(was)void sh.offsetWidth;sh.style.transform='';sh.innerHTML=`<div class="sh-h"><button class="grab" data-close aria-label="Close"><i></i></button><div class="sh-r">${opts.back?`<button class="btn sm" data-back>Back</button>`:'<span style="min-width:64px"></span>'}<h3>${esc(title)}</h3><span style="min-width:64px"></span></div></div>${html}`;sh.classList.add('on');$('#back').classList.add('on');sh.scrollTop=0;$('[data-close]',sh).onclick=closeSheet;const b=$('[data-back]',sh);if(b)b.onclick=opts.back;bind&&bind(sh)}
let sheetT=0;function closeSheet(){const sh=$('#sheet');sh.style.transition='';sh.style.transform='';sh.classList.remove('on','swap');$('#back').classList.remove('on');clearTimeout(sheetT);sheetT=setTimeout(()=>{if(!sh.classList.contains('on'))sh.innerHTML=''},350);render()}
/* close a sheet the way its own close button would (some sheets stop a timer or metronome first) */
const dismissSheet=()=>{const c=$('#sheet [data-close]');if(c)c.click();else closeSheet()};
$('#back').onclick=dismissSheet;
/* pull the sheet down to close it: by its top bar at any scroll position, or anywhere once it is scrolled to the top */
{const sh=$('#sheet');let y0=null,dy=0,t0=0,bar=false,live=false;
  const start=(y,target)=>{if(target.closest('input,select,textarea,canvas,button:not(.grab)'))return;bar=!!target.closest('.sh-h');if(!bar&&sh.scrollTop>0)return;y0=y;dy=0;t0=performance.now();live=false};
  const move=(y,e)=>{if(y0==null)return;const d=y-y0;if(!live){if(d<6){if(d<-6)y0=null;return}if(!bar&&sh.scrollTop>0){y0=null;return}live=true;sh.style.transition='none'}
    dy=Math.max(0,d-6);sh.style.transform=`translateY(${dy}px)`;if(e&&e.cancelable)e.preventDefault()};
  const end=()=>{if(y0==null)return;y0=null;if(!live)return;live=false;sh.style.transition='';const fast=dy/(performance.now()-t0)>.6;
    if(dy>90||(fast&&dy>30))dismissSheet();else{sh.style.transform='';sh.dataset.drag='1';setTimeout(()=>delete sh.dataset.drag,50)}};
  sh.addEventListener('touchstart',e=>start(e.touches[0].clientY,e.target),{passive:true});
  sh.addEventListener('touchmove',e=>move(e.touches[0].clientY,e),{passive:false});
  sh.addEventListener('touchend',end);sh.addEventListener('touchcancel',end);
  sh.addEventListener('mousedown',e=>start(e.clientY,e.target));
  addEventListener('mousemove',e=>move(e.clientY,null));addEventListener('mouseup',end);
  sh.addEventListener('click',e=>{if(sh.dataset.drag){e.stopPropagation();e.preventDefault()}},true);
}
const sheetOpen=()=>$('#sheet').classList.contains('on')||$('#dlg').classList.contains('on');
function pzIcon(pz){
  const n=CN[pz];
  if(n){const m=Math.min(n,5),c=20/m;let s='';for(let i=0;i<m;i++)for(let j=0;j<m;j++)s+=`<rect x="${2+i*c+.6}" y="${2+j*c+.6}" width="${c-1.2}" height="${c-1.2}" rx="${c*.2}" fill="currentColor"/>`;return `<svg viewBox="0 0 24 24">${s}</svg>`}
  const P={pyram:'<path d="M12 3 22 20H2Z M7 11.5h10 M12 3v17 M4.5 15.8h12.5" class="ico"/>',skewb:'<rect x="3" y="3" width="18" height="18" rx="2" class="ico"/><path d="M12 3 21 12 12 21 3 12Z" class="ico"/>',minx:'<path d="M12 2.5 21.5 9.4 17.9 20.5H6.1L2.5 9.4Z M12 7.5l4.3 3.1-1.6 5H9.3l-1.6-5Z" class="ico"/>',clock:'<circle cx="12" cy="12" r="9.5" class="ico"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/><path d="M12 12V6.5" class="ico"/>',fto:'<path d="M12 2 22 12 12 22 2 12Z M2 12h20 M12 2v20" class="ico"/>',sq1:'<rect x="3" y="3" width="18" height="18" rx="2" class="ico"/><path d="M21 9.6 12 12 21 14.4M14.4 21 12 12 9.6 21M3 14.4 12 12 3 9.6M9.6 3 12 12 14.4 3" class="ico"/>'};
  return `<svg viewBox="0 0 24 24">${P[pz]||''}</svg>`;
}
const pzGrid=cur=>`<div class="pzg">${PZ.map(([k,n])=>`<button data-pz="${k}" class="${k==cur?'on':''}">${pzIcon(k)}${n}</button>`).join('')}</div>`;
const TYPES={std:'Standard',multi:'Multiphase',comp:'Comp sim',play:'Playground'};
/* scramble picture: a net for cubes, pzPreview (preview.js) for the other events */
const pv=(pz,sc)=>!sc?'':CN[pz]?netSVG(CN[pz],sc):(window.pzPreview?pzPreview(pz,sc):'');
const sesLabel=x=>(TYPES[x.type]||'Standard')+' · '+(PZN[x.puzzle]||x.puzzle)+(x.train&&CN[x.puzzle]==3?' · '+TRN[x.train]:'');

/* ---------- theme & background ---------- */
/* logo: white version on light, blue version on dark, see-through cube on a custom background */
function logoSrc(){if(S.bgMode!='none')return 'img/logo-cube.png';const dark=S.theme=='dark'||(S.theme=='system'&&matchMedia('(prefers-color-scheme: dark)').matches);return dark?'img/logo-dark.png':'img/logo-light.png'}
function lum(hex){const m=String(hex).match(/^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})/i);if(!m)return .5;const c=[1,2,3].map(i=>{let v=parseInt(m[i],16)/255;return v<=.04?v/12.9:((v+.055)/1.055)**2.4});return .2126*c[0]+.7152*c[1]+.0722*c[2]}
function applyTheme(){
  const r=document.documentElement;
  if(S.theme=='light'||S.theme=='dark')r.dataset.cl=S.theme;else delete r.dataset.cl;
  const[a,b]=S.accent=='custom'?[S.acc1,S.acc2]:(ACC[S.accent]||ACC[0]);
  r.style.setProperty('--ac',a);r.style.setProperty('--ac2',b);r.classList.toggle('flat',!S.grad);
  if(S.tcol=='auto')document.body.style.removeProperty('--tc');else document.body.style.setProperty('--tc',S.tcol=='accent'?'var(--ac)':S.tcolC);
  r.style.setProperty('--ts',S.tsize);r.style.setProperty('--ss',S.ssize);r.style.setProperty('--scrf',S.scrFont=='sans'?'var(--sans)':'var(--mono)');
  const bl=$('#bgl'),dim=$('#bgdim'),app=$('#app');let on=S.bgMode!='none',l=.5;
  if(S.bgMode=='solid'){bl.style.background=S.bgColor;l=lum(S.bgColor)}
  else if(S.bgMode=='gradient'){bl.style.background=`linear-gradient(${S.bgAng}deg,${S.bgG1},${S.bgG2})`;l=(lum(S.bgG1)+lum(S.bgG2))/2}
  else if(S.bgMode=='image'){const img=LS.get('cl.bgimg',null);if(img&&img.d){bl.style.background=`#000 url("${img.d}") center/cover no-repeat`;l=img.l??.3}else on=false}
  document.body.classList.toggle('bgon',on);
  bl.style.filter=S.bgBlur?`blur(${S.bgBlur}px)`:'none';
  const dimC=S.bgMode=='image'?S.bgDim:S.bgDim*.6;const eff=l*(1-dimC);
  const txt=S.bgText=='light'?'L':S.bgText=='dark'?'D':(eff>.35?'D':'L');
  dim.style.background=txt=='L'?`rgba(0,0,0,${dimC})`:`rgba(255,255,255,${dimC})`;
  document.body.classList.toggle('bgL',on&&txt=='L');document.body.classList.toggle('bgD',on&&txt=='D');
  document.body.classList.toggle('nohide',!S.hideUI);
  const dark=on?txt=='L':(S.theme=='dark'||(S.theme=='system'&&matchMedia('(prefers-color-scheme: dark)').matches));
  $('meta[name=theme-color]').content=on?(S.bgMode=='solid'?S.bgColor:S.bgMode=='gradient'?S.bgG1:'#000000'):dark?'#000000':'#f2f3f7';
  if(AB&&AB.setDark)try{AB.setDark(!!dark,$('meta[name=theme-color]').content)}catch(e){}
  if(AB&&AB.keepAwake)try{AB.keepAwake(!!S.awake)}catch(e){}
}
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',applyTheme)}catch(e){}

/* ---------- scramble ---------- */
const sesTrain=s=>CN[s.puzzle]==3&&s.puzzle!='333bf'&&s.puzzle!='333fm'?s.train:null;
function genScr(s){s=s||ses();return sesTrain(s)?trainScramble(s.train,{pll:s.pllSet,oll:s.ollSet}):scramble(s.puzzle)}
function newScr(){if(curScr)prevScrs.push(curScr);if(prevScrs.length>20)prevScrs.shift();curScr=timerOnly?'':genScr();renderTimer()}
$('#newScr').onclick=newScr;
$('#prevScr').onclick=()=>{if(prevScrs.length){curScr=prevScrs.pop();renderTimer()}else toast('No earlier scramble')};
$('#todayBtn').onclick=()=>todaySheet();
$('#copyScr').onclick=()=>curScr&&copy(curScr);
$('#editScr').onclick=()=>openSheet('Own scramble',`<p class="mut" style="margin-top:0">Type or paste a scramble for the next solve.</p><textarea id="ownS">${esc(curScr)}</textarea><button id="ownOk" class="btn pri" style="margin-top:10px;width:100%">Use scramble</button>`,sh=>{$('#ownOk',sh).onclick=()=>{curScr=$('#ownS',sh).value.trim().replace(/[ \t]+/g,' ');closeSheet()}});
$('#draw').onclick=()=>{if(!curScr)return;const n=CN[ses().puzzle],pvw=pv(ses().puzzle,curScr);openSheet('Scramble',`<div class="scrl" style="white-space:${ses().puzzle=='minx'?'pre-line':'normal'}">${esc(curScr)}</div>${pvw?`<div style="margin:14px auto 0;max-width:340px">${pvw}</div>`:''}${n==3?`<button id="xs" class="btn" style="width:100%;margin-top:14px">${I(IC.cross)}Solve the cross</button>`:''}`,sh=>{const b=$('#xs',sh);if(b)b.onclick=()=>crossTool(curScr)})};
$('#mini').onclick=()=>go('stats');
$('#sesBtn').onclick=()=>go('sessions');
$('#pzBtn').onclick=puzzleSheet;
$('#algBtn').onclick=()=>go('algs');
$('#exitTO').onclick=()=>{timerOnly=false;newScr()};
/* each session remembers the last scramble per puzzle, so switching away and back loses nothing */
const scrMem={};
function switchPuzzle(s,pz){if(s.puzzle==pz)return;if(s.id==S.cur&&curScr)scrMem[s.id+'|'+s.puzzle]=curScr;s.puzzle=pz;putSession(s);
  if(s.id==S.cur){const m=scrMem[s.id+'|'+pz];if(curScr)prevScrs.push(curScr);curScr=m||genScr(s);renderTimer()}}
function puzzleSheet(){
  const s=ses();
  const body=()=>`${pzGrid(s.puzzle)}${CN[s.puzzle]==3&&!['333bf','333fm'].includes(s.puzzle)?`<div class="sh-s">SCRAMBLE TYPE</div><div class="chips" id="trn"><button data-t="" class="${!s.train?'on':''}">Normal</button>${TRAIN.map(([k,t])=>`<button data-t="${k}" class="${s.train==k?'on':''}">${t}</button>`).join('')}</div>${s.train=='pll'?caseChips('PLL cases','pllSet',Object.keys(PLL),s):''}${s.train=='oll'?caseChips('OLL cases','ollSet',Object.keys(OLL),s):''}<p class="mut" style="font-size:13px">Training scrambles are built from inverse algorithms, so the last layer case is random but the scramble can look familiar.</p>`:''}`;
  const bind=sh=>{
    $$('[data-pz]',sh).forEach(b=>b.onclick=()=>{switchPuzzle(s,b.dataset.pz);re(sh)});
    $$('#trn [data-t]',sh).forEach(b=>b.onclick=()=>{s.train=b.dataset.t||undefined;putSession(s);newScr();re(sh)});
    bindCaseChips(sh,s,()=>{putSession(s);newScr()});
  };
  const re=sh=>{const st=sh.scrollTop;$('#pzBody',sh).innerHTML=body();bind(sh);sh.scrollTop=st};
  openSheet('Puzzle','<div id="pzBody">'+body()+'</div>',bind);
}
function caseChips(title,key,keys,s){const set=new Set(s[key]||[]);return `<div class="sh-s">${title.toUpperCase()} <span style="font-weight:500">(none picked = all)</span></div><div class="chips" data-set="${key}">${keys.map(k=>`<button data-c="${k}" class="${set.has(k)?'on':''}">${k}</button>`).join('')}</div>`}
function bindCaseChips(sh,s,cb){$$('[data-set]',sh).forEach(g=>$$('[data-c]',g).forEach(b=>b.onclick=()=>{const k=g.dataset.set,set=new Set(s[k]||[]);set.has(b.dataset.c)?set.delete(b.dataset.c):set.add(b.dataset.c);s[k]=[...set];b.classList.toggle('on');cb()}))}

/* ---------- timer engine ---------- */
const tEl=$('#time'),subEl=$('#sub'),tz=$('#tz');
const T={st:'idle',t0:0,i0:0,hold:0,next:'run',pen:0,splits:[],al:{}};
let actx=null;
function beep(n=1){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();for(let i=0;i<n;i++){const o=actx.createOscillator(),g=actx.createGain();o.frequency.value=880;o.connect(g);g.connect(actx.destination);const t=actx.currentTime+i*.18;g.gain.setValueAtTime(.25,t);g.gain.exponentialRampToValueAtTime(.001,t+.14);o.start(t);o.stop(t+.15)}}catch(e){}}
function say(t,n){if(S.inspAlert=='off')return;if(S.inspAlert=='voice'){if(AB&&AB.speak){try{AB.speak(t);return}catch(e){}}if(window.speechSynthesis){try{speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(t));return}catch(e){}}}beep(n)}
const buzz=(ms=12)=>{if(!S.haptic)return;if(AB&&AB.vibrate){try{AB.vibrate(ms)}catch(e){}return}if(navigator.vibrate)try{navigator.vibrate(ms)}catch(e){}};
const useInsp=()=>S.insp&&!timerOnly;
function focus(on){document.body.classList.toggle('focus',on)}
const inspEl=()=>(performance.now()-T.i0)/1000;
function inspText(e){const L=S.inspSec;if(S.inspDown){if(e<L)return String(Math.ceil(L-e));return e<L+2?'+2':'DNF'}return String(Math.floor(e))}
function loop(){
  if(T.st=='idle')return;
  if(T.st=='running'){const e=performance.now()-T.t0;tEl.textContent=S.update=='realtime'?fmt(e):S.update=='tenths'?fmt(Math.floor(e/100)*100,1):S.update=='seconds'?String(Math.floor(e/1000)):'Solving'}
  else if(T.i0&&(T.st=='inspect'||T.next=='runI')){const e=inspEl(),L=S.inspSec;if(T.st=='inspect')tEl.textContent=inspText(e);const a1=Math.round(L*8/15),a2=Math.round(L*12/15);if(e>=a1&&!T.al[1]){T.al[1]=1;say(a1==8?'Eight seconds':a1+' seconds',1)}if(e>=a2&&!T.al[2]){T.al[2]=1;say(a2==12?'Twelve seconds':a2+' seconds',2)}}
  requestAnimationFrame(loop);
}
function down(){
  if(sheetOpen()||S.input=='typing'&&!timerOnly||fmSes(ses()))return;
  if(actx&&actx.state=='suspended')actx.resume();
  if(T.st=='running'){
    const e=performance.now()-T.t0,s=ses(),ph=s.type=='multi'&&!timerOnly?Math.max(1,s.phases||1):1;
    T.splits.push(Math.round(e));
    if(T.splits.length<ph){buzz();subEl.textContent=`${esc((s.pn||[])[T.splits.length]||'Phase '+(T.splits.length+1))} · ${T.splits.length+1}/${ph}`;return}
    stop(Math.round(e));return;
  }
  if(T.st=='idle'){if(useInsp()){T.st='arm';return}hold('run');return}
  if(T.st=='inspect'){hold('runI');return}
}
function hold(next){
  T.next=next;T.st='hold';tEl.classList.remove('insp');tEl.classList.add('red');
  const ready=()=>{T.st='ready';tEl.classList.remove('red');tEl.classList.add('grn');if(next=='run')tEl.textContent=fmt(0);if(S.hideUI)focus(true);buzz()};
  clearTimeout(T.hold);if(S.hold<=0)ready();else T.hold=setTimeout(ready,S.hold*1000);
}
function up(){
  if(T.st=='arm'){startInsp();return}
  if(T.st=='hold'){clearTimeout(T.hold);tEl.classList.remove('red');if(T.next=='runI'){T.st='inspect';tEl.classList.add('insp')}else{T.st='idle';renderTimer()}return}
  if(T.st=='ready'){start();return}
}
function startInsp(){T.st='inspect';T.i0=performance.now();T.al={};tEl.classList.add('insp');tEl.textContent=inspText(0);subEl.textContent='Inspection';$('#cancelInsp').hidden=!S.cancel;focus(true);requestAnimationFrame(loop)}
function start(){
  T.pen=0;if(T.next=='runI'){const e=inspEl();T.pen=e>S.inspSec+2?2:e>S.inspSec?1:0}
  T.st='running';T.t0=performance.now();T.splits=[];T.i0=0;tEl.classList.remove('grn','red','insp');$('#cancelInsp').hidden=true;
  const s=ses();subEl.textContent=s.type=='multi'&&!timerOnly&&s.phases>1?`${esc((s.pn||[])[0]||'Phase 1')} · 1/${s.phases}`:'';if(S.hideUI)focus(true);requestAnimationFrame(loop);
}
function cancelInsp(){T.st='idle';T.i0=0;clearTimeout(T.hold);tEl.classList.remove('insp','red','grn');$('#cancelInsp').hidden=true;focus(false);renderTimer()}
function addSolve(t,p,sp){
  const s=ses(),so={id:rid(),sid:s.id,t,p,d:Date.now(),s:curScr,pz:s.puzzle};if(sp)so.sp=sp;
  if(dailyArm&&dailyArm.s==curScr&&dailyArm.pz==s.puzzle&&dailyArm.k==dayKey(so.d))so.dly=dailyArm.k;dailyArm=null;
  const prevBest=bestOf(solvesOf(s.id).map(val))[0],had=streakInfo().today;
  putSolve(so);lastId=so.id;
  if(!had){const n=streakInfo().cur;setTimeout(()=>toast(n>1?n+' day streak! Keep it going':'Streak started! Solve tomorrow to keep it',2600),2100)}
  if(so.dly)setTimeout(()=>toast('Daily scramble done: '+lab(so)),so.dly&&had?0:4800);
  if(p!=2&&(isNaN(prevBest)||val(so)<prevBest)&&solvesOf(s.id).length>1)toast('New best single! '+fmt(val(so)));
  if(s.type=='comp'){const v=solvesOf(s.id);if(v.length%5==0)toast('Round average: '+fmt(avgOf(v.slice(-5).map(val))))}
  if(curScr)prevScrs.push(curScr);curScr=genScr(s);renderTimer();
}
function stop(t){
  T.st='idle';focus(false);buzz(20);tEl.classList.remove('grn','red','insp');
  if(timerOnly){tEl.textContent=fmt(t);subEl.textContent='';return}
  addSolve(t,T.pen,ses().type=='multi'&&T.splits.length>1?T.splits.slice():null);
}
tz.addEventListener('pointerdown',e=>{if(e.target.closest('#cancelInsp,#typeBox,#fmBox'))return;if(e.button>0)return;e.preventDefault();down()});
tz.addEventListener('pointerup',e=>{if(e.target.closest('#cancelInsp,#typeBox,#fmBox'))return;up()});
tz.addEventListener('pointercancel',()=>{if(['hold','ready','arm'].includes(T.st))up()});
tz.addEventListener('contextmenu',e=>e.preventDefault());
$('#cancelInsp').addEventListener('pointerdown',e=>e.stopPropagation());
$('#cancelInsp').onclick=cancelInsp;
document.addEventListener('keydown',e=>{
  if(ui.tab!='timer'||sheetOpen()||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||''))return;
  if(T.st=='running'){e.preventDefault();down();return}
  if(e.code=='Escape'&&(T.st=='inspect'||T.next=='runI')){cancelInsp();return}
  if(e.code=='Space'){e.preventDefault();if(!e.repeat)down()}
});
document.addEventListener('keyup',e=>{if(e.code=='Space'&&ui.tab=='timer'&&!sheetOpen())up()});
function typeAdd(){const r=parseTime($('#typeIn').value);if(!r){toast('Type a time like 1234, 12.34 or DNF');return}$('#typeIn').value='';addSolve(r.t,r.p,null)}
$('#typeOk').onclick=typeAdd;$('#typeIn').addEventListener('keydown',e=>{if(e.key=='Enter')typeAdd()});

/* ---------- render: timer ---------- */
function renderTimer(){
  const s=ses(),n=CN[s.puzzle],v=solvesOf(s.id),fm=fmSes(s)&&!!window.FMC,typing=S.input=='typing'&&!timerOnly&&!fm;setFMV(s);
  $('#sesName').textContent=s.name;renderStreakBtn();
  $('#pzName').textContent=(PZN[s.puzzle]||s.puzzle)+(sesTrain(s)?' · '+TRN[s.train]:'')+(s.type=='comp'?` · ${v.length%5+1}/5`:'');
  $('#banner').hidden=!timerOnly;
  const pend=!timerOnly&&!curScr&&!sesTrain(s)&&RS.has(s.puzzle)&&!fm;$('#scr').textContent=timerOnly?'':pend?'Generating random-state scramble…':curScr;$('#scr').classList.toggle('pend',pend);$('#scr').classList.toggle('minx',s.puzzle=='minx');$('#scr').hidden=fm;
  $('.scrbar').classList.toggle('off',!!timerOnly);$('.scrbar').hidden=fm;
  tEl.hidden=typing||fm;$('#typeBox').hidden=!typing;$('#fmBox').hidden=!fm;if(fm){$('#fmBox').innerHTML=FMC.box(s);FMC.bindBox($('#fmBox'))}else $('#fmBox').innerHTML='';
  if(T.st=='idle'&&fm){subEl.textContent='';$('#after').innerHTML=''}
  else if(T.st=='idle'){
    const last=v.find(x=>x.id==lastId);
    if(!timerOnly){tEl.textContent=last?lab(last):fmt(0);
      if(last&&last.sp){const d=last.sp.map((x,i)=>x-(i?last.sp[i-1]:0));subEl.textContent=d.map(x=>fmt(x)).join(' · ')}else subEl.textContent='';}
    const af=$('#after');
    if(last&&!timerOnly&&S.showAfter){af.innerHTML=`<button class="btn ${last.p==0?'on':''}" data-p="0">OK</button><button class="btn ${last.p==1?'on':''}" data-p="1">+2</button><button class="btn ${last.p==2?'on':''}" data-p="2">DNF</button><button class="btn" data-a="note">Note</button><button class="btn dan" data-a="del" aria-label="Delete">${I(IC.trash)}</button>`;
      $$('[data-p]',af).forEach(b=>b.onclick=()=>{putSolve({...last,p:+b.dataset.p});renderTimer()});
      $('[data-a=note]',af).onclick=()=>detail(last.id);
      $('[data-a=del]',af).onclick=async()=>{if(await confirmDel('Delete this solve?')){delSolves([last.id]);lastId=null;renderTimer()}};
    }else af.innerHTML='';
  }
  const showD=S.draw,showS=S.showStats;$('#draw').hidden=!showD;$('#mini').hidden=!showS;$('#botRow').classList.toggle('one',!(showD&&showS));$('#botRow').hidden=!showD&&!showS||fm;
  if(showD)$('#draw').innerHTML=curScr&&!timerOnly&&pv(s.puzzle,curScr)?pv(s.puzzle,curScr):`<div class="mut" style="display:grid;place-items:center;gap:6px;font-size:13px"><div style="width:38px;color:var(--ink)">${pzIcon(s.puzzle)}</div>${timerOnly?'Timer only':'No preview'}</div>`;
  if(showS){const vals=v.map(val),A=parseAvgs(S.cardAvgs).slice(0,3);
    $('#mini').innerHTML=A.map(a=>[a.k.toUpperCase(),curA(vals,a)]).concat([['MEAN',sessMean(vals)]]).map(([k,x])=>`<div class="st"><span class="cap">${k}</span><b>${fmt(x)}</b></div>`).join('')}
  requestAnimationFrame(centerTime);
}

/* keep the time in the middle of the screen, without covering the scramble or the buttons */
function centerTime(){
  if(ui.tab!='timer'||document.body.classList.contains('focus'))return;
  const box=$('#tz'),r=box.getBoundingClientRect();if(!r.height)return;
  const el=!$('#fmBox').hidden?$('#fmBox'):tEl.hidden?$('#typeBox'):tEl,top=r.top+el.offsetTop,bot=top+el.offsetHeight;// offsets ignore the transform
  const want=window.innerHeight/2-(top+bot)/2,sub=subEl.offsetHeight+22;
  const lo=r.top+14-top,hi=r.bottom-6-sub-bot;
  box.style.setProperty('--ty',Math.round(Math.max(Math.min(lo,0),Math.min(hi,want)))+'px');
}
addEventListener('resize',()=>requestAnimationFrame(centerTime));
/* ---------- solve detail ---------- */
function detail(id){
  const s=state.solves.find(x=>x.id==id);if(!s)return;
  const n=CN[s.pz],se=state.sessions.find(x=>x.id==s.sid)||ses(),pn=se.pn||[];
  const sp=s.sp?s.sp.map((x,i)=>x-(i?s.sp[i-1]:0)):null;
  const text=x=>`${lab(x)}   ${x.s||''}\n${new Date(x.d).toLocaleString()}${x.c?'\n'+x.c:''}`;
  openSheet('Time Detail',`
    <div class="row"><div class="big" id="dT" style="font-size:42px">${esc(lab(s))}</div><span class="sp"></span><span class="chip">${esc(PZN[s.pz]||s.pz)}</span><div style="width:26px">${pzIcon(s.pz)}</div></div>
    <div class="mut" style="font-family:var(--mono);font-size:13px">${esc(new Date(s.d).toLocaleString([],{dateStyle:'medium',timeStyle:'short'}))}${s.p==1?' · raw '+fmt(s.t):''}</div>
    <div class="scrl ${s.pz=='minx'?'minx':''}" style="margin-top:12px">${esc(s.s||'No scramble')}</div>${s.sol!=null?`<div class="sh-s">SOLUTION${s.fm!=null?' · '+s.fm+' MOVES':''}${s.dur?' · '+Math.floor(s.dur/60000)+':'+String(Math.floor(s.dur/1000)%60).padStart(2,'0')+' USED':''}</div><div class="scrl" style="white-space:pre-line">${esc(s.steps||s.sol||'–')}</div>${s.steps&&s.sol?`<div class="scrl" style="margin-top:6px">${esc(s.sol)}</div>`:''}`:''}
    ${s.dly?`<div class="mut" style="margin-top:8px;font-size:13px">Daily scramble of ${esc(new Date(s.dly+'T12:00:00').toLocaleDateString([],{dateStyle:'medium'}))}</div>`:''}
    ${s.vid||s.an?`<div class="sh-s">VIDEO ANALYSIS</div><div id="dVid" class="vid"><div class="mut" style="padding:14px">Loading…</div></div>`:''}
    ${s.s&&pv(s.pz,s.s)?`<div style="margin:12px auto 0;max-width:300px">${pv(s.pz,s.s)}</div>`:''}
    <div class="row" style="justify-content:center;margin-top:12px" id="dPen">${s.fm!==undefined?'':['OK','+2','DNF'].map((t,i)=>`<button data-p="${i}" class="btn sm ${s.p==i?'pri':''}">${t}</button>`).join('')}</div>
    ${sp?`<div class="sh-s">SPLITS</div><div class="bars">${sp.map((x,i)=>`<div class="bar"><span>${esc(pn[i]||'Phase '+(i+1))}</span><div><i style="width:${(x/s.t*100).toFixed(1)}%"></i></div><em>${fmt(x)}</em></div>`).join('')}</div>`:''}
    <div class="row" style="margin-top:14px"><button id="dCopy" class="btn sm tint">${I(IC.copy)}Copy Solve</button><button id="dShare" class="btn sm tint">${I(IC.share)}Share Solve</button><span class="sp"></span><button id="dDel" class="btn sm dan tint" aria-label="Delete">${I(IC.trash)}</button></div>
    ${n==3&&s.s?`<button id="dX" class="btn sm" style="margin-top:8px">${I(IC.cross)}Cross solutions</button>`:''}
    <div class="sh-s">SESSION</div><select id="dSes">${state.sessions.map(x=>`<option value="${esc(x.id)}" ${x.id==s.sid?'selected':''}>${esc(x.name)}</option>`).join('')}</select>
    <div class="sh-s">COMMENT</div><textarea id="dNote" placeholder="Add a comment (lockup, skip, new PB…)">${esc(s.c||'')}</textarea>`,sh=>{
      const cur=()=>state.solves.find(y=>y.id==id);if(s.vid||s.an)anBox(sh,s);
      $$('#dPen button',sh).forEach(b=>b.onclick=()=>{const x={...cur(),p:+b.dataset.p};putSolve(x);$$('#dPen button',sh).forEach(z=>z.classList.toggle('pri',z==b));$('#dT',sh).textContent=lab(x)});
      let nt=0;$('#dNote',sh).oninput=e=>{clearTimeout(nt);const v=e.target.value;nt=setTimeout(()=>putSolve({...cur(),c:v}),400)};
      $('#dNote',sh).onblur=e=>{clearTimeout(nt);const c=cur();if(c&&(c.c||'')!=e.target.value)putSolve({...c,c:e.target.value})};
      $('#dSes',sh).onchange=e=>{putSolve({...cur(),sid:e.target.value});toast('Moved')};
      $('#dCopy',sh).onclick=()=>copy(text(cur()));$('#dShare',sh).onclick=()=>share(text(cur()));
      const x=$('#dX',sh);if(x)x.onclick=()=>crossTool(s.s);
      $('#dDel',sh).onclick=async()=>{if(await confirmDel('Delete this solve?')){delSolves([id]);if(lastId==id)lastId=null;closeSheet()}};
    });
}
/* average detail (csTimer-like) */
function avgDetail(list,a,title){
  const vals=list.map(val);let lo=-1,hi=-1;
  if(!a.mo&&list.length>=5){const tr=Math.ceil(list.length*.05),idx=vals.map((x,i)=>[x,i]).sort((p,q)=>p[0]-q[0]||p[1]-q[1]);var trimmed=new Set(idx.slice(0,tr).concat(idx.slice(list.length-tr)).map(x=>x[1]))}else var trimmed=new Set();
  const res=calcA(vals,a),rows=list.map((x,i)=>{const t=trimmed.has(i)?`(${lab(x)})`:lab(x);return {t,x}});
  const txt=`${a.k} ${fmt(res)}\n`+rows.map((r,i)=>`${i+1}. ${r.t}   ${r.x.s||''}`).join('\n');
  openSheet(title||a.k,`<div class="big" style="font-size:40px">${fmt(res)}</div><div class="mut" style="font-size:13px">${a.mo?'Mean of':'Average of'} ${a.n}${!a.mo&&list.length>=5?`, best and worst ${trimmed.size/2} removed`:''}</div>
    <div class="card" style="margin-top:12px;padding:6px 12px">${rows.map((r,i)=>`<button class="it" data-i="${i}" style="padding:9px 0"><span class="mut" style="font-family:var(--mono);width:2.6em">${i+1}.</span><b style="font-family:var(--mono);width:6em">${esc(r.t)}</b><span class="mut" style="flex:1;font-family:var(--mono);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(r.x.s||'')}</span></button>`).join('')}</div>
    <button id="aCopy" class="btn tint" style="margin-top:12px;width:100%">${I(IC.copy)}Copy list</button>`,sh=>{$('#aCopy',sh).onclick=()=>copy(txt);$$('[data-i]',sh).forEach(b=>b.onclick=()=>detail(list[+b.dataset.i].id))});
}

/* ---------- times ---------- */
function renderTimes(){
  const el=$('#v-times'),s=ses(),all=solvesOf(s.id);let v=all;
  const q=ui.q.trim().toLowerCase();
  if(searchOn&&q)v=v.filter(x=>lab(x).includes(q)||(x.c||'').toLowerCase().includes(q)||(x.s||'').toLowerCase().includes(q));
  const srt={new:(a,b)=>b.d-a.d,old:(a,b)=>a.d-b.d,fast:(a,b)=>val(a)-val(b)||a.d-b.d,slow:(a,b)=>val(b)-val(a)||b.d-a.d}[ui.sort];v=[...v].sort(srt);
  const vals=all.map(val),ok=vals.filter(x=>x!==Infinity),bs=ok.length?Math.min(...ok):NaN,ws=ok.length>2?Math.max(...ok):NaN;
  el.innerHTML=`
    <div class="hdr">${selMode?`<button id="tAll" class="btn sm tint">Select All</button><span class="sp"></span><button id="tCan" class="btn sm">Cancel</button>`:`<span class="sp"></span><button id="tSrch" class="ibtn" aria-label="Search">${I(IC.search)}</button><button id="tSort" class="ibtn" aria-label="Sort">${I(IC.sort)}</button><button id="tSel" class="ibtn" aria-label="Select">${I(IC.check)}</button>`}</div>
    <h1>${selMode?'Select Solves':'Session Times'}</h1>
    <button class="sesrow" id="tSes">${I('<rect x="7" y="7" width="13" height="13" rx="2.5"/><path d="M4 15.5V6.5A2.5 2.5 0 0 1 6.5 4h9"/>')}<span style="flex:1">${esc(s.name)}</span><span class="mut" style="font-weight:500;font-size:14px">${all.length} solves · ${{new:'Newest',old:'Oldest',fast:'Fastest',slow:'Slowest'}[ui.sort]}</span></button>
    ${searchOn?`<input id="tQ" type="search" placeholder="Search times, comments, scrambles" value="${esc(ui.q)}" style="margin-top:10px">`:''}
    ${v.length?`<div class="grid">${v.slice(0,showN).map(x=>{const vv=val(x);return `<button class="tm ${sel.has(x.id)?'sel':''} ${S.markBW&&vv===bs?'best':''} ${S.markBW&&vv===ws?'worst':''}" data-id="${esc(x.id)}">${x.c?'<i></i>':''}${esc(lab(x))}</button>`}).join('')}</div>${v.length>showN?`<div class="row" style="justify-content:center;margin-top:12px"><button id="tMore" class="btn">Show more (${v.length-showN} left)</button></div>`:''}`:`<div class="empty">${q&&searchOn?'No solves match that search.':'No solves yet. Go do some, baka.'}</div>`}
    ${selMode?`<div class="selbar"><span style="align-self:center;font-weight:600;padding:0 6px">${sel.size} selected</span><span class="sp"></span><button id="tCopy" class="btn sm tint">${I(IC.copy)}Copy</button><button id="tMove" class="btn sm tint">Move</button><button id="tDel" class="btn sm dan tint" aria-label="Delete selected">${I(IC.trash)}</button></div>`:''}`;
  $('#tSes',el).onclick=()=>go('sessions');
  const qi=$('#tQ',el);if(qi){qi.oninput=()=>{ui.q=qi.value;saveUI();const p=qi.selectionStart;renderTimes();const n=$('#tQ');n.focus();try{n.setSelectionRange(p,p)}catch(e){}}}
  $$('.tm',el).forEach(b=>{let lp=0;
    b.onpointerdown=()=>{lp=setTimeout(()=>{lp=-1;if(!selMode){selMode=true;sel=new Set([b.dataset.id]);buzz();renderTimes()}},500)};
    b.onpointerup=b.onpointerleave=()=>{if(lp>0)clearTimeout(lp)};
    b.onclick=()=>{if(lp===-1){lp=0;return}const id=b.dataset.id;if(selMode){sel.has(id)?sel.delete(id):sel.add(id);renderTimes()}else detail(id)}});
  const m=$('#tMore',el);if(m)m.onclick=()=>{showN+=300;renderTimes()};
  if(!selMode){
    $('#tSel',el).onclick=()=>{selMode=true;sel=new Set();renderTimes()};
    $('#tSrch',el).onclick=()=>{searchOn=!searchOn;if(!searchOn){ui.q='';saveUI()}renderTimes();if(searchOn)$('#tQ').focus()};
    $('#tSort',el).onclick=()=>openSheet('Sort',`<div class="chips">${[['new','Newest'],['old','Oldest'],['fast','Fastest'],['slow','Slowest']].map(([k,t])=>`<button data-s="${k}" class="${ui.sort==k?'on':''}">${t}</button>`).join('')}</div>`,sh=>$$('[data-s]',sh).forEach(b=>b.onclick=()=>{ui.sort=b.dataset.s;saveUI();closeSheet()}));
    return}
  $('#tCan',el).onclick=()=>{selMode=false;sel.clear();renderTimes()};
  $('#tAll',el).onclick=()=>{sel=sel.size==v.length?new Set():new Set(v.map(x=>x.id));renderTimes()};
  $('#tCopy',el).onclick=()=>{const L=state.solves.filter(x=>sel.has(x.id)).sort((a,b)=>a.d-b.d);if(L.length)copy(L.map((x,i)=>`${i+1}. ${lab(x)}   ${x.s||''}`).join('\n'))};
  $('#tDel',el).onclick=async()=>{if(!sel.size)return;if(await ask(`Delete ${sel.size} solve${sel.size>1?'s':''}?`)){delSolves([...sel]);sel.clear();selMode=false;renderTimes()}};
  $('#tMove',el).onclick=()=>{if(!sel.size)return;openSheet('Move to…',state.sessions.filter(x=>x.id!=s.id).map(x=>`<button class="ses" data-m="${esc(x.id)}"><div style="flex:1"><div class="nm">${esc(x.name)}</div><div class="ty">${esc(sesLabel(x))}</div></div><div class="pi">${pzIcon(x.puzzle)}</div></button>`).join('')||'<p class="mut">Make another session first.</p>',sh=>{$$('[data-m]',sh).forEach(b=>b.onclick=()=>{for(const id of sel){const x=state.solves.find(y=>y.id==id);if(x)putSolve({...x,sid:b.dataset.m})}toast(`Moved ${sel.size}`);sel.clear();selMode=false;closeSheet()})})};
}

/* ---------- stats ---------- */
let trendRO=null;
function renderStats(){
  const el=$('#v-stats'),s=ses(),v=solvesOf(s.id),vals=v.map(val);
  if(trendRO){trendRO.disconnect();trendRO=null}
  const head=`<h1>Stats</h1><button class="sesrow" id="sSes">${I('<rect x="7" y="7" width="13" height="13" rx="2.5"/><path d="M4 15.5V6.5A2.5 2.5 0 0 1 6.5 4h9"/>')}<span style="flex:1">${esc(s.name)}</span><span class="mut" style="font-weight:500;font-size:14px">${esc(sesLabel(s))}</span></button>`;
  if(!v.length){el.innerHTML=head+'<div class="empty">No solves in this session yet.</div>';$('#sSes',el).onclick=()=>go('sessions');return}
  const A=parseAvgs(S.statAvgs),a5={k:'ao5',n:5},a12={k:'ao12',n:12},a100={k:'ao100',n:100};
  const r5=rolling(vals,a5),r12=rolling(vals,a12);
  const[b1,i1]=bestOf(vals),[b5,i5]=bestOf(r5),[b12,i12]=bestOf(r12),r100=vals.length>=100?rolling(vals,a100):[],[b100,i100]=bestOf(r100);
  let b5list='';
  if(i5>=4){const w=vals.slice(i5-4,i5+1),srt=w.map((x,i)=>[x,i]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]),lo=srt[0][1],hi=srt[4][1];b5list=v.slice(i5-4,i5+1).map((x,i)=>i==lo||i==hi?`(${esc(lab(x))})`:esc(lab(x))).join('<br>')}
  const dnf=vals.filter(x=>x===Infinity).length,ok=vals.filter(x=>x!==Infinity);
  // custom averages: current + best
  const avgRows=A.filter(a=>vals.length>=a.n).map(a=>{const r=a.n<=1000?rolling(vals,a):null;const[b,bi]=r?bestOf(r):[NaN,-1];return {a,cur:curA(vals,a),best:b,bi}});
  let multi='';
  if(s.type=='multi'){const L=v.filter(x=>x.sp&&x.sp.length==s.phases&&x.p!=2);if(L.length){const avg=[];for(let i=0;i<s.phases;i++)avg.push(L.reduce((a,x)=>a+(x.sp[i]-(i?x.sp[i-1]:0)),0)/L.length);const tot=avg.reduce((a,b)=>a+b,0);multi=`<div class="card w"><span class="cap">AVERAGE SPLITS · ${L.length} SOLVES</span><div class="bars">${avg.map((x,i)=>`<div class="bar"><span>${esc((s.pn||[])[i]||'Phase '+(i+1))}</span><div><i style="width:${(x/tot*100).toFixed(1)}%"></i></div><em>${fmt(x)}</em></div>`).join('')}</div></div>`}}
  let comp='';
  if(s.type=='comp'){const R=[];for(let i=0;i+5<=v.length;i+=5)R.push(v.slice(i,i+5));if(R.length)comp=`<div class="card w"><span class="cap">ROUNDS</span><div class="kv" style="margin-top:6px">${R.slice(-10).reverse().map((r,k)=>`<button data-round="${R.length-k-1}"><span class="cap">ROUND ${R.length-k}</span><b>${fmt(avgOf(r.map(val)))}</b><span class="mut" style="font-family:var(--mono);font-size:12px">${r.map(x=>esc(lab(x))).join(' ')}</span></button>`).join('')}</div></div>`}
  let dist='';
  if(ok.length>=5){const so=[...ok].sort((a,b)=>a-b),lo=so[Math.floor(so.length*.02)],hi=so[Math.ceil(so.length*.98)-1];const rng=Math.max(1,(hi-lo)/1000);const step=rng<=6?.5:rng<=15?1:rng<=40?2:5;const st=Math.floor(lo/1000/step)*step;const bins=[];for(let b=st;b<=hi/1000;b+=step)bins.push([b,0]);for(const x of so){const k=Math.floor((x/1000-st)/step);if(k>=0&&k<bins.length)bins[k][1]++}const mx=Math.max(...bins.map(b=>b[1]));
    dist=`<div class="card w"><span class="cap">TIME DISTRIBUTION</span><div class="bars">${bins.map(([b,c])=>`<div class="bar"><span>${b.toFixed(step<1?1:0)}+</span><div><i style="width:${(c/mx*100).toFixed(1)}%"></i></div><em>${c}</em></div>`).join('')}</div></div>`}
  el.innerHTML=head+`
    <div class="sg">
      <div class="card"><span class="cap">CURRENT STATS</span><div class="kv" style="margin-top:6px">${[a5,a12,a100].map(a=>`<button data-cur="${a.n}"><span class="cap">${a.k.toUpperCase()}</span><b>${fmt(curA(vals,a))}</b></button>`).join('')}</div></div>
      <div class="card"><span class="cap">SOLVE COUNT</span><div class="big">${v.length}</div>${dnf?`<div class="mut" style="font-size:13px">${dnf} DNF</div>`:''}<div class="cap" style="margin-top:14px">SESSION MEAN</div><div class="big" style="font-size:24px">${fmt(sessMean(vals))}</div></div>
      <button class="card hero" id="sBest" style="text-align:left"><span class="cap">BEST SINGLE</span><div class="big" style="font-size:34px">${fmt(b1)}</div></button>
      <button class="card" id="sB5" style="text-align:left"><span class="cap">BEST AO5</span><div class="big" style="color:var(--ac)">${fmt(b5)}</div>${b5list?`<div class="list5">${b5list}</div>`:''}</button>
      <div class="card"><span class="cap">BEST STATS</span><div class="kv" style="margin-top:6px"><button data-best="12"><span class="cap">AO12</span><b>${fmt(b12)}</b></button><button data-best="100"><span class="cap">AO100</span><b>${fmt(b100)}</b></button></div></div>
      <div class="card"><span class="cap">WORST / DEVIATION</span><div class="kv" style="margin-top:6px"><div><span class="cap">WORST</span><b>${fmt(ok.length?Math.max(...ok):NaN)}</b></div><div><span class="cap">STD DEV</span><b>${ok.length>1?fmt(Math.sqrt(ok.reduce((a,x)=>a+(x-sessMean(vals))**2,0)/(ok.length-1))):'–'}</b></div></div></div>
      ${avgRows.length?`<div class="card w"><span class="cap">AVERAGES · CURRENT / BEST</span><div class="avgs">${avgRows.map((r,k)=>`<button data-avg="${k}"><span class="cap">${r.a.k.toUpperCase()}</span><b>${fmt(r.cur)}</b><small>best ${fmt(r.best)}</small></button>`).join('')}</div></div>`:''}
      <div class="card w"><span class="cap">TIME TREND</span><div class="lg">${[['t','Times','var(--mut)'],['a5','ao5','var(--ac)'],['a12','ao12','#ff9a3d']].map(([k,t,c])=>`<button data-k="${k}" class="${ui.trend[k]?'on':''}"><b style="background:${c}"></b>${t}</button>`).join('')}</div><svg id="trend" role="img" aria-label="Time trend chart"></svg></div>
      ${multi}${comp}${dist}
    </div>`;
  $('#sSes',el).onclick=()=>go('sessions');
  $('#sBest',el).onclick=()=>i1>=0&&detail(v[i1].id);
  $('#sB5',el).onclick=()=>i5>=4&&avgDetail(v.slice(i5-4,i5+1),a5,'Best ao5');
  $$('[data-cur]',el).forEach(b=>b.onclick=()=>{const n=+b.dataset.cur;if(v.length>=n)avgDetail(v.slice(-n),{k:'ao'+n,n},'Current ao'+n)});
  $$('[data-best]',el).forEach(b=>b.onclick=()=>{const n=+b.dataset.best,i=n==12?i12:i100;if(i>=n-1)avgDetail(v.slice(i-n+1,i+1),{k:'ao'+n,n},'Best ao'+n)});
  $$('[data-avg]',el).forEach(b=>b.onclick=()=>{const r=avgRows[+b.dataset.avg];openSheet(r.a.k,`<div class="chips"><button id="ac">Current ${r.a.k}</button>${r.bi>=0?`<button id="ab">Best ${r.a.k}</button>`:''}</div>`,sh=>{$('#ac',sh).onclick=()=>avgDetail(v.slice(-r.a.n),r.a,'Current '+r.a.k);const bb=$('#ab',sh);if(bb)bb.onclick=()=>avgDetail(v.slice(r.bi-r.a.n+1,r.bi+1),r.a,'Best '+r.a.k)})});
  $$('[data-round]',el).forEach(b=>b.onclick=()=>{const i=+b.dataset.round;avgDetail(v.slice(i*5,i*5+5),a5,'Round '+(i+1))});
  $$('.lg button',el).forEach(b=>b.onclick=()=>{ui.trend[b.dataset.k]=ui.trend[b.dataset.k]?0:1;saveUI();b.classList.toggle('on');draw()});
  const svg=$('#trend',el);
  function draw(){
    const W=svg.clientWidth,H=200,pl=44,pr=6,pt=8,pb=18;if(!W)return;
    const series=[];if(ui.trend.t)series.push([vals,'var(--mut)',1.2]);if(ui.trend.a5)series.push([r5,'var(--ac)',2.2]);if(ui.trend.a12)series.push([r12,'#ff9a3d',2.2]);
    const all=series.flatMap(x=>x[0]).filter(x=>isFinite(x));if(!all.length){svg.innerHTML='';return}
    const srt=[...all].sort((a,b)=>a-b);let lo=srt[0],hi=srt[Math.max(0,Math.ceil(srt.length*.98)-1)];if(hi-lo<100){hi+=50;lo-=50}
    const n=vals.length,X=i=>pl+(n<2?0:i/(n-1))*(W-pl-pr),Y=y=>pt+(1-(Math.min(y,hi)-lo)/(hi-lo))*(H-pt-pb);
    let g='';for(let k=0;k<=3;k++){const y=lo+(hi-lo)*k/3,yy=Y(y);g+=`<line x1="${pl}" x2="${W-pr}" y1="${yy}" y2="${yy}" stroke="var(--line)"/><text x="${pl-6}" y="${yy+4}" text-anchor="end" font-size="11" fill="var(--mut)" font-family="JetBrains Mono,monospace">${(y/1000).toFixed(hi-lo<3000?2:1)}</text>`}
    g+=`<text x="${pl}" y="${H-3}" font-size="11" fill="var(--mut)">1</text><text x="${W-pr}" y="${H-3}" font-size="11" text-anchor="end" fill="var(--mut)">${n}</text>`;
    for(const[d,c,w]of series){let p='',pen=false;d.forEach((y,i)=>{if(!isFinite(y)){pen=false;return}p+=(pen?'L':'M')+X(i).toFixed(1)+' '+Y(y).toFixed(1);pen=true});g+=`<path d="${p}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`}
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML=g;
  }
  trendRO=new ResizeObserver(draw);trendRO.observe(svg);
}

/* ---------- sessions ---------- */
function renderSessions(){
  const el=$('#v-sessions');
  const L=[...state.sessions].sort((a,b)=>(b.pin?1:0)-(a.pin?1:0));
  el.innerHTML=`<div class="hdr"><span class="sp"></span><button id="sTools" class="btn sm tint">${I(IC.tools)}Tools</button></div><h1>Sessions</h1>
    ${L.map(x=>`<div class="ses ${x.id==S.cur?'on':''}"><button style="flex:1;display:flex;align-items:center;gap:12px;text-align:left" data-go="${esc(x.id)}"><div style="flex:1"><div class="nm">${esc(x.name)}${x.pin?'<span class="badge">PINNED</span>':''}</div><div class="ty">${esc(sesLabel(x))}</div><div class="ty" style="margin-top:6px">${solvesOf(x.id).length} Solves</div></div><div class="pi">${pzIcon(x.puzzle)}</div></button><button class="ed" data-ed="${esc(x.id)}" aria-label="Edit session">${I(IC.more)}</button></div>`).join('')}
    <button id="sNew" class="btn pri fab">${I(IC.plus)}New Session</button>`;
  $$('[data-go]',el).forEach(b=>b.onclick=()=>{setCfg('cur',b.dataset.go);lastId=null;selMode=false;prevScrs=[];curScr='';newScr();go('timer')});
  $$('[data-ed]',el).forEach(b=>b.onclick=()=>editSession(b.dataset.ed));
  $('#sNew',el).onclick=()=>editSession(null);
  $('#sTools',el).onclick=tools;
}
function editSession(id){
  const ex=id?state.sessions.find(x=>x.id==id):null;
  const d=ex?{...ex,pn:[...(ex.pn||[])]}:newSes({name:''});
  const body=()=>`
    <div class="sh-s">NAME</div><input id="eN" value="${esc(d.name)}" placeholder="e.g. OH practice" maxlength="40">
    <div class="sh-s">SESSION TYPE</div><div class="chips" id="eT">${Object.entries(TYPES).map(([k,t])=>`<button data-t="${k}" class="${d.type==k?'on':''}">${t}</button>`).join('')}</div>
    <p class="mut" style="font-size:13px;margin:8px 0 0">${{std:'A normal session for one puzzle.',multi:'Tap during the solve to record splits, for example cross / F2L / OLL / PLL.',comp:'Solves grouped into rounds of 5, with a round average like at a competition.',play:'Switch puzzles freely; each solve keeps its own puzzle.'}[d.type]}</p>
    ${d.type=='multi'?`<div class="sh-s">PHASES</div><div class="step"><button data-ph="-1">−</button><b>${d.phases}</b><button data-ph="1">+</button></div>
      <div class="sh-s">PHASE NAMES</div><div class="grid" style="margin-top:0;grid-template-columns:repeat(2,minmax(0,1fr))">${Array.from({length:d.phases},(_,i)=>`<input data-pn="${i}" value="${esc(d.pn[i]||'')}" placeholder="Phase ${i+1}">`).join('')}</div>`:''}
    <div class="sh-s">PUZZLE</div>${pzGrid(d.puzzle)}
    ${CN[d.puzzle]==3&&!['333bf','333fm'].includes(d.puzzle)?`<div class="sh-s">SCRAMBLE TYPE</div><div class="chips" id="eTr"><button data-t="" class="${!d.train?'on':''}">Normal</button>${TRAIN.map(([k,t])=>`<button data-t="${k}" class="${d.train==k?'on':''}">${t}</button>`).join('')}</div>${d.train=='pll'?caseChips('PLL cases','pllSet',Object.keys(PLL),d):''}${d.train=='oll'?caseChips('OLL cases','ollSet',Object.keys(OLL),d):''}`:''}
    <div class="row" style="margin-top:18px">${ex?`<button id="ePin" class="btn">${d.pin?'Unpin':'Pin'}</button><button id="eDel" class="btn dan tint">${I(IC.trash)}Delete</button>`:''}<span class="sp"></span>${ex?'<span class="mut" style="font-size:13px">Changes save automatically</span>':'<button id="eOk" class="btn pri">Create</button>'}</div>`;
  const bind=sh=>{
    let nT=0;
    $('#eN',sh).oninput=e=>{d.name=e.target.value;clearTimeout(nT);nT=setTimeout(auto,400)};
    $$('#eT button',sh).forEach(b=>b.onclick=()=>{d.type=b.dataset.t;auto();re(sh)});
    $$('#eTr button',sh).forEach(b=>b.onclick=()=>{d.train=b.dataset.t||undefined;auto(true);re(sh)});
    $$('[data-ph]',sh).forEach(b=>b.onclick=()=>{d.phases=Math.max(2,Math.min(8,d.phases+ +b.dataset.ph));auto();re(sh)});
    $$('[data-pn]',sh).forEach(i=>i.oninput=()=>{d.pn[+i.dataset.pn]=i.value;clearTimeout(nT);nT=setTimeout(auto,400)});
    $$('[data-pz]',sh).forEach(b=>b.onclick=()=>{if(ex){switchPuzzle(d,b.dataset.pz);auto()}else d.puzzle=b.dataset.pz;re(sh)});
    bindCaseChips(sh,d,()=>auto(true));
    const ok=$('#eOk',sh);if(ok)ok.onclick=()=>{d.name=d.name.trim()||PZN[d.puzzle];d.pn=d.pn.slice(0,d.phases);putSession(d);if(!ex||S.cur==d.id){setCfg('cur',d.id);lastId=null;curScr='';prevScrs=[]}closeSheet();newScr()};
    if(ex){$('#ePin',sh).onclick=()=>{d.pin=!d.pin;putSession(d);closeSheet()};
      $('#eDel',sh).onclick=async()=>{if(state.sessions.length<2){toast('Keep at least one session');return}const n=solvesOf(d.id).length;if(await ask(`Delete “${d.name}” and its ${n} solve${n==1?'':'s'}?`)){delSolves(solvesOf(d.id).map(x=>x.id));state.sessions=state.sessions.filter(x=>x.id!=d.id);saveLocal();op('s',d.id,null);if(S.cur==d.id)setCfg('cur',state.sessions[0].id);closeSheet();curScr='';newScr()}}}
  };
  /* existing sessions save themselves on every change (phase names you typed survive switching type and back) */
  function auto(rescr){if(!ex)return;const keep={...d,name:d.name.trim()||PZN[d.puzzle]};putSession(keep);Object.assign(ex,keep);if(rescr&&S.cur==d.id){curScr=genScr(keep)}if(S.cur==d.id)renderTimer()}
  const re=sh=>{const st=sh.scrollTop;$('#eBody',sh).innerHTML=body();bind(sh);sh.scrollTop=st};
  openSheet(ex?'Edit Session':'New Session','<div id="eBody">'+body()+'</div>',bind);
}

/* ---------- tools ---------- */
function tools(){
  const T=[['up',IC.cam,'#e5484d','Upload Solve Video','Pick a video of a solve: CubeTime times it and shows where you paused.'],['to',IC.timer,'#3d6cff','Timer Only','Just a timer. No scrambles are shown and solves are not saved.'],['so',IC.cube,'#14b866','Scramble Only','Shows one scramble at a time with a preview. Tap Next for another.'],['sg',IC.list,'#ff9a3d','Scramble Generator','Make several scrambles at once to copy or share.'],['cx',IC.cross,'#f0357f','Cross Solver','Shortest cross for every colour, for the current or a typed scramble.'],['xc',IC.cross,'#0f9f63','Xcross Trainer','Cross plus a pair: practise, or see the shortest xcross for each slot.'],['mt',IC.metro,'#7b55ff','Metronome','Steady beat to practise turning speed (TPS).'],['ca',IC.calc,'#5a5f6e','Calculator','Mean and WCA average of a list of times.']];
  openSheet('Tools',T.map(([k,ic,c,t,d])=>`<button class="ses" data-tool="${k}"><div class="it" style="border:0;padding:0;gap:12px"><span class="ic" style="background:${c}">${I(ic)}</span><div class="lb"><b>${t}</b><small>${d}</small></div></div></button>`).join(''),sh=>{
    $$('[data-tool]',sh).forEach(b=>b.onclick=()=>{const k=b.dataset.tool;
      if(k=='to'){timerOnly=true;closeSheet();curScr='';go('timer');tEl.textContent=fmt(0);subEl.textContent=''}
      if(k=='up')uploadSheet();if(k=='so')scrOnly(ses().puzzle);if(k=='sg')scrGen();if(k=='ca')calc();if(k=='cx')crossTool(curScr);if(k=='xc')xcrossTool(curScr&&CN[ses().puzzle]==3?curScr:'');if(k=='mt')metronome()})});
}
const toolBack=()=>tools();
async function scrOnly(pz){if(RS.has(pz)&&!RS.count(pz))openSheet('Scramble Only','<p class="mut" style="text-align:center;margin:30px 0">Generating random-state scramble…</p>',()=>{},{back:toolBack});const sc=RS.has(pz)?await RS.get(pz):scramble(pz),n=CN[pz];openSheet('Scramble Only',`<select id="soP">${PZ.map(([k,t])=>`<option value="${k}" ${k==pz?'selected':''}>${t}</option>`).join('')}</select><div class="scrl" style="font-size:18px;margin-top:12px;white-space:${pz=='minx'?'pre-line':'normal'}">${esc(sc)}</div>${pv(pz,sc)?`<div style="margin:14px auto 0;max-width:340px">${pv(pz,sc)}</div>`:''}<div class="row" style="margin-top:14px"><button id="soC" class="btn tint">${I(IC.copy)}Copy</button><span class="sp"></span><button id="soN" class="btn pri">Next</button></div>`,sh=>{$('#soP',sh).onchange=e=>scrOnly(e.target.value);$('#soN',sh).onclick=()=>scrOnly($('#soP',sh).value);$('#soC',sh).onclick=()=>copy(sc)},{back:toolBack})}
function scrGen(){let L=[];const opts=PZ.map(([k,t])=>`<option value="${k}" ${k==ses().puzzle?'selected':''}>${t}</option>`).join('')+TRAIN.map(([k,t])=>`<option value="t:${k}">3x3 ${t}</option>`).join('');
  openSheet('Scramble Generator',`<div class="row"><select id="sgP" style="flex:1 1 160px">${opts}</select><input id="sgN" type="number" min="1" max="100" value="5" style="width:84px" aria-label="How many"><button id="sgG" class="btn pri">Generate</button></div><div id="sgOut" style="margin-top:12px"></div>`,sh=>{$('#sgG',sh).onclick=async()=>{const p=$('#sgP',sh).value,n=Math.max(1,Math.min(100,+$('#sgN',sh).value||5)),g=$('#sgG',sh);if(g.disabled)return;g.disabled=true;L=[];try{for(let i=0;i<n;i++){$('#sgOut',sh).innerHTML=`<p class="mut">Generating ${i+1} / ${n}…</p>`;L.push(p.startsWith('t:')?trainScramble(p.slice(2)):RS.has(p)?await RS.get(p):scramble(p))}}finally{g.disabled=false}if(!$('#sgOut',sh).isConnected)return;$('#sgOut',sh).innerHTML=`<div class="scrl"><ol>${L.map(x=>`<li style="white-space:${p=='minx'?'pre-line':'normal'}">${esc(x)}</li>`).join('')}</ol></div><div class="row" style="margin-top:10px"><button id="sgC" class="btn tint">${I(IC.copy)}Copy all</button>${AB?`<button id="sgS" class="btn tint">${I(IC.share)}Share</button>`:''}</div>`;const t=L.map((x,i)=>`${i+1}. ${x}`).join('\n');$('#sgC',sh).onclick=()=>copy(t);const ss=$('#sgS',sh);if(ss)ss.onclick=()=>share(t)}},{back:toolBack})}
function calc(){openSheet('Calculator',`<p class="mut" style="margin-top:0">Times separated by spaces, commas or new lines. DNF for a DNF, add + for a +2 (11.42+).</p><textarea id="caI" placeholder="12.74 11.97 11.80 13.79 11.11"></textarea><div id="caO" class="sg"></div>`,sh=>{const run=()=>{const v=$('#caI',sh).value.split(/[\s,]+/).filter(Boolean).map(t=>{const r=/^dnf$/i.test(t)?{t:0,p:2}:parseTime(/^\d+$/.test(t)?t+'.0':t);return r?(r.p==2?Infinity:r.t+(r.p?2000:0)):null}).filter(x=>x!=null);const ok=v.filter(isFinite);$('#caO',sh).innerHTML=[['COUNT',String(v.length)],['AVERAGE',fmt(avgOf(v))],['MEAN',fmt(meanOf(v))],['BEST',fmt(ok.length?Math.min(...ok):NaN)],['WORST',fmt(v.length?Math.max(...v):NaN)]].map(([k,x])=>`<div class="card"><span class="cap">${k}</span><div class="big" style="font-size:24px">${x}</div></div>`).join('')};$('#caI',sh).oninput=run;run()},{back:toolBack})}
/* Xcross trainer / solver: shortest cross + one F2L pair for every slot */
function xcrossTool(scr){
  const COLN={U:'White',D:'Yellow',F:'Green',B:'Blue',R:'Red',L:'Orange'};
  const AROUND={U:'FRBL',D:'FRBL',F:'URDL',B:'URDL',R:'UFDB',L:'UFDB'};
  let face=LS.get('cl.xcF','D'),hide=LS.get('cl.xcH',true),run=0;
  const body=()=>`<p class="mut" style="margin-top:0">Shortest cross plus one F2L pair (up to 11 moves) for each slot. Trainer mode hides the answers so you can look for the xcross yourself first.</p>
    <textarea id="xcI" style="min-height:70px;font-family:var(--mono)">${esc(scr||'')}</textarea>
    <div class="row" style="margin-top:8px"><button id="xcNew" class="btn pri">New scramble</button><button id="xcCur" class="btn">Current scramble</button><button id="xcGo" class="btn tint">Solve</button></div>
    <div class="sh-s">CROSS COLOUR</div><div class="chips" id="xcF">${'DUFBRL'.split('').map(f=>`<button data-f="${f}" class="${f==face?'on':''}">${COLN[f]}</button>`).join('')}</div>
    <div class="it" style="border:0"><div class="lb">Trainer mode<small>Answers stay hidden until you tap Show.</small></div><button class="tog" id="xcH" aria-pressed="${hide}" aria-label="Trainer mode"></button></div>
    <div id="xcN" style="margin:4px auto 0;max-width:300px"></div><div id="xcO" style="margin-top:10px"></div>`;
  const solve=sh=>{const sc=$('#xcI',sh).value.trim(),id=++run,o=$('#xcO',sh);$('#xcN',sh).innerHTML=sc?netSVG(3,sc):'';if(!sc){o.innerHTML='';return}
    const sides=AROUND[face],slots=[0,1,2,3].map(i=>sides[i]+sides[(i+1)%4]);
    o.innerHTML=`<div class="grp" style="background:var(--bg2)">${slots.map(sl=>`<div class="it" data-sl="${sl}"><span class="ic" style="background:linear-gradient(135deg,${COL[sl[0]]} 50%,${COL[sl[1]]} 50%);border:1px solid #0003"></span><div class="lb"><b>${COLN[sl[0]]}–${COLN[sl[1]]} pair</b><small class="xs">Solving…</small></div></div>`).join('')}</div>`;
    let k=0;const next=()=>{if(id!=run||k>=slots.length)return;const sl=slots[k++],row=$(`[data-sl="${sl}"]`,o);
      const sol=xcrossSolve(sc,face,sl,11),sm=$('.xs',row);
      if(sol==null)sm.textContent='More than 11 moves';
      else{const ob=crossOnBottom(sol,face),len=sol?sol.split(' ').length:0,txt=(ob.rot?ob.rot+' ':'')+(ob.moves||'(already solved)');
        row.dataset.len=len;$('b',row).textContent+=` · ${len} move${len==1?'':'s'}`;
        if(hide){sm.innerHTML=`<button class="btn sm tint">Show</button>`;$('button',sm).onclick=()=>{sm.style.fontFamily='var(--mono)';sm.style.color='var(--ink)';sm.textContent=txt}}
        else{sm.style.fontFamily='var(--mono)';sm.style.color='var(--ink)';sm.textContent=txt}}
      setTimeout(next,20)};setTimeout(next,40)};
  const bind=sh=>{
    $('#xcNew',sh).onclick=async()=>{$('#xcI',sh).value='Generating…';$('#xcI',sh).value=await RS.get('333');solve(sh)};
    $('#xcCur',sh).onclick=()=>{$('#xcI',sh).value=curScr;solve(sh)};
    $('#xcGo',sh).onclick=()=>solve(sh);
    $$('#xcF [data-f]',sh).forEach(b=>b.onclick=()=>{face=b.dataset.f;LS.set('cl.xcF',face);$$('#xcF button',sh).forEach(x=>x.classList.toggle('on',x==b));solve(sh)});
    $('#xcH',sh).onclick=e=>{hide=!hide;LS.set('cl.xcH',hide);e.currentTarget.setAttribute('aria-pressed',hide);solve(sh)};
    if(!scr){const xi=$('#xcI',sh);xi.value=scramble('333');if(!xi.value)RS.get('333').then(v=>{if(xi.isConnected&&!xi.value){xi.value=v;solve(sh)}})}solve(sh)};
  openSheet('Xcross Trainer',body(),bind,{back:toolBack});
}
function crossTool(scr){
  const COLN={U:'White',D:'Yellow',F:'Green',B:'Blue',R:'Red',L:'Orange'};
  openSheet('Cross Solver',`<p class="mut" style="margin-top:0">Shortest cross for each colour (WCA orientation: white top, green front). Each answer starts with the rotation that puts that cross on the bottom.</p><textarea id="cxI" style="min-height:70px;font-family:var(--mono)">${esc(scr||'')}</textarea><div class="row" style="margin-top:8px"><button id="cxR" class="btn pri">Solve</button><button id="cxN" class="btn">Use current scramble</button></div><div id="cxO" style="margin-top:12px"></div>`,sh=>{
    const run=()=>{const s=$('#cxI',sh).value.trim();if(!s){$('#cxO',sh).innerHTML='';return}$('#cxO',sh).innerHTML='<p class="mut">Solving…</p>';
      setTimeout(()=>{let h='';for(const f of 'UDFBRL'){const sol=crossSolve(s,f,8);if(sol==null){h+=`<div class="it"><span class="ic" style="background:${COL[f]};border:1px solid #0003"></span><div class="lb"><b>${COLN[f]}</b><small>More than 8 moves</small></div></div>`;continue}const ob=crossOnBottom(sol,f),len=sol?sol.split(' ').length:0;h+=`<div class="it"><span class="ic" style="background:${COL[f]};border:1px solid #0003"></span><div class="lb"><b>${COLN[f]} · ${len} move${len==1?'':'s'}</b><small style="font-family:var(--mono);color:var(--ink)">${esc((ob.rot?ob.rot+' ':'')+(ob.moves||'(already solved)'))}</small></div></div>`}$('#cxO',sh).innerHTML=`<div class="grp" style="background:var(--bg2)">${h}</div>`},30)};
    $('#cxR',sh).onclick=run;$('#cxN',sh).onclick=()=>{$('#cxI',sh).value=curScr;run()};run()});
}
let metro=null;
function metronome(){
  let bpm=LS.get('cl.bpm',120);
  const stopM=()=>{if(metro){clearInterval(metro);metro=null}};
  openSheet('Metronome',`<div class="metro"><div class="big" id="mB">${bpm}</div><div class="mut">beats per minute · ${(bpm/60).toFixed(1)} TPS if one turn per beat</div><input type="range" id="mR" min="30" max="600" step="5" value="${bpm}" style="width:100%"><div class="row"><span class="dot" id="mD"></span></div><button id="mP" class="btn pri" style="min-width:140px">Start</button></div>`,sh=>{
    const R=$('#mR',sh),P=$('#mP',sh),D=$('#mD',sh);
    const tick=()=>{try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();const o=actx.createOscillator(),g=actx.createGain();o.frequency.value=1200;o.connect(g);g.connect(actx.destination);const t=actx.currentTime;g.gain.setValueAtTime(.3,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);o.start(t);o.stop(t+.06)}catch(e){}D.classList.add('on');setTimeout(()=>D.classList.remove('on'),80)};
    const startM=()=>{stopM();metro=setInterval(tick,60000/bpm);P.textContent='Stop'};
    R.oninput=()=>{bpm=+R.value;$('#mB',sh).textContent=bpm;$('.mut',sh).textContent=`beats per minute · ${(bpm/60).toFixed(1)} TPS if one turn per beat`;LS.set('cl.bpm',bpm);if(metro)startM()};
    P.onclick=()=>{if(metro){stopM();P.textContent='Start'}else startM()};
    $('[data-close]',sh).onclick=()=>{stopM();closeSheet()};$('[data-back]',sh).onclick=()=>{stopM();tools()};
  },{back:toolBack});
}

/* ---------- csTimer import / export ---------- */
const CST={'333':'333','222so':'222','222':'222','444wca':'444','444':'444','555wca':'555','555':'555','666wca':'666','666':'666','777wca':'777','777':'777','333oh':'333oh','333ni':'333bf','444bld':'444bf','555bld':'555bf','333fm':'333fm','pyrso':'pyram','pyram':'pyram','skbso':'skewb','skb':'skewb','mgmp':'minx','minx':'minx','clkwca':'clock','clk':'clock','sqrs':'sq1','sq1':'sq1','sq1h':'sq1','fto':'fto'};
const CSTR={'333':'333','222':'222so','444':'444wca','555':'555wca','666':'666wca','777':'777wca','333oh':'333oh','333bf':'333ni','444bf':'444bld','555bf':'555bld','333fm':'333fm','pyram':'pyrso','skewb':'skbso','minx':'mgmp','clock':'clkwca','sq1':'sqrs','fto':'fto'};
function importCsTimer(text){
  const j=JSON.parse(text);let sd={};
  try{sd=j.properties&&j.properties.sessionData;if(typeof sd=='string')sd=JSON.parse(sd)}catch(e){sd={}}sd=sd||{};
  let ns=0,nv=0,dup=0;const have=new Set(state.solves.map(x=>x.s+'|'+x.d));
  for(const key of Object.keys(j).filter(k=>/^session\d+$/.test(k)).sort((a,b)=>+a.slice(7)-+b.slice(7))){
    const arr=Array.isArray(j[key])?j[key]:(()=>{try{return JSON.parse(j[key])}catch(e){return []}})();if(!arr.length)continue;
    const num=key.slice(7),info=sd[num]||{},type=(info.opt&&info.opt.scrType)||info.scrType||'333';
    const pz=CST[type]||(type.startsWith('222')?'222':type.startsWith('444')?'444':type.startsWith('555')?'555':'333');
    const nm=String(info.name??('csTimer '+num)).slice(0,40);let s=null,used=false;const sesFor=()=>{if(!s){s=state.sessions.find(y=>y.name==nm&&y.puzzle==pz);if(!s){s=newSes({name:nm,puzzle:pz,type:pz=='333'&&!CST[type]?'play':'std'});putSession(s)}}if(!used){used=true;ns++}return s};
    for(const e of arr){if(!Array.isArray(e)||!Array.isArray(e[0]))continue;const pen=e[0][0],t=e[0][1];if(!isFinite(t))continue;
      const d=(+e[3]||Date.now()/1000)*1000,sc=String(e[1]||'');if(have.has(sc+'|'+d)){dup++;continue}
      const so={id:rid(),sid:sesFor().id,t:Math.round(t),p:pen==-1?2:pen==2000||pen==1||pen==2?1:0,d,s:sc,pz};if(e[2])so.c=String(e[2]);
      if(e[0].length>2){const c=e[0].slice(2).reverse().map(Number).filter(isFinite);if(c.length){so.sp=c.concat([Math.round(t)])}}
      state.solves.push(so);op('v',so.id,strip(so));nv++}
  }
  state.solves.sort((x,y)=>x.d-y.d);saveLocal();return[ns,nv,0,dup];
}
function exportCsTimer(){
  const out={},sd={};state.sessions.forEach((s,i)=>{const n=i+1;out['session'+n]=solvesOf(s.id).map(x=>{const e=[[x.p==2?-1:x.p==1?2000:0,x.t],x.s||'',x.c||'',Math.floor(x.d/1000)];if(x.sp&&x.sp.length>1)e[0]=e[0].concat(x.sp.slice(0,-1).reverse());return e});sd[n]={name:s.name,opt:{scrType:CSTR[s.puzzle]||'333'},rank:n}});
  out.properties={sessionData:JSON.stringify(sd),sessionN:state.sessions.length};return JSON.stringify(out);
}
function importBackup(text){
  let j=null;text=String(text||'').replace(/^\uFEFF/,'');try{j=JSON.parse(text)}catch(e){
    /* exports with a label in front (Cube X starts with "document:") */
    const i=text.indexOf('{'),k=text.lastIndexOf('}');if(i>=0&&k>i)try{j=JSON.parse(text.slice(i,k+1));text=text.slice(i,k+1)}catch(e2){}}
  const n=x=>x.toLocaleString('en-US'),msg=([a,b,c,d])=>{const p=[];if(b)p.push(`Imported ${n(b)} solve${b==1?'':'s'}`+(a?` into ${a} session${a==1?'':'s'}`:''));if(c)p.push(`fixed ${n(c)} time${c==1?'':'s'}`);if(d)p.push(`${n(d)} already here`);return p.length?(p.join(', ').replace(/^./,x=>x.toUpperCase())):'No solves found'};
  const gen=()=>msg(importGeneric(text));
  if(!j||typeof j!='object')return gen();if(j&&!j.app&&Object.keys(j).some(k=>/^session\d+$/.test(k)))return msg(importCsTimer(text))
  if(!Array.isArray(j.sessions)||!Array.isArray(j.solves))return gen();let a=0,b=0;const hs=new Set(state.sessions.map(x=>x.id)),hv=new Set(state.solves.map(x=>x.id));
  for(const x of j.sessions)if(x&&x.id&&!hs.has(x.id)){putSession({id:String(x.id),name:String(x.name||'Imported').slice(0,40),type:TYPES[x.type]?x.type:'std',puzzle:PZN[x.puzzle]?x.puzzle:'333',phases:+x.phases||4,pn:Array.isArray(x.pn)?x.pn.map(String):[],created:+x.created||Date.now(),...(x.train&&TRN[x.train]?{train:x.train}:{}),...(x.pin?{pin:true}:{})});a++}
  for(const x of j.solves)if(x&&x.id&&!hv.has(x.id)&&isFinite(+x.t)){const so={id:String(x.id),sid:String(x.sid),t:+x.t,p:[0,1,2].includes(+x.p)?+x.p:0,d:+x.d||Date.now(),s:String(x.s||''),pz:PZN[x.pz]?x.pz:'333'};if(x.c)so.c=String(x.c);if(Array.isArray(x.sp))so.sp=x.sp.map(Number);state.solves.push(so);op('v',so.id,strip(so));b++}
  state.solves.sort((x,y)=>x.d-y.d);saveLocal();return `Imported ${a} sessions, ${b} solves`;
}

/* ---------- settings ---------- */
function renderSettings(){
  const el=$('#v-settings'),p=ui.setPage;
  const tog=(k,t,d)=>`<div class="it"><div class="lb">${t}${d?`<small>${d}</small>`:''}</div><button class="tog" data-tg="${k}" aria-pressed="${!!S[k]}" aria-label="${t}"></button></div>`;
  const seg=(k,t,opts,d)=>`<div class="it"><div class="lb">${t}${d?`<small>${d}</small>`:''}</div><div class="seg">${opts.map(([v,l])=>`<button data-sk="${k}" data-sv="${v}" class="${String(S[k])==String(v)?'on':''}">${l}</button>`).join('')}</div></div>`;
  const step=(k,t,d,st,mn,mx,f)=>`<div class="it"><div class="lb">${t}${d?`<small>${d}</small>`:''}</div><div class="step"><button data-st="${k}" data-d="${-st}" data-mn="${mn}" data-mx="${mx}">−</button><b>${f(S[k])}</b><button data-st="${k}" data-d="${st}" data-mn="${mn}" data-mx="${mx}">+</button></div></div>`;
  const range=(k,t,mn,mx,st)=>`<div class="it"><div class="lb">${t}</div><input type="range" min="${mn}" max="${mx}" step="${st}" value="${S[k]}" data-rg="${k}" aria-label="${t}"></div>`;
  const nav=(k,ic,c,t,d)=>`<button class="it" data-pg="${k}">${c=='logo'?`<img class="ic logo" src="${logoSrc()}" alt="">`:`<span class="ic" style="background:${c}">${I(ic)}</span>`}<div class="lb"><b style="font-weight:600">${t}</b>${d?`<small>${d}</small>`:''}</div><svg viewBox="0 0 24 24" class="ico chev">${IC.chev}</svg></button>`;
  const back=t=>`<div class="hdr"><button class="btn sm tint" data-pg="">${I(IC.back)}Settings</button></div><h1>${t}</h1>`;
  let h='';
  if(!p)h=`<h1>Settings</h1><div class="grp">${nav('general',IC.timer,'#3d6cff','General','Inspection, hold time, timer update, input')}${nav('display',IC.display,'#14b866','Timer Display','Sizes, fonts, cube map, stats panel, OK/+2/DNF')}${nav('appearance',IC.palette,'#f0357f','Appearance','Theme, colours, background')}${nav('stats',IC.chart,'#ff9a3d','Stats','Averages to show, best and worst marks')}${nav('data',IC.db,'#7b55ff','Data','Backup, import times, export')}${nav('about','','logo','Info','Version '+appVer()+(AB&&AB.checkUpdate?' · updates':''))}</div>`;
  else if(p=='general')h=back('General')+`<div class="gh">TIMER SETTINGS</div><div class="grp">
    ${tog('insp','Use inspection','WCA rules: +2 after the limit, DNF 2 seconds later.')}
    ${step('inspSec','Inspection time','',1,5,60,v=>v+'s')}
    ${tog('inspDown','Inspection counts down','Off counts up from 0.')}
    ${tog('cancel','Show cancel inspection','A button to stop inspection without a solve.')}
    ${seg('inspAlert','Inspection alert',[['voice','Voice'],['beep','Beep'],['off','Off']],'Calls out at 8 and 12 seconds.')}
    ${step('hold','Hold down time','How long to hold before the timer turns green.',.05,0,1.5,v=>v.toFixed(2)+'s')}
    ${seg('update','Timer update',[['realtime','Realtime'],['tenths','0.1s'],['seconds','Seconds'],['off','None']],'What shows while the timer runs.')}
    ${seg('prec','Decimal places',[[2,'2'],[3,'3']])}
    ${seg('input','Input mode',[['timer','Timer'],['typing','Typing']],'Typing: enter times by hand, e.g. from a Stackmat. 1234 = 12.34.')}
    </div><div class="gh">FEEL</div><div class="grp">
    ${tog('haptic','Vibration','A short buzz when ready, at splits and when you stop.')}
    ${AB?tog('awake','Keep screen on','The screen will not turn off while the app is open.'):''}
    ${tog('confirmDel','Confirm before deleting')}</div>`;
  else if(p=='display')h=back('Timer Display')+`<div class="grp">
    ${seg('tcol','Timer colour',[['auto','Auto'],['accent','Accent'],['custom','Custom']],'Auto picks black or white to stand out from your background, also during inspection.')}
    ${S.tcol=='custom'?`<div class="it"><div class="lb">Custom timer colour</div><input type="color" data-cl="tcolC" value="${S.tcolC}" aria-label="Timer colour"></div>`:''}
    ${range('tsize','Timer size',.6,1.6,.05)}${range('ssize','Scramble size',.7,1.8,.05)}
    ${seg('scrFont','Scramble font',[['mono','Monospace'],['sans','Regular']])}
    ${tog('hideUI','Hide everything while timing','Only the time is visible during a solve.')}
    ${tog('draw','Show scramble preview','Picture of the scrambled puzzle in the bottom left.')}
    ${tog('showStats','Show stats panel','Averages in the bottom right.')}
    ${tog('showAfter','Show OK / +2 / DNF','Buttons under the time after each solve.')}
    <div class="it"><div class="lb">Stats panel averages<small>Up to 3, e.g. ao5 ao12 ao100 or mo3 ao5 ao50.</small></div><input data-tx="cardAvgs" value="${esc(S.cardAvgs)}" style="flex:1 1 180px"></div></div>`;
  else if(p=='appearance'){const img=LS.get('cl.bgimg',null);h=back('Appearance')+`<div class="gh">THEME</div><div class="grp">${seg('theme','Theme',[['system','System'],['light','Light'],['dark','Dark']])}
    <div class="it"><div class="lb">Accent colour</div><div class="sw">${ACC.map((c,i)=>`<button data-ac="${i}" class="${S.accent==i?'on':''}" style="background:linear-gradient(135deg,${c[0]},${c[1]})" aria-label="Accent ${i+1}"></button>`).join('')}<button data-ac="custom" class="${S.accent=='custom'?'on':''}" style="background:conic-gradient(red,yellow,lime,cyan,blue,magenta,red)" aria-label="Custom accent"></button></div></div>
    ${S.accent=='custom'?`<div class="it"><div class="lb">Custom accent</div><input type="color" data-cl="acc1" value="${S.acc1}" aria-label="First colour"><input type="color" data-cl="acc2" value="${S.acc2}" aria-label="Second colour"></div>`:''}
    ${tog('grad','Gradient accent','Off uses one flat colour.')}</div>
    <div class="gh">BACKGROUND</div><div class="grp">${seg('bgMode','Background',[['none','None'],['solid','Colour'],['gradient','Gradient'],['image','Image']])}
    ${S.bgMode=='solid'?`<div class="it"><div class="lb">Colour</div><div class="sw">${['#16181f','#0b1d3a','#2a0f2e','#0d2b1f','#3b1010','#f4efe6','#e8f0ff','#ffe8ef'].map(c=>`<button data-bc="${c}" class="${S.bgColor==c?'on':''}" style="background:${c};border:1px solid var(--line)" aria-label="${c}"></button>`).join('')}<input type="color" data-cl="bgColor" value="${S.bgColor}" aria-label="Any colour"></div></div>`:''}
    ${S.bgMode=='gradient'?`<div class="it"><div class="lb">Presets</div><div class="sw big">${BGP.map((g,i)=>`<button data-bg="${i}" class="${S.bgG1==g[0]&&S.bgG2==g[1]?'on':''}" style="background:linear-gradient(${g[2]}deg,${g[0]},${g[1]})" aria-label="Gradient ${i+1}"></button>`).join('')}</div></div>
      <div class="it"><div class="lb">Custom colours</div><input type="color" data-cl="bgG1" value="${S.bgG1}" aria-label="Start colour"><input type="color" data-cl="bgG2" value="${S.bgG2}" aria-label="End colour"></div>${range('bgAng','Angle',0,360,5)}`:''}
    ${S.bgMode=='image'?`<div class="it"><div class="lb">Image<small>${img?'Your picture is set.':'Pick a photo from your phone.'}</small></div><button id="bgPick" class="btn sm tint">${img?'Change':'Choose image'}</button>${img?'<button id="bgRm" class="btn sm dan tint">Remove</button>':''}</div>${range('bgBlur','Blur',0,24,1)}`:''}
    ${S.bgMode!='none'?`${range('bgDim','Dim / fade',0,.8,.05)}${seg('bgText','Text colour',[['auto','Auto'],['light','Light'],['dark','Dark']])}`:''}</div>`}
  else if(p=='stats')h=back('Stats')+`<div class="grp"><div class="it"><div class="lb">Averages on the Stats page<small>Any of mo3, ao5, ao12, ao25, ao50, ao100, ao200, ao500, ao1000… separated by spaces.</small></div><input data-tx="statAvgs" value="${esc(S.statAvgs)}" style="flex:1 1 200px"></div>${tog('markBW','Mark best and worst','Best single in green, worst in red in the times list.')}</div>`;
  else if(p=='data')h=back('Data')+`<div class="grp"><div class="it"><span id="syncSt"></span></div></div>
    <div class="gh">SOLVE VIDEOS</div><div class="grp"><div class="it"><div class="lb">Stored videos<small id="vStore">Counting…</small></div><button id="vUp" class="btn sm tint">Upload</button><button id="vClear" class="btn sm dan tint">Delete all</button></div></div>
    <div class="gh">BACKUP</div><div class="grp">
    <div class="it"><div class="lb">CubeTime backup<small>All sessions and solves.</small></div><button id="expC" class="btn sm tint">${AB?'Save file':'Copy'}</button><button id="expS" class="btn sm tint" ${AB?'':'hidden'}>Share</button></div>
    <div class="it"><div class="lb">Import times<small>A CubeTime backup or an export from another timer: Cube X, csTimer, Twisty Timer and most CSV/JSON exports work. Solves you already have are skipped.</small></div><button id="impF" class="btn sm tint">From file</button><button id="impP" class="btn sm">Paste</button></div>
    <div class="it"><div class="lb">Export for csTimer<small>Opens in csTimer with Import data.</small></div><button id="expT" class="btn sm tint">${AB?'Save file':'Copy'}</button></div></div>
    <div class="gh">DANGER ZONE</div><div class="grp"><div class="it"><div class="lb">Clear this session<small>Deletes all solves in “${esc(ses().name)}”.</small></div><button id="clrS" class="btn sm dan tint">Clear</button></div></div>`;
  else if(p=='about')h=back('Info')+`<div class="card"><div class="row"><img class="logo" src="${logoSrc()}" alt="CubeTime logo" width="64" height="64"><div><b style="font-size:20px">CubeTime</b><div class="mut">Version ${esc(appVer())}${AB?' · Android':' · Web'}</div></div></div><p class="mut" style="font-size:14px">A speedcubing timer with sessions, stats, training scrambles and tools. Scrambles are random-move (not official random-state). ${state.solves.length} solves in ${state.sessions.length} session${state.sessions.length==1?'':'s'}.</p></div>${AB&&AB.checkUpdate?`<div class="gh" style="margin-top:18px">UPDATES</div><div class="grp"><div class="it"><div class="lb">Check for updates when the app opens<small>If a new build is out, CubeTime downloads it and Android asks you to tap Install. Your times are kept.</small></div><button class="tog" id="auUp" aria-pressed="${!!AB.getAutoUpdate()}" aria-label="Check for updates automatically"></button></div><div class="it"><div class="lb">Installed version ${esc(appVer())}</div><button id="chUp" class="btn sm tint">Check now</button></div></div>`:''}`;
  el.innerHTML=h;
  if(p=='data'){const vs=$('#vStore',el);vidStorage(vs);$('#vUp',el).onclick=uploadSheet;$('#vClear',el).onclick=async()=>{if(!await ask('Delete all solve videos? Times and analyses stay.'))return;await VDB.clear();bulk(()=>state.solves.filter(x=>x.vid).forEach(x=>{const y={...x};delete y.vid;putSolve(y)}));vidStorage(vs);toast('Videos deleted')}}
  const re=()=>{const st=el.scrollTop;renderSettings();el.scrollTop=st};
  $$('[data-pg]',el).forEach(b=>b.onclick=()=>{ui.setPage=b.dataset.pg;saveUI();el.classList.remove('nav');void el.offsetWidth;el.classList.add('nav');renderSettings();el.scrollTop=0});
  $$('[data-tg]',el).forEach(b=>b.onclick=()=>{const k=b.dataset.tg;setCfg(k,!S[k]);b.setAttribute('aria-pressed',!!S[k])});
  $$('[data-sk]',el).forEach(b=>b.onclick=()=>{const k=b.dataset.sk,v=k=='prec'?+b.dataset.sv:b.dataset.sv;setCfg(k,v);re()});
  $$('[data-st]',el).forEach(b=>b.onclick=()=>{const k=b.dataset.st;setCfg(k,Math.max(+b.dataset.mn,Math.min(+b.dataset.mx,Math.round((S[k]+ +b.dataset.d)*100)/100)));re()});
  $$('[data-rg]',el).forEach(r=>r.oninput=()=>setCfg(r.dataset.rg,+r.value));
  $$('[data-tx]',el).forEach(i=>i.onchange=()=>{const v=parseAvgs(i.value);if(!v.length){toast('Use names like ao5 ao12 mo3');i.value=S[i.dataset.tx];return}setCfg(i.dataset.tx,v.map(a=>a.k).join(' '))});
  $$('[data-ac]',el).forEach(b=>b.onclick=()=>{setCfg('accent',b.dataset.ac=='custom'?'custom':+b.dataset.ac);re()});
  $$('[data-cl]',el).forEach(i=>i.oninput=()=>setCfg(i.dataset.cl,i.value));
  $$('[data-bc]',el).forEach(b=>b.onclick=()=>{setCfg('bgColor',b.dataset.bc);re()});
  $$('[data-bg]',el).forEach(b=>b.onclick=()=>{const g=BGP[+b.dataset.bg];S.bgG1=g[0];S.bgG2=g[1];setCfg('bgAng',g[2]);re()});
  const bp=$('#bgPick',el);if(bp)bp.onclick=()=>pickFile('image/*',(data)=>{const im=new Image();im.onload=()=>{const m=1400,sc=Math.min(1,m/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*sc);c.height=Math.round(im.height*sc);const x=c.getContext('2d');x.drawImage(im,0,0,c.width,c.height);const sm=document.createElement('canvas');sm.width=sm.height=16;sm.getContext('2d').drawImage(c,0,0,16,16);const px=sm.getContext('2d').getImageData(0,0,16,16).data;let L=0;for(let i=0;i<px.length;i+=4)L+=lum('#'+[px[i],px[i+1],px[i+2]].map(v=>v.toString(16).padStart(2,'0')).join(''));L/=256;
    let q=.82,d=c.toDataURL('image/jpeg',q);while(d.length>1.6e6&&q>.4){q-=.12;d=c.toDataURL('image/jpeg',q)}if(!LS.set('cl.bgimg',{d,l:L})){toast('That image is too big to keep');return}applyTheme();re();toast('Background set')};im.onerror=()=>toast('Could not open that image');im.src=data},true);
  const br=$('#bgRm',el);if(br)br.onclick=()=>{try{localStorage.removeItem('cl.bgimg')}catch(e){}applyTheme();re()};
  const au=$('#auUp',el);if(au)au.onclick=()=>{const v=!AB.getAutoUpdate();AB.setAutoUpdate(v);au.setAttribute('aria-pressed',v)};
  const cu=$('#chUp',el);if(cu)cu.onclick=()=>{AB.checkUpdate();toast('Checking for updates…')};
  const sy=$('#syncSt',el);if(sy)renderSync(sy);
  const stamp=()=>new Date().toISOString().slice(0,10);
  const ec=$('#expC',el);if(ec)ec.onclick=()=>{const t=JSON.stringify({app:'cubeline',v:2,sessions:state.sessions,solves:state.solves});AB?saveFile(`cubetime-backup-${stamp()}.json`,t):copy(t)};
  const es=$('#expS',el);if(es)es.onclick=()=>share(JSON.stringify({app:'cubeline',v:2,sessions:state.sessions,solves:state.solves}));
  const et=$('#expT',el);if(et)et.onclick=()=>{const t=exportCsTimer();AB?saveFile(`cstimer-export-${stamp()}.txt`,t):copy(t)};
  const doImp=t=>{try{toast(bulk(()=>importBackup(t)),5000);render()}catch(e){toast('Couldn’t find any solve times in that file')}};
  const iF=$('#impF',el);if(iF)iF.onclick=()=>pickFile('.json,.txt,.csv,.tsv,.cbx,application/json,text/plain,text/csv,text/*,*/*',t=>doImp(t));
  const iP=$('#impP',el);if(iP)iP.onclick=()=>openSheet('Paste backup',`<p class="mut" style="margin-top:0">Paste a CubeTime backup, or the text of an export from Cube X, csTimer or another timer. Phones often cut off very long copied text, so for big exports use <b>From file</b> instead.</p><textarea id="impT" style="height:42vh;font-size:12px;font-family:ui-monospace,monospace;white-space:pre;overflow:auto" spellcheck="false" autocomplete="off"></textarea><div id="impN" class="mut" style="font-size:13px;margin-top:6px">Nothing pasted yet</div><button id="impOk" class="btn pri" style="margin-top:10px;width:100%">Import</button>`,sh=>{const ta=$('#impT',sh),nn=$('#impN',sh);ta.oninput=()=>{const v=ta.value;const L=v?v.split('\n').length:0;nn.textContent=v?`${L.toLocaleString('en-US')} lines · ${(v.length/1024).toFixed(v.length<10240?1:0)} KB pasted`:'Nothing pasted yet'};$('#impOk',sh).onclick=()=>{const t=ta.value;closeSheet();doImp(t)}});
  const cs=$('#clrS',el);if(cs)cs.onclick=async()=>{const v=solvesOf(ses().id);if(!v.length){toast('Nothing to clear');return}if(await ask(`Delete all ${v.length} solves in “${ses().name}”?`)){delSolves(v.map(x=>x.id));lastId=null;toast('Cleared')}};
}

/* ---------- streaks & daily scramble ---------- */
const dayKey=d=>{const x=new Date(d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const dayBack=(k,n)=>{const d=new Date(k+'T12:00:00');d.setDate(d.getDate()-n);return dayKey(d)};
let stkMemo=null;
/* a day counts when at least one solve was saved on it (any session, imported solves too) */
function streakInfo(){const today=dayKey(Date.now()),mk=state.solves.length+'|'+today+'|'+(state.solves.length?state.solves[state.solves.length-1].id:'');
  if(stkMemo&&stkMemo.mk==mk)return stkMemo;
  const days=new Set();for(const s of state.solves)if(s.d)days.add(dayKey(s.d));
  const from=days.has(today)?today:dayBack(today,1);let cur=0;while(days.has(dayBack(from,cur)))cur++;
  let best=0,run=0,prev=null;for(const k of [...days].sort()){run=prev&&dayBack(k,1)==prev?run+1:1;if(run>best)best=run;prev=k}
  return stkMemo={mk,cur,best,today:days.has(today),days,total:days.size}}
const dailyPz=()=>{const p=ses().puzzle;return p=='333fm'?'333':p};
/* the daily scramble: derived from the date and event, so everyone gets the same one ('' until it is made) */
function dailyScr(pz,k){return LS.get('cl.daily2',{})[(k||dayKey(Date.now()))+'|'+pz]||''}
function dailyLoad(pz,k){k=k||dayKey(Date.now());return RS.daily(pz,k).then(sc=>{const D=LS.get('cl.daily2',{});
  for(const x of Object.keys(D))if(x.slice(0,10)<dayBack(k,3))delete D[x];D[k+'|'+pz]=sc;LS.set('cl.daily2',D);return sc})}
const dailyOf=(pz,k)=>state.solves.filter(x=>x.dly==k&&x.pz==pz).sort((a,b)=>a.d-b.d)[0];
let dailyArm=null;
const FLAME='<path d="M12 21.5c-3.9 0-6.5-2.6-6.5-6.2 0-3.3 2.2-5.3 3.6-7.4.3 1.6 1.2 2.6 2.2 3.1C11.4 7.4 12.7 4.4 15.5 2.5c-.4 2.9.9 4.6 2 6.4 1 1.6 1 3.4 1 4.6 0 4.4-2.6 8-6.5 8z"/>';
function renderStreakBtn(){const b=$('#todayBtn');if(!b)return;const st=streakInfo();
  b.classList.toggle('lit',st.today);b.innerHTML=`<svg viewBox="0 0 24 24" class="ico">${FLAME}</svg><span>${st.cur}</span>`;
  b.setAttribute('aria-label',`Streak ${st.cur} days, daily scramble`)}
function untilMidnight(){const n=new Date(),m=new Date(n);m.setHours(24,0,0,0);const s=Math.max(0,Math.floor((m-n)/1000));return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(x=>String(x).padStart(2,'0'))}
function todaySheet(){
  const st=streakInfo(),today=dayKey(Date.now()),pz=dailyPz(),sc=dailyScr(pz),mine=dailyOf(pz,today);
  if(!sc){openSheet('Today','<p class="mut" style="text-align:center;margin:30px 0">Generating today’s random-state scramble…</p>',()=>{});
    dailyLoad(pz,today).then(()=>{const t=$('#sheet .sh-h h3');if($('#sheet').classList.contains('on')&&t&&t.textContent=='Today')todaySheet()});return}
  const wd=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const week=[6,5,4,3,2,1,0].map(n=>{const k=dayBack(today,n),d=new Date(k+'T12:00:00');return `<div class="wk ${st.days.has(k)?'on':''} ${n==0?'now':''}"><i>${st.days.has(k)?`<svg viewBox="0 0 24 24">${FLAME}</svg>`:''}</i><span>${wd[d.getDay()]}</span></div>`}).join('');
  const msg=st.today?(st.cur>1?'Done for today. See you tomorrow!':'Streak started. Come back tomorrow!'):st.cur?'Save a solve today to keep it going.':'Save a solve today to start one.';
  const hist=[];for(let n=1;n<=30&&hist.length<7;n++){const k=dayBack(today,n),x=dailyOf(pz,k);if(x)hist.push([k,x])}
  const cd=untilMidnight();
  openSheet('Today',`
    <div class="card stk"><div class="row" style="gap:12px"><div class="flame ${st.today?'lit':''}"><svg viewBox="0 0 24 24">${FLAME}</svg></div>
      <div style="flex:1"><b style="font-size:22px">${st.cur} day${st.cur==1?'':'s'}</b><div class="mut" style="font-size:14px">${msg}</div></div>
      <div style="text-align:right"><div class="cap mut">BEST</div><b>${st.best}</b></div></div>
      <div class="wkrow">${week}</div></div>
    <div class="card" style="margin-top:12px"><div class="row"><b style="font-size:18px;flex:1">Daily scramble</b><span class="chip">${esc(PZN[pz]||pz)}</span></div>
      <div class="row" style="align-items:flex-end;margin-top:6px"><div class="mut" style="flex:1;font-size:14px">Same scramble for everyone today. The first try counts.</div>
        <div style="text-align:center"><div class="cdn" id="dCount">${cd.map(x=>`<b>${x}</b>`).join('<span>:</span>')}</div><div class="mut" style="font-size:12px">until a new one</div></div></div>
      <div class="scrl ${pz=='minx'?'minx':''}" style="margin-top:12px">${esc(sc)}</div>
      ${pv(pz,sc)?`<div style="margin:12px auto 0;max-width:260px">${pv(pz,sc)}</div>`:''}
      ${mine?`<div class="row" style="margin-top:12px"><div style="flex:1"><div class="cap mut">YOUR RESULT</div><b style="font-size:26px;font-family:var(--mono)">${esc(lab(mine))}</b></div><button id="dyOpen" class="btn sm tint">Details</button></div>
        <button id="dyGo" class="btn" style="width:100%;margin-top:10px">Try again (won’t count)</button>`
       :`<button id="dyGo" class="btn pri" style="width:100%;margin-top:12px">${I(IC.timer)}Solve it</button>`}
    </div>
    <button id="dyUp" class="card row" style="margin-top:12px;width:100%;text-align:left;gap:12px"><span class="ic" style="background:#e5484d;color:#fff;width:38px;height:38px;border-radius:11px;display:grid;place-items:center">${I(IC.cam)}</span><div style="flex:1"><b>Upload solve video</b><div class="mut" style="font-size:13px">Get it timed and see where you paused</div></div><svg viewBox="0 0 24 24" class="ico chev">${IC.chev}</svg></button>
    ${hist.length?`<div class="sh-s">EARLIER DAILY SCRAMBLES · ${esc(PZN[pz]||pz)}</div><div class="grp">${hist.map(([k,x])=>`<button class="it" data-dy="${esc(x.id)}"><div class="lb">${esc(new Date(k+'T12:00:00').toLocaleDateString([],{weekday:'short',month:'short',day:'numeric'}))}</div><b style="font-family:var(--mono)">${esc(lab(x))}</b></button>`).join('')}</div>`:''}
    <p class="mut" style="font-size:13px">${st.total} day${st.total==1?'':'s'} with solves in total.</p>`,sh=>{
      $('#dyGo',sh).onclick=()=>{if(ses().puzzle!=pz||fmSes(ses())){toast('Switch to a '+(PZN[pz]||pz)+' session first');return}
        if(curScr&&curScr!=sc)prevScrs.push(curScr);curScr=sc;dailyArm=mine?null:{k:today,s:sc,pz};closeSheet();go('timer');toast(mine?'Daily scramble loaded (practice)':'Daily scramble loaded. Make it count!')};
      $('#dyUp',sh).onclick=uploadSheet;const o=$('#dyOpen',sh);if(o)o.onclick=()=>detail(mine.id);
      $$('[data-dy]',sh).forEach(b=>b.onclick=()=>detail(b.dataset.dy));
      const iv=setInterval(()=>{const el=document.getElementById('dCount');if(!el||!$('#sheet').classList.contains('on')){clearInterval(iv);return}
        const c=untilMidnight();if(c.join('')=='000000'){clearInterval(iv);setTimeout(todaySheet,1200)}el.innerHTML=c.map(x=>`<b>${x}</b>`).join('<span>:</span>')},1000)});
}
/* ---------- solve videos (stored on the phone) ---------- */
const VDB={p:null,open(){return this.p||(this.p=new Promise((res,rej)=>{const r=indexedDB.open('cubetime-video',1);r.onupgradeneeded=()=>r.result.createObjectStore('v');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}))},
  async run(mode,fn){const db=await this.open();return new Promise((res,rej)=>{const tx=db.transaction('v',mode);let out;const r=fn(tx.objectStore('v'));if(r)r.onsuccess=()=>{out=r.result};tx.oncomplete=()=>res(out);tx.onerror=tx.onabort=()=>rej(tx.error)})},
  put(id,v){return this.run('readwrite',s=>s.put(v,id))},get(id){return this.run('readonly',s=>s.get(id))},del(id){return this.run('readwrite',s=>s.delete(id))},
  keys(){return this.run('readonly',s=>s.getAllKeys())},clear(){return this.run('readwrite',s=>s.clear())}};
/* drop videos whose solve was deleted */
async function vidPrune(){try{const keys=await VDB.keys(),by=new Set(state.solves.map(s=>s.id));for(const k of keys)if(!by.has(k))await VDB.del(k)}catch(e){}}
async function vidStorage(el){try{const keys=await VDB.keys();let bytes=0;for(const k of keys){const v=await VDB.get(k);if(v&&v.blob)bytes+=v.blob.size}
  if(el.isConnected)el.textContent=`${keys.length} video${keys.length==1?'':'s'} · ${(bytes/1048576).toFixed(1)} MB`}catch(e){if(el.isConnected)el.textContent='–'}}
/* ---------- solve videos: upload and analyse ---------- */
/* The analysis looks at how much changes between frames (hands and cube moving). It finds the solve
   (the longest stretch of movement), the pauses inside it, and can guess phase splits from the
   longest pauses. Start, end and splits can be fixed by hand on the video. */
const AN_TIPS=['Phone still, on a stand or leaning on something','The whole cube and both hands in view','Good, steady light','Start filming before you pick up the cube'];
function seekTo(v,t){return new Promise(res=>{let done=false;const f=()=>{if(done)return;done=true;v.removeEventListener('seeked',f);res()};v.addEventListener('seeked',f);v.currentTime=t;setTimeout(f,4000)})}
async function videoMotion(url,onProg,stop){
  const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.src=url;
  await new Promise((res,rej)=>{v.onloadedmetadata=res;v.onerror=()=>rej(new Error('This video can’t be opened on this phone'))});
  let dur=v.duration;if(!isFinite(dur)){await seekTo(v,1e7);dur=v.currentTime;await seekTo(v,0)}
  if(!dur||!v.videoWidth)throw new Error('This video has no picture');
  const fps=dur>300?4:dur>120?6:dur>60?10:15,W=72,H=Math.max(24,Math.round(W*v.videoHeight/v.videoWidth));
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const cx=cv.getContext('2d',{willReadFrequently:true});
  const m=[];let prev=null;const N=Math.floor(dur*fps);
  for(let i=0;i<=N;i++){if(stop&&stop())throw new Error('stopped');await seekTo(v,Math.min(dur-0.001,i/fps));cx.drawImage(v,0,0,W,H);
    const d=cx.getImageData(0,0,W,H).data,lum=new Uint8Array(W*H);for(let j=0,k=0;j<d.length;j+=4,k++)lum[k]=(d[j]*77+d[j+1]*150+d[j+2]*29)>>8;
    if(prev){let c=0;for(let k=0;k<lum.length;k++)if(Math.abs(lum[k]-prev[k])>14)c++;m.push(c/lum.length)}else m.push(0);
    prev=lum;if(i%5==0)onProg&&onProg(i/N)}
  v.removeAttribute('src');v.load();
  return {fps,dur,m}}
const pct=(a,q)=>{const b=[...a].sort((x,y)=>x-y);return b[Math.min(b.length-1,Math.floor(q*b.length))]||0};
/* m: motion per frame (0..1). Returns the threshold, the solve's start/end (s) and the pauses in it */
function findSolve(m,fps){
  const sm=m.map((x,i)=>(x+(m[i-1]??x)+(m[i+1]??x))/3);
  const lo=pct(sm,.2),hi=pct(sm,.95),thr=Math.max(.004,lo+(hi-lo)*.12);
  const act=sm.map(x=>x>thr),gap=Math.round(fps*1.0),segs=[];let a=-1,last=-1;
  act.forEach((x,i)=>{if(!x)return;if(a<0){a=i;last=i;return}if(i-last>gap){segs.push([a,last]);a=i}last=i});if(a>=0)segs.push([a,last]);
  if(!segs.length)return {thr,st:0,en:m.length/fps,sm};
  const best=segs.reduce((b,x)=>x[1]-x[0]>b[1]-b[0]?x:b);
  // the edges from the raw motion (the smoothing widens them by a frame or two)
  let i0=best[0],i1=best[1];while(i0<best[1]&&m[i0]<=thr)i0++;while(i1>i0&&m[i1]<=thr)i1--;
  return {thr,sm,st:Math.max(0,(i0-.5)/fps),en:i1/fps}}
function pausesIn(sm,fps,thr,st,en){const out=[],min=Math.max(2,Math.round(fps*.3));let a=-1;
  const i0=Math.ceil(st*fps),i1=Math.floor(en*fps);
  for(let i=i0;i<=i1+1;i++){const still=i<=i1&&sm[i]<=thr;if(still&&a<0)a=i;if(!still&&a>=0){if(i-a>=min&&a>i0&&i<=i1)out.push([a/fps,i/fps]);a=-1}}
  return out}
const phaseNames=n=>{const s=ses();const pn=s.type=='multi'&&s.pn&&s.pn.length?s.pn:CN[s.puzzle]==3?['Cross','F2L','OLL','PLL']:[];return Array.from({length:n},(_,i)=>pn[i]||'Phase '+(i+1))};
/* motion graph: a line over the video, the solve shaded, pauses in orange, splits as ticks */
function motionSVG(a){const m=a.sm||a.m,fps=a.fps,n=m.length,W=600,H=110,mx=Math.max(pct(m,.98),a.thr*2,.01);
  const X=t=>(t*fps/(n-1||1)*W).toFixed(1),Y=v=>(H-6-Math.min(1,v/mx)*(H-14)).toFixed(1);
  const pts=m.map((v,i)=>`${(i/(n-1||1)*W).toFixed(1)},${Y(v)}`).join(' ');
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" class="mgraph">
    <rect x="${X(a.st)}" y="0" width="${Math.max(1,X(a.en)-X(a.st))}" height="${H}" fill="var(--ac)" opacity=".1"/>
    ${(a.pz||[]).map(([p,q])=>`<rect x="${X(p)}" y="0" width="${Math.max(2,X(q)-X(p))}" height="${H}" fill="#ff8a1f" opacity=".28"/>`).join('')}
    <polyline points="${pts}" fill="none" stroke="var(--ac)" stroke-width="2" vector-effect="non-scaling-stroke"/>
    <line x1="0" x2="${W}" y1="${Y(a.thr)}" y2="${Y(a.thr)}" stroke="currentColor" opacity=".25" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>
    ${[a.st,a.en].map(t=>`<line x1="${X(t)}" x2="${X(t)}" y1="0" y2="${H}" stroke="var(--ac)" stroke-width="2" vector-effect="non-scaling-stroke"/>`).join('')}
    ${(a.sp||[]).map(t=>`<line x1="${X(a.st+t)}" x2="${X(a.st+t)}" y1="0" y2="${H}" stroke="var(--grn)" stroke-width="2" stroke-dasharray="5 3" vector-effect="non-scaling-stroke"/>`).join('')}
    <line class="ph" x1="0" x2="0" y1="0" y2="${H}" stroke="currentColor" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>`}
const sec=x=>(Math.round(x*100)/100).toFixed(2)+'s';
function anStats(a){const T=a.en-a.st,P=(a.pz||[]).reduce((s,[p,q])=>s+q-p,0),L=(a.pz||[]).reduce((b,[p,q])=>Math.max(b,q-p),0);
  const sp=a.sp||[],seg=sp.length?[...sp,T].map((x,i)=>x-(i?sp[i-1]:0)):null,names=seg?phaseNames(seg.length):[];
  return `<div class="anst"><div><span class="cap mut">TURNING</span><b>${sec(T-P)}</b><small>${T?Math.round((T-P)/T*100):0}%</small></div><div><span class="cap mut">PAUSED</span><b>${sec(P)}</b><small>${(a.pz||[]).length} pause${(a.pz||[]).length==1?'':'s'}</small></div><div><span class="cap mut">LONGEST PAUSE</span><b>${L?sec(L):'–'}</b><small>${L>=1?'look for a smoother way here':L?'':'none'}</small></div></div>
    ${(a.pz||[]).length?`<div class="sh-s">PAUSES</div><div class="pzl">${a.pz.map(([p,q],i)=>`<button class="chip" data-seek="${p}">${sec(p-a.st)} · ${sec(q-p)}</button>`).join('')}</div>`:''}
    ${seg?`<div class="sh-s">PHASES</div><div class="bars">${seg.map((x,i)=>`<div class="bar"><span>${esc(names[i])}</span><div><i style="width:${(x/T*100).toFixed(1)}%"></i></div><em>${sec(x)}</em></div>`).join('')}</div>`:''}`}
/* graph and video stay in step: tap the graph to jump, the playhead follows the video */
function bindGraph(box,vd,a){const g=$('.mgraph',box);if(!g||!vd)return;const n=(a.sm||a.m).length,len=(n-1)/a.fps;
  g.onclick=e=>{const r=g.getBoundingClientRect();vd.currentTime=Math.max(0,Math.min(len,(e.clientX-r.left)/r.width*len));vd.pause()};
  const ph=$('.ph',g),upd=()=>{if(!ph.isConnected)return;const x=(vd.currentTime/len*600).toFixed(1);ph.setAttribute('x1',x);ph.setAttribute('x2',x)};
  vd.addEventListener('timeupdate',upd);vd.addEventListener('seeked',upd);
  $$('[data-seek]',box).forEach(b=>b.onclick=()=>{vd.currentTime=Math.max(0,+b.dataset.seek-.3);vd.play().catch(()=>{})})}
const anPack=a=>({fps:a.fps,thr:+a.thr.toFixed(4),st:+a.st.toFixed(3),en:+a.en.toFixed(3),pz:(a.pz||[]).map(p=>p.map(x=>+x.toFixed(3))),sp:(a.sp||[]).map(x=>+x.toFixed(3)),m:a.m.map(x=>Math.round(x*1000))});
const anUnpack=x=>{const m=x.m.map(v=>v/1000);return {...x,m,sm:m.map((v,i)=>(v+(m[i-1]??v)+(m[i+1]??v))/3)}};
let upURL=null,upStop=false;
function uploadSheet(){
  const s=ses();if(fmSes(s)){toast('Switch to a timed session to upload a solve');return}
  openSheet('Upload solve',`
    <p class="mut" style="margin-top:0">Pick a video of a solve. CubeTime finds the solve in it, times it, and shows where you paused. Saved to <b>${esc(s.name)}</b> (${esc(PZN[s.puzzle]||s.puzzle)}).</p>
    <div class="sh-s">SCRAMBLE</div><textarea id="upS" placeholder="Scramble you used (optional)">${esc(curScr||'')}</textarea>
    <button id="upPick" class="btn pri" style="width:100%;margin-top:12px">${I(IC.share)}Choose video</button>
    <div class="sh-s">FOR THE BEST RESULT</div><ul class="tips">${AN_TIPS.map(t=>`<li>${t}</li>`).join('')}</ul>`,sh=>{
      $('#upPick',sh).onclick=()=>{const f=$('#fileIn');f.accept='video/*';f.value='';f.onchange=()=>{const file=f.files[0];if(file)runUpload(file,$('#upS',sh).value.trim().replace(/\s+/g,' '))};f.click()}})}
async function runUpload(file,scr){
  if(upURL)URL.revokeObjectURL(upURL);upURL=URL.createObjectURL(file);upStop=false;
  openSheet('Analysing',`<p class="mut" style="margin-top:0">${esc(file.name||'Video')} · ${(file.size/1048576).toFixed(1)} MB</p><div class="prog"><i id="anP"></i></div><p class="mut" id="anT" style="text-align:center">Looking at every frame…</p><button id="anX" class="btn" style="width:100%">Cancel</button>`,sh=>{$('#anX',sh).onclick=()=>{upStop=true;closeSheet()}});
  let r;try{r=await videoMotion(upURL,p=>{const e=document.getElementById('anP');if(e)e.style.width=Math.round(p*100)+'%'},()=>upStop)}
  catch(e){if(e.message!='stopped')openSheet('Upload solve',`<p>Couldn’t analyse this video: ${esc(e.message||e)}</p><button class="btn pri" id="anB" style="width:100%">Try another video</button>`,sh=>{$('#anB',sh).onclick=uploadSheet});return}
  const f=findSolve(r.m,r.fps),a={fps:r.fps,m:r.m,sm:f.sm,thr:f.thr,st:f.st,en:f.en,sp:[]};a.pz=pausesIn(a.sm,a.fps,a.thr,a.st,a.en);
  reviewUpload(file,scr,a)}
function reviewUpload(file,scr,a){
  const s=ses();let pen=0,keep=true;
  const html=()=>`<video id="anV" src="${upURL}" controls playsinline preload="metadata" class="anv"></video>
    <div id="anG">${motionSVG(a)}</div>
    <div class="row" style="justify-content:center;gap:6px;margin-top:6px;flex-wrap:wrap"><button class="btn sm tint" data-mk="st">Start here</button><button class="btn sm tint" data-mk="en">End here</button><button class="btn sm tint" data-mk="sp">Split here</button><button class="btn sm tint" data-mk="guess">Guess phases</button>${a.sp.length?`<button class="btn sm tint" data-mk="clr">Clear splits</button>`:''}</div>
    <div class="row" style="margin-top:14px"><div style="flex:1"><div class="cap mut">SOLVE TIME</div><b class="big" style="font-size:40px">${esc(fmt(Math.round((a.en-a.st)*1000)))}</b></div>
      <div class="seg" id="anPen">${['OK','+2','DNF'].map((t,i)=>`<button data-p="${i}" class="${pen==i?'on':''}">${t}</button>`).join('')}</div></div>
    <p class="mut" style="font-size:13px;margin:4px 0 0">Found from the movement in the video. Not right? Pause the video where the solve starts or ends and tap Start here / End here.</p>
    ${anStats(a)}
    <div class="grp" style="margin-top:14px"><div class="it"><div class="lb">Keep the video<small>Watch it again from the time detail. Stays on this phone only.</small></div><button class="tog" id="anK" aria-pressed="${keep}"></button></div></div>
    <button id="anSave" class="btn pri" style="width:100%;margin-top:12px">Save solve</button>`;
  const draw=(sh,t)=>{const box=$('#anBody',sh);box.innerHTML=html();const vd=$('#anV',box);if(t!=null){vd.addEventListener('loadedmetadata',()=>{vd.currentTime=t},{once:true})}
    bindGraph(box,vd,a);
    $$('[data-mk]',box).forEach(b=>b.onclick=()=>{const k=b.dataset.mk,t=vd.currentTime,now=t;
      if(k=='st'){if(t>=a.en){toast('Start must be before the end');return}const o=a.st;a.st=t;a.sp=a.sp.map(x=>x+o-t).filter(x=>x>0&&x<a.en-a.st)}
      if(k=='en'){if(t<=a.st){toast('End must be after the start');return}a.en=t;a.sp=a.sp.filter(x=>x<a.en-a.st)}
      if(k=='sp'){const x=t-a.st;if(x<=0||x>=a.en-a.st){toast('Pause the video inside the solve first');return}if(a.sp.length>=8){toast('That’s plenty of splits');return}a.sp=[...a.sp,x].sort((p,q)=>p-q)}
      if(k=='guess'){const n=s.type=='multi'&&s.phases>1?s.phases-1:CN[s.puzzle]==3?3:0;if(!n){toast('No standard phases for this puzzle: add splits by hand');return}
        const big=[...a.pz].sort((p,q)=>(q[1]-q[0])-(p[1]-p[0])).slice(0,n).sort((p,q)=>p[0]-q[0]);if(!big.length){toast('Not enough pauses to guess from');return}
        a.sp=big.map(([p,q])=>(p+q)/2-a.st);toast('Guessed from the '+n+' longest pauses: check them on the video',3000)}
      if(k=='clr')a.sp=[];
      a.pz=pausesIn(a.sm,a.fps,a.thr,a.st,a.en);draw(sh,now)});
    $$('#anPen button',box).forEach(b=>b.onclick=()=>{pen=+b.dataset.p;$$('#anPen button',box).forEach(z=>z.classList.toggle('on',z==b))});
    const kb=$('#anK',box);kb.onclick=()=>{keep=!keep;kb.setAttribute('aria-pressed',keep)};
    $('#anSave',box).onclick=async()=>{const T=Math.round((a.en-a.st)*1000);if(T<200){toast('That solve is too short: set the start and end');return}
      const d=file.lastModified&&file.lastModified<Date.now()&&file.lastModified>Date.now()-30*86400000?file.lastModified:Date.now();
      const so={id:rid(),sid:s.id,t:T,p:pen,d,s:scr,pz:s.puzzle,up:1,an:anPack(a)};
      if(a.sp.length)so.sp=[...a.sp.map(x=>Math.round(x*1000)),T];
      if(keep){try{await VDB.put(so.id,{blob:file,type:file.type||'video/mp4',d:Date.now()});so.vid=1}catch(e){toast('Not enough space for the video: saved the time only',3500)}}
      const had=streakInfo().today;putSolve(so);lastId=so.id;closeSheet();go('timer');
      toast('Saved '+lab(so)+(had||dayKey(d)!=dayKey(Date.now())?'':' · streak '+streakInfo().cur),2600);setTimeout(()=>detail(so.id),400)}};
  openSheet('Your solve',`<div id="anBody"></div>`,sh=>draw(sh))}
/* the analysis (and the video, if kept) in the time detail */
let vidURL=null;
function anBox(sh,s){const box=$('#dVid',sh);if(!box)return;if(vidURL){URL.revokeObjectURL(vidURL);vidURL=null}
  const a=s.an?anUnpack(s.an):null;
  const fill=v=>{if(!box.isConnected)return;if(v){vidURL=URL.createObjectURL(v.blob)}
    box.innerHTML=`${v?`<video src="${vidURL}" controls playsinline preload="metadata" class="anv"></video>
      <div class="row" style="margin-top:8px"><div class="seg" id="vSp">${[.25,.5,1].map(r=>`<button data-r="${r}" class="${r==1?'on':''}">${r}×</button>`).join('')}</div><span class="sp"></span><button id="vDel" class="btn sm dan tint">${I(IC.trash)}Delete video</button></div>`
      :s.vid?'<div class="mut" style="padding:6px 0">The video is no longer on this phone.</div>':''}
      ${a?`<div style="margin-top:8px">${motionSVG(a)}</div>${anStats({...a,sp:[]})}`:''}`;
    const vd=$('video',box);if(vd&&a)bindGraph(box,vd,a);
    if(vd)$$('#vSp button',box).forEach(b=>b.onclick=()=>{vd.playbackRate=+b.dataset.r;$$('#vSp button',box).forEach(z=>z.classList.toggle('on',z==b))});
    const dl=$('#vDel',box);if(dl)dl.onclick=async()=>{if(!await ask('Delete the video? The time and analysis stay.'))return;await VDB.del(s.id);const c=state.solves.find(x=>x.id==s.id);if(c){const x={...c};delete x.vid;putSolve(x)}if(vidURL){URL.revokeObjectURL(vidURL);vidURL=null}fill(null)}};
  if(s.vid)VDB.get(s.id).then(fill).catch(()=>fill(null));else fill(null)}
/* ---------- navigation ---------- */
function go(tab){if(tab=='settings'&&ui.tab=='settings')ui.setPage='';ui.tab=tab;saveUI();if(tab!='times'){selMode=false;sel.clear()}render();const v=$('#v-'+tab);if(v&&tab!='settings')v.scrollTop=0}
$$('#tabs button').forEach(b=>b.onclick=()=>go(b.dataset.tab));
function render(){
  setFMV(ses());
  $$('.view').forEach(v=>v.classList.toggle('on',v.id=='v-'+ui.tab));
  $$('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab==ui.tab));
  if(ui.tab!='stats'&&trendRO){trendRO.disconnect();trendRO=null}
  ({timer:renderTimer,times:renderTimes,stats:renderStats,sessions:renderSessions,settings:renderSettings,algs:()=>window.renderAlgs&&window.renderAlgs()})[ui.tab]();
}
/* Android back button */
window.onAndroidBack=function(){
  if(window.FMC&&FMC.active()&&!sheetOpen()&&!$('#dlg').classList.contains('on'))return FMC.back();
  if($('#dlg').classList.contains('on')){$('#dlgN').click();return true}
  if(sheetOpen()){const b=$('#sheet [data-back]');if(b)b.click();else dismissSheet();return true}
  if(T.st!='idle'){if(T.st=='inspect'||T.next=='runI')cancelInsp();return true}
  if(selMode){selMode=false;sel.clear();renderTimes();return true}
  if(ui.tab=='settings'&&ui.setPage){ui.setPage='';saveUI();renderSettings();return true}
  if(ui.tab!='timer'){go('timer');return true}
  return false;
};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&T.st!='running'&&T.st!='idle'){cancelInsp()}});

window.CL={$,$$,esc,I,IC,LS,toast,go,openSheet,closeSheet,copy,buzz,beep,fmt,sheetOpen,ui,saveUI,render};
/* one-off repair: an early Cube X CSV import read millisecond times as seconds (19175 ms became 5h 19m) */
(()=>{if(LS.get('cl.fixcx',0))return;const ids=new Set(state.sessions.filter(s=>/^Cube X/.test(s.name)).map(s=>s.id));let n=0;
  state.solves.forEach(x=>{if(ids.has(x.sid)&&x.t>=3600000&&x.t%1000==0){x.t/=1000;n++;op('v',x.id,strip(x))}});LS.set('cl.fixcx',1);if(n){saveLocal();setTimeout(()=>toast(`Fixed ${n} Cube X times`),800)}})();
/* FMC attempts (fmc.js) */
if(window.FMC){FMC.init({ses,solvesOf,val,lab,fmt:x=>fmt(x),renderTimer:()=>{if(ui.tab=='timer')renderTimer()},curScr:()=>curScr,openSheet,closeSheet,toast,ask,copy,
  addFm(o){const so={id:rid(),sid:o.sid,t:o.t,p:o.p,fm:o.fm,d:Date.now(),s:o.s,pz:'333fm',sol:o.sol,steps:o.steps,dur:o.dur};if(o.c)so.c=o.c;putSolve(so);lastId=so.id;
    if(!o.own&&o.sid==S.cur){if(curScr)prevScrs.push(curScr);curScr=genScr()}}})}
RS.on(()=>{if(!timerOnly&&!curScr&&T.st=='idle'&&!sesTrain(ses())){curScr=genScr();if(curScr&&ui.tab=='timer')renderTimer()}});
applyTheme();curScr=genScr();render();[...new Set(state.sessions.map(x=>x.puzzle))].forEach(z=>RS.fill(z));try{localStorage.removeItem('cl.daily')}catch(e){}if(!dailyScr(dailyPz()))dailyLoad(dailyPz()).catch(()=>{});if(window.FMC&&fmSes(ses()))FMC.resume();
/* an export shared to CubeTime from another app ("Share" or "Open with") */
window.onSharedImport=()=>{let t='';try{t=AB&&AB.takeShared?AB.takeShared():''}catch(e){}if(!t)return;
  try{toast(bulk(()=>importBackup(t)),6000);lastId=null;render()}catch(e){toast('Couldn’t find any solve times in what was shared',4000)}};
setTimeout(window.onSharedImport,600);
setTimeout(initDb,0);
setTimeout(()=>{if(state.solves.some(x=>x.vid))vidPrune()},3000);
}
