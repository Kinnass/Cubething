/* CubeTime: official-style random-state scrambles from cubing.js (https://js.cubing.net, MPL-2.0).
   Bundled by tools/build-rs.sh into web/js/rs/. The search runs in module workers, so the page never blocks. */
import {randomScrambleForEvent,experimentalDeriveScrambleForEvent} from 'cubing/scramble';
import {setSearchDebug} from 'cubing/search';
setSearchDebug({logPerf:false,showWorkerInstantiationWarnings:false,prioritizeEsbuildWorkaroundForWorkerInstantiation:true,scramblePrefetchLevel:'none',allowDerivedScrambles:true});

/* The daily scramble is the same for everyone: it is derived from a fixed seed, the date and the event.
   Most events use cubing.js's own scramble derivation (seed level 5 + 3 salts = level 8).
   4x4, 4BLD, 3BLD, FTO and Clock are not (reliably) derivable there, so they run the normal random-state search in
   rs-daily.js with a random source seeded from the same date and event. The random-move events (5x5-7x7, 5BLD,
   Megaminx) return null: the app makes those with its own seeded random-move generator. */
const SEED='6705'+'c0be71e5'.repeat(7)+'c0be';
const DERIVE=new Set(['222','333','333oh','333fm','pyram','skewb','sq1']);// checked: the same output in every run
const SEEDED=new Set(['444','444bf','333bf','fto','clock']);
let dw=null,dn=0;const dwait=new Map();
function dailyWorker(){if(dw)return dw;dw=new Worker(new URL('./rs-daily.js',import.meta.url),{type:'module'});
  dw.onmessage=e=>{const w=dwait.get(e.data.id);if(!w)return;dwait.delete(e.data.id);e.data.err?w[1](new Error(e.data.err)):w[0](e.data.scr)};
  dw.onerror=e=>{for(const w of dwait.values())w[1](e);dwait.clear()};return dw}
async function daily(date,ev){
  if(!/^\d{4}-\d\d-\d\d$/.test(date))throw new Error('bad date');
  if(SEEDED.has(ev))return new Promise((res,rej)=>{const id=++dn;dwait.set(id,[res,rej]);dailyWorker().postMessage({id,key:'cubetime-daily|'+date+'|'+ev,ev})});
  if(DERIVE.has(ev))return (await experimentalDeriveScrambleForEvent(SEED,[date,ev,'cubetime-daily'],ev)).toString();
  return null;
}
window.RSLIB={get:async ev=>(await randomScrambleForEvent(ev)).toString(),daily};
window.dispatchEvent(new Event('rslib-ready'));
