/* CubeTime — sticker simulators for non-cube puzzles (Pyraminx, Skewb, Megaminx).
   Each puzzle is a list of stickers {p: piece point, n: face normal, f: face name};
   a move rotates every sticker whose piece lies on the turning side of a plane. */
var PUZ=(function(){
  function nrm(v){var l=Math.hypot(v[0],v[1],v[2]);return [v[0]/l,v[1]/l,v[2]/l]}
  function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
  function rot(v,k,t){// Rodrigues, k unit axis, t radians (counter-clockwise seen from the tip of k)
    var c=Math.cos(t),s=Math.sin(t),d=dot(k,v);
    return [v[0]*c+(k[1]*v[2]-k[2]*v[1])*s+k[0]*d*(1-c),v[1]*c+(k[2]*v[0]-k[0]*v[2])*s+k[1]*d*(1-c),v[2]*c+(k[0]*v[1]-k[1]*v[0])*s+k[2]*d*(1-c)]}
  function close(a,b){return Math.abs(a[0]-b[0])<1e-6&&Math.abs(a[1]-b[1])<1e-6&&Math.abs(a[2]-b[2])<1e-6}
  /* build a permutation: perm[i] = index where sticker i goes */
  function permFor(st,axis,cut,ang){
    return st.map(function(s,i){if(dot(s.p,axis)<=cut)return i;var p=rot(s.p,axis,ang),n=rot(s.n,axis,ang);
      for(var j=0;j<st.length;j++)if(close(st[j].p,p)&&close(st[j].n,n))return j;throw new Error('no match')})}
  function compose(a,b){/* do a then b */var r=new Array(a.length);for(var i=0;i<a.length;i++)r[i]=b[a[i]];return r}
  function power(p,k){var r=p.map(function(_,i){return i});for(var i=0;i<k;i++)r=compose(r,p);return r}

  /* ---- Pyraminx: U top vertex, L front-left, R front-right, B back; faces F (green), L, R, D ---- */
  function pyraminx(){
    var h=Math.sqrt(8/9);var V={U:[0,1,0],L:[-Math.sqrt(2/3),-1/3,Math.sqrt(2)/3],R:[Math.sqrt(2/3),-1/3,Math.sqrt(2)/3],B:[0,-1/3,-2*Math.sqrt(2)/3]};
    // face opposite each vertex: U->D, B->F, R->L face, L->R face
    var FO={U:'D',B:'F',R:'L',L:'R'},st=[];
    var vs=Object.keys(V);
    vs.forEach(function(v){vs.forEach(function(w){if(w==v)return;var face=FO[w],n=V[w].map(function(x){return -x});
      st.push({p:V[v].map(function(x){return x*3}),n:n,f:face,k:'tip'+v});// tip
      st.push({p:V[v].map(function(x){return x*1.5}),n:n,f:face,k:'ctr'+v});// centre
    })});
    for(var i=0;i<4;i++)for(var j=i+1;j<4;j++){var a=vs[i],b=vs[j],m=[0,1,2].map(function(t){return V[a][t]+V[b][t]});
      vs.forEach(function(w){if(w==a||w==b)return;st.push({p:m,n:V[w].map(function(x){return -x}),f:FO[w],k:'e'+a+b})})}
    var M={};vs.forEach(function(v){var ax=V[v];M[v]=permFor(st,ax,0.6,-2*Math.PI/3);M[v.toLowerCase()]=permFor(st,ax,2,-2*Math.PI/3)});
    return {st:st,M:M,axes:vs,faces:['F','L','R','D']};
  }
  /* ---- Skewb (WCA notation): R = bottom-right-back corner, U = top-left-back, L = bottom-left-front, B = bottom-left-back ---- */
  function skewb(){
    var st=[],F={U:[0,1,0],D:[0,-1,0],R:[1,0,0],L:[-1,0,0],F:[0,0,1],B:[0,0,-1]};
    for(var f in F){var n=F[f];st.push({p:n.slice(),n:n,f:f,k:'c'+f});
      for(var x=-1;x<=1;x+=2)for(var y=-1;y<=1;y+=2)for(var z=-1;z<=1;z+=2){var c=[x,y,z];if(dot(c,n)>0)st.push({p:c,n:n,f:f,k:'k'+x+y+z})}}
    var AX={R:[1,-1,-1],U:[-1,1,-1],L:[-1,-1,1],B:[-1,-1,-1]},M={};
    for(var a in AX)M[a]=permFor(st,nrm(AX[a]),0,-2*Math.PI/3);
    return {st:st,M:M,axes:Object.keys(AX),faces:Object.keys(F)};
  }
  /* ---- Megaminx: U on top, F at the front, R/L either side of F, BR/BL behind them, D-layer faces below ---- */
  function megaminx(){
    var t=Math.atan(2)/1;// angle between U normal and an upper-ring face normal is atan(2)
    var N={U:[0,1,0],D:[0,-1,0]},up=['F','R','BR','BL','L'],dn=['DBL','DBR','DR','DF','DL'];// dn[i] is opposite up[i]
    up.forEach(function(f,i){var az=i*2*Math.PI/5;N[f]=[Math.sin(t)*Math.sin(az),Math.cos(t),Math.sin(t)*Math.cos(az)]});
    up.forEach(function(f,i){N[dn[i]]=N[f].map(function(x){return -x})});
    var names=Object.keys(N),st=[];
    // pieces: centres (normals), edges (sum of two adjacent normals), corners (sum of three mutually adjacent)
    var adj=function(a,b){return Math.abs(dot(N[a],N[b])-1/Math.sqrt(5))<1e-6};
    var add=function(fs,kind){var p=[0,0,0];fs.forEach(function(f){p=p.map(function(v,i){return v+N[f][i]})});
      fs.forEach(function(f){st.push({p:p,n:N[f],f:f,k:kind+fs.slice().sort().join('')})})};
    names.forEach(function(a){st.push({p:N[a].slice(),n:N[a],f:a,k:'c'+a})});
    for(var i=0;i<12;i++)for(var j=i+1;j<12;j++)if(adj(names[i],names[j])){add([names[i],names[j]],'e');
      for(var k=j+1;k<12;k++)if(adj(names[i],names[k])&&adj(names[j],names[k]))add([names[i],names[j],names[k]],'k')}
    var M={};names.forEach(function(f){M[f]=permFor(st,N[f],0.95,-2*Math.PI/5)});
    return {st:st,M:M,axes:names,faces:names,N:N};
  }
  /* ---- FTO (face-turning octahedron): a vertex points at you; U top, R right, F bottom, L left on the front;
     B, BL, BR, D behind (opposite F, R, L, U). Each face has 9 triangles: 3 corner, 3 edge and 3 centre stickers. ---- */
  function fto(){
    var s2=Math.SQRT2,r3=Math.sqrt(3),N={U:[0,s2,1],R:[s2,0,1],F:[0,-s2,1],L:[-s2,0,1]};
    for(var f in {U:1,R:1,F:1,L:1})N[{U:'D',R:'BL',F:'B',L:'BR'}[f]]=N[f].map(function(x){return -x});
    for(var g in N)N[g]=N[g].map(function(x){return x/r3});
    var h=Math.SQRT1_2,VX=[[0,0,1],[0,0,-1],[h,h,0],[-h,h,0],[-h,-h,0],[h,-h,0]],st=[];
    var add=function(a,b){return [a[0]+b[0],a[1]+b[1],a[2]+b[2]]},mul=function(a,k){return [a[0]*k,a[1]*k,a[2]*k]};
    for(var f2 in N){var n=N[f2],C=VX.filter(function(v){return Math.abs(dot(v,n)-1/r3)<1e-9});
      var pt=function(b){return add(add(mul(C[0],b[0]/3),mul(C[1],b[1]/3)),mul(C[2],b[2]/3))};
      var B=function(i,a,j,b){var r=[0,0,0];r[i]+=a;r[j]+=b;return r};
      var tri=function(ps,k){ps=ps.map(pt);st.push({p:mul(add(add(ps[0],ps[1]),ps[2]),1/3),n:n,f:f2,k:k,poly:ps})};
      for(var i=0;i<3;i++){var j=(i+1)%3,k=(i+2)%3;
        tri([B(i,3,j,0),B(i,2,j,1),B(i,2,k,1)],'k');tri([B(i,2,j,1),B(i,2,k,1),[1,1,1]],'c');tri([B(i,2,j,1),B(i,1,j,2),[1,1,1]],'e')}}
    var M={},cut=1/(3*r3);for(var a in N)M[a]=permFor(st,N[a],cut,-2*Math.PI/3);
    return {st:st,M:M,axes:Object.keys(N),faces:Object.keys(N),N:N,cut:cut,VX:VX};
  }
  var cache={};
  function get(k){return cache[k]||(cache[k]=k=='pyram'?pyraminx():k=='skewb'?skewb():k=='fto'?fto():megaminx())}
  /* parse "R U' R2 R2' x" style; returns a sticker permutation */
  function algPerm(k,alg){var P=get(k),r=P.st.map(function(_,i){return i});
    var toks=String(alg).replace(/[()]/g,' ').trim().split(/\s+/).filter(Boolean);
    for(var tk of toks){var m=tk.match(/^([A-Za-z]+?)(\d?)('?)$/);if(!m||!P.M[m[1]])throw new Error('bad move '+tk);
      var per=k=='minx'?5:3,q=(+m[2]||1);if(m[3])q=per-q;q=((q%per)+per)%per;r=compose(r,power(P.M[m[1]],q))}
    return r}
  /* colours after applying an alg: col[i] = face name of the sticker now at slot i */
  function state(k,alg){var P=get(k),p=algPerm(k,alg),c=new Array(p.length);for(var i=0;i<p.length;i++)c[p[i]]=P.st[i].f;return c}
  return {get:get,algPerm:algPerm,state:state,compose:compose};
})();
if(typeof module!='undefined')module.exports=PUZ;
