/* CubeTime — Square-1 simulator.
   Angles are in twelfths of a turn (30°), measured from the right face (+x) towards the front (+z), seen from above.
   Each layer has 12 slots; slot k is centred on angle 30k. An edge fills one slot, a corner two.
   Pieces 0-7 start on top, 8-15 on the bottom: edges at slots 0,3,6,9 and corners at 1-2, 4-5, 7-8, 10-11.
   (x,y): top x twelfths clockwise seen from above, bottom y twelfths clockwise seen from below.
   /: the right half (slots 10,11,0,1,2,3, between the cuts at -75° and 105°) turns 180°. */
var SQ1=(function(){
  function solved(){var t=[],b=[],lay=[0,1,1,2,3,3,4,5,5,6,7,7];for(var k=0;k<12;k++){t.push(lay[k]);b.push(lay[k]+8)}return {t:t,b:b,m:0}}
  function clone(s){return {t:s.t.slice(),b:s.b.slice(),m:s.m}}
  var RIGHT=[10,11,0,1,2,3];
  function canSlice(s){return s.t[9]!=s.t[10]&&s.t[3]!=s.t[4]&&s.b[9]!=s.b[10]&&s.b[3]!=s.b[4]}
  /* the layers can only turn so that no corner is cut by the slice line */
  function turn(s,x,y){var t=new Array(12),b=new Array(12);for(var k=0;k<12;k++){t[((k+x)%12+12)%12]=s.t[k];b[((k-y)%12+12)%12]=s.b[k]}return {t:t,b:b,m:s.m}}
  function slice(s){if(!canSlice(s))return null;var r=clone(s);
    for(var i=0;i<6;i++){var k=RIGHT[i],j=((1-k)%12+12)%12;r.b[j]=s.t[k];r.t[j]=s.b[k]}r.m^=1;return r}
  /* "(1,0)/(-1,2)/" or "1,0 / -1,2 /" -> ['(1,0)','/','(-1,2)','/'] */
  function tokens(alg){var r=[],re=/\(?\s*(-?\d+)\s*,\s*(-?\d+)\s*\)?|\//g,m;
    while((m=re.exec(String(alg)))){if(m[0]=='/')r.push('/');else r.push('('+(+m[1])+','+(+m[2])+')')}return r}
  function move(s,tk){if(tk=='/')return slice(s);var m=tk.match(/^\((-?\d+),(-?\d+)\)$/);return m?turn(s,+m[1],+m[2]):s}
  function apply(s,alg){var tk=tokens(alg);for(var i=0;i<tk.length;i++){s=move(s,tk[i]);if(!s)return null}return s}
  function invert(alg){return tokens(alg).reverse().map(function(t){if(t=='/')return '/';var m=t.match(/-?\d+/g),h=function(v){v=-v;return v==-6?6:v};return '('+h(m[0])+','+h(m[1])+')'}).join('').replace(/\)\(/g,') (').replace(/\/\(/g,'/ (').replace(/\)\//g,')/')}
  function format(tk){return tk.join('').replace(/\)\//g,')/ ').replace(/\/\(/g,'/ (').replace(/\)\(/g,') (').trim()}
  function key(s){return s.t.join(',')+'|'+s.b.join(',')+'|'+s.m}
  function isSolved(s){var z=solved();return key(s)==key(z)}
  return {solved:solved,clone:clone,canSlice:canSlice,turn:turn,slice:slice,tokens:tokens,move:move,apply:apply,invert:invert,format:format,key:key,isSolved:isSolved,RIGHT:RIGHT};
})();
if(typeof module!='undefined')module.exports=SQ1;
