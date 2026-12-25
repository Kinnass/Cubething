/* CubeTime: official-style random-state scrambles from cubing.js (https://js.cubing.net, MPL-2.0).
   Bundled by tools/build-rs.sh into web/js/rs/. The search runs in a module worker, so the page never blocks. */
import {randomScrambleForEvent} from 'cubing/scramble';
import {setSearchDebug} from 'cubing/search';
setSearchDebug({logPerf:false,showWorkerInstantiationWarnings:false,prioritizeEsbuildWorkaroundForWorkerInstantiation:true,scramblePrefetchLevel:'none'});
window.RSLIB={get:async ev=>(await randomScrambleForEvent(ev)).toString()};
window.dispatchEvent(new Event('rslib-ready'));
