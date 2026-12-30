/* CubeTime — Rubik's Clock simulator (WCA notation).
   Dials are numbered 0-8 row by row as you look at a side (0 = top left). f is the side facing you, b the other side
   as seen when you look at it. A dial value is hours away from 12 (0-11).
   "UR3+": only the UR pin up, turn 3 hours clockwise. Every front dial in the 2x2 block of an up pin turns;
   on the back only the corner dials behind the up pins turn (the other way, as seen from the back). y2 turns the clock over. */
var CLOCK=(function(){
  var PINS={UL:[1,0,0,0],UR:[0,1,0,0],DL:[0,0,1,0],DR:[0,0,0,1],U:[1,1,0,0],D:[0,0,1,1],L:[1,0,1,0],R:[0,1,0,1],ALL:[1,1,1,1],'/':[0,1,1,0],'\\':[1,0,0,1]};
  var BLOCK=[[0,1,3,4],[1,2,4,5],[3,4,6,7],[4,5,7,8]],CORNER=[0,2,6,8],BACK=[2,0,8,6];/* pin order UL UR DL DR */
  function solved(){return {f:[0,0,0,0,0,0,0,0,0],b:[0,0,0,0,0,0,0,0,0],pins:[0,0,0,0]}}
  function clone(s){return {f:s.f.slice(),b:s.b.slice(),pins:s.pins.slice()}}
  var RE=/^(UR|DR|DL|UL|ALL|U|R|D|L|\/|\\)(\d+)([+-])$/;
  function tokens(alg){return String(alg).trim().split(/\s+/).filter(function(t){return RE.test(t)||t=='y2'||PINS[t]&&t.length==2})}
  /* which dials a move turns, and by how much per hour: [{side,dial,dir}] */
  function effect(tk){var m=tk.match(RE);if(!m)return null;var p=PINS[m[1]],e=[],seen={};
    for(var i=0;i<4;i++)if(p[i]){BLOCK[i].forEach(function(d){if(!seen[d]){seen[d]=1;e.push({side:'f',dial:d,dir:1})}});e.push({side:'b',dial:BACK[i],dir:-1})}
    return {pins:p,amt:(+m[2])*(m[3]=='+'?1:-1),dials:e}}
  function flip(s){var r={f:s.b.slice(),b:s.f.slice(),pins:[1-s.pins[1],1-s.pins[0],1-s.pins[3],1-s.pins[2]]};return r}
  function move(s,tk){if(tk=='y2')return flip(s);
    if(PINS[tk]&&tk.length==2){var q=clone(s);q.pins=PINS[tk].slice();return q}
    var e=effect(tk);if(!e)return s;var n=clone(s);n.pins=e.pins.slice();
    e.dials.forEach(function(d){var a=n[d.side];a[d.dial]=(((a[d.dial]+d.dir*e.amt)%12)+12)%12});return n}
  function apply(s,alg){tokens(alg).forEach(function(t){s=move(s,t)});return s}
  function invert(alg){return tokens(alg).filter(function(t){return !(PINS[t]&&t.length==2)}).reverse().map(function(t){var m=t.match(RE);return m?m[1]+m[2]+(m[3]=='+'?'-':'+'):t}).join(' ')}
  function isSolved(s){return s.f.every(function(v){return !v})&&s.b.every(function(v){return !v})}
  return {solved:solved,clone:clone,tokens:tokens,effect:effect,move:move,apply:apply,invert:invert,isSolved:isSolved,PINS:PINS};
})();
if(typeof module!='undefined')module.exports=CLOCK;
