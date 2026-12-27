/* CubeTime daily-scramble worker for 4x4, 4BLD, 3BLD, FTO and Clock: cubing.js's random-state search, fed by a seeded random
   source instead of crypto, so the same date and event give the same scramble on every phone. */
import {setIsInsideWorker,addOrientationSuffix,random333OrientedScramble} from './node_modules/cubing/dist/lib/cubing/chunks/chunk-QOLD6GH2.js';
import {random444Scramble} from './node_modules/cubing/dist/lib/cubing/chunks/search-dynamic-solve-4x4x4-KNSBAM7Q.js';
import {getRandomFTOScramble} from './node_modules/cubing/dist/lib/cubing/chunks/search-dynamic-solve-fto-CSXJYISF.js';
setIsInsideWorker(true);
let a=0;
function seed(s){let h=1779033703^s.length;for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=h<<13|h>>>19}a=h>>>0}
function next(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return (t^t>>>14)>>>0}
Object.defineProperty(globalThis.crypto,'getRandomValues',{configurable:true,value:arr=>{for(let i=0;i<arr.length;i++)arr[i]=next();return arr}});
/* Clock is random-state when every move turns a uniformly random amount (-5..6), in TNoodle's (WCA) move order */
function clock(){return ['UR','DR','DL','UL','U','R','D','L','ALL','y2','U','R','D','L','ALL'].map(m=>{if(m=='y2')return m;const v=next()%12-5;return m+Math.abs(v)+(v<0?'-':'+')}).join(' ')}
const ORIENT=[[null,'x','x2',"x'",'z',"z'"],[null,'y','y2',"y'"]];
let chain=Promise.resolve();
self.onmessage=e=>{const {id,key,ev}=e.data;
  chain=chain.then(async()=>{try{seed(key);let alg;
    if(ev=='fto')alg=await getRandomFTOScramble();
    else if(ev=='333bf')alg=await random333OrientedScramble();
    else if(ev=='clock')alg=clock();
    else{alg=await random444Scramble();if(ev=='444bf')alg=addOrientationSuffix(alg,ORIENT)}
    self.postMessage({id,scr:String(alg)})}catch(err){self.postMessage({id,err:String(err&&err.message||err)})}})};
