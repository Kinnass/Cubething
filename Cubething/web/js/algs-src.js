/* Hand-written algorithm sets (checked by tools/verify-algs.js before they ship).
   kind: f2l | ll | pll | ll2 | pbl2 | lln (NxN: everything but the U layer kept) | edges (only edge pieces move)
         | cyc (pure 3-cycle) | minx (megaminx LL) */
var ALG_SRC=[
{ev:'333',id:'f2l',name:'F2L',kind:'f2l',desc:'All 41 first-two-layers cases, front-right slot.',cases:[
['1',"U R U' R'"],['2',"U' F' U F"],['3',"F' U' F"],['4',"R U R'"],
['5',"U' R U R' U2 R U' R'"],['6',"U F' U' F U2 F' U F"],['7',"U' R U2 R' U2 R U' R'"],['8',"U F' U2 F U2 F' U F"],
['9',"U' R U' R' U F' U' F"],['10',"U' R U R' U R U R'"],['11',"U' R U2 R' U F' U' F"],['12',"R U' R' U R U' R' U2 R U' R'"],
['13',"U F' U F U' F' U' F"],['14',"U' R U' R' U R U R'"],['15',"R' D' R U' R' D R U R U' R'"],['16',"R U' R' U2 F' U' F"],
['17',"R U2 R' U' R U R'"],['18',"F' U2 F U F' U' F"],['19',"U R U2 R' U R U' R'"],['20',"U' F' U2 F U' F' U F"],
['21',"U2 R U R' U R U' R'"],['22',"U2 F' U' F U' F' U F"],['23',"U R U' R' U' R U' R' U R U' R'"],['24',"F U R U' R' F' R U' R'"],
['25',"U' R' F R F' R U R'"],['26',"U R U' R' F R' F' R"],['27',"R U' R' U R U' R'"],['28',"R U R' U' F R' F' R"],
['29',"R' F R F' R U' R' U R U' R' U2 R U' R'"],['30',"R U R' U' R U R'"],['31',"U' R' F R F' R U' R'"],['32',"U R U' R' U R U' R' U R U' R'"],
['33',"U' R U' R' U2 R U' R'"],['34',"U R U R' U2 R U R'"],['35',"U' R U R' U F' U' F"],['36',"U2 R' F R F' U2 R U R'"],
['37',"R2 U2 F R2 F' U2 R' U R'"],['38',"R U' R' U' R U R' U2 R U' R'"],['39',"R U' R' U R U2 R' U R U' R'"],['40',"R U' R' F' U' F U' R U R'"],
['41',"R U' R' U2 R U R' U2 R U2 R'"]]},
{ev:'333',id:'oll2',name:'2-look OLL',kind:'ll',desc:'Beginner OLL: 3 edge cases, then 7 corner cases.',cases:[
['Line',"F R U R' U' F'"],['L shape',"f R U R' U' f'"],['Dot',"F R U R' U' F' f R U R' U' f'"],
['Sune',"R U R' U R U2 R'"],['Antisune',"R U2 R' U' R U' R'"],['H',"R U R' U R U' R' U R U2 R'"],['Pi',"R U2 R2 U' R2 U' R2 U2 R"],
['Headlights',"R2 D' R U2 R' D R U2 R"],['T',"r U R' U' r' F R F'"],['Bowtie',"F' r U R' U' r' F R"]]},
{ev:'333',id:'pll2',name:'2-look PLL',kind:'pll',desc:'Beginner PLL: 2 corner cases, then 4 edge cases.',cases:[
['Headlights (T)',"R U R' U' R' F R2 U' R' U' R U R' F'"],['Diagonal (Y)',"F R U' R' U' R U R' F' R U R' U' R' F R F'"],
['Ua',"R U' R U R U R U' R' U' R2"],['Ub',"R2 U R U R' U' R' U' R' U R'"],['H',"M2 U M2 U2 M2 U M2"],['Z',"M' U M2 U M2 U M' U2 M2"]]},
{ev:'333',id:'oll',name:'OLL',kind:'ll',desc:'All 57 orientation cases.',from:'OLL'},
{ev:'333',id:'pll',name:'PLL',kind:'pll',desc:'All 21 permutation cases.',from:'PLL'},
{ev:'333',id:'coll',name:'COLL (Sune & Antisune)',kind:'ll',desc:'Orient and permute the corners when the edges are already oriented.',cases:[
['S1',"R U R' U R U2 R'"],['S2',"L' R U R' U' L U2 R U2 R'"],['S3',"R U R' U' R' F R F' R U R' U R U2 R'"],['S4',"R U R' U R' F R F' R U2 R'"],['S6',"R U2 R' U' R U' R' U2 R U R' U R U2 R'"],
['A1',"R U2 R' U' R U' R'"],['A2',"R' U2 R U R' U R2 U2 R' U' R U' R'"],['A3',"R U2 R' U2 R' F R U R U' R' F'"],['A6',"L' U2 L U2 L F' L' F"]]},

{ev:'333oh',id:'ohpll',name:'OH PLL',kind:'pll',desc:'One-handed friendly PLLs, mostly R and U moves.',cases:[
['Ua',"R U' R U R U R U' R' U' R2"],['Ub',"R2 U R U R' U' R' U' R' U R'"],['H',"R2 U2 R U2 R2 U2 R2 U2 R U2 R2"],['Z',"R' U' R2 U R U R' U' R U R U' R U' R'"],
['T',"R U R' U' R' F R2 U' R' U' R U R' F'"],['Jb',"R U R' F' R U R' U' R' F R2 U' R'"],['Ja',"R' U2 R U R' U2 L U' R U L'"],['Y',"F R U' R' U' R U R' F' R U R' U' R' F R F'"],
['Aa',"x R' U R' D2 R U' R' D2 R2 x'"],['Ab',"x R2 D2 R U R' D2 R U' R x'"],['Ra',"R U' R' U' R U R D R' U' R D' R' U2 R'"],['V',"R' U R' U' y R' F' R2 U' R' U R' F R F"]]},
{ev:'333oh',id:'oholl',name:'OH 2-look OLL',kind:'ll',desc:'Easy one-handed orientation.',from:'oll2'},

{ev:'222',id:'ortoll',name:'Ortega OLL',kind:'ll2',desc:'Orient the top layer with the bottom face done.',cases:[
['Sune',"R U R' U R U2 R'"],['Antisune',"R U2 R' U' R U' R'"],['H',"R2 U2 R U2 R2"],['Pi',"F R U R' U' R U R' U' F'"],
['U',"F R U R' U' F'"],['T',"R U R' U' R' F R F'"],['L',"F R U' R' U' R U R' F'"]]},
{ev:'222',id:'pbl',name:'Ortega PBL',kind:'pbl2',desc:'Permute both layers once both faces are oriented.',cases:[
['Adjacent top',"R U R' U' R' F R2 U' R' U' R U R' F'"],['Diagonal top',"F R U' R' U' R U R' F' R U R' U' R' F R F'"],
['Adjacent both',"R2 U' B2 U2 R2 U' R2"],['Diagonal both',"R2 F2 R2"],['Adj top, diag bottom',"R U' R F2 R' U R'"],['Diag top, adj bottom',"R' U R' F2 R F' R"],
['Adjacent bottom',"R2 U F2 U2 R2 U R2"]]},

{ev:'444',id:'par4',name:'4x4 parity',kind:'lln',n:4,desc:'Reduction parities (Rw = two layers).',cases:[
['OLL parity',"Rw U2 x Rw U2 Rw U2 Rw' U2 Lw U2 Rw' U2 Rw U2 Rw' U2 Rw' x'"],['PLL parity',"2R2 U2 2R2 Uw2 2R2 Uw2"],]},
{ev:'444',id:'ep4',name:'4x4 edge pairing',kind:'pair',n:4,desc:'Flip-pair and the last two edges.',cases:[
['Flip pair (front)',"R U R' F R' F' R"],['Last 2 edges',"Dw R U R' F R' F' R Dw'"],['Last 2 edges (mirror)',"Dw' L' U' L F' L F L' Dw"]]},
{ev:'555',id:'l2e5',name:'5x5 last two edges',kind:'pair',n:5,desc:'Edge pairing with the last two edges.',cases:[
['L2E',"Dw R U R' F R' F' R Dw'"],['L2E (mirror)',"Dw' L' U' L F' L F L' Dw"],['Flip pair',"R U R' F R' F' R"]]},
{ev:'555',id:'par5',name:'5x5 parity',kind:'lln',n:5,desc:'Edge parity: two wings of one edge swapped.',cases:[
['Edge parity (wide)',"Rw2 B2 U2 Lw U2 Rw' U2 Rw U2 F2 Rw F2 Lw' B2 Rw2"],['Edge parity (slice)',"2R2 B2 U2 2L U2 2R' U2 2R U2 F2 2R F2 2L' B2 2R2"]]},
{ev:'666',id:'par6',name:'6x6 parity',kind:'lln',n:6,desc:'OLL and PLL parity for 6x6 (3Rw = three layers, 3R = third slice).',cases:[
['OLL parity',"3Rw U2 x 3Rw U2 3Rw U2 3Rw' U2 3Lw U2 3Rw' U2 3Rw U2 3Rw' U2 3Rw' x'"],['PLL parity',"3R2 U2 3R2 3Uw2 3R2 3Uw2"],
['Outer wing parity',"2R2 B2 U2 2L U2 2R' U2 2R U2 F2 2R F2 2L' B2 2R2"],['Inner wing parity',"3R2 B2 U2 3L U2 3R' U2 3R U2 F2 3R F2 3L' B2 3R2"]]},
{ev:'666',id:'ep6',name:'6x6 edge pairing',kind:'pair',n:6,desc:'Last two edges for big cubes.',cases:[['L2E',"Dw R U R' F R' F' R Dw'"],['L2E inner',"3Dw R U R' F R' F' R 3Dw'"],['Flip pair',"R U R' F R' F' R"]]},
{ev:'777',id:'par7',name:'7x7 parity',kind:'lln',n:7,desc:'Wing parities on 7x7 (2R / 3R = single inner slices).',cases:[
['Outer wing parity',"2R2 B2 U2 2L U2 2R' U2 2R U2 F2 2R F2 2L' B2 2R2"],['Inner wing parity',"3R2 B2 U2 3L U2 3R' U2 3R U2 F2 3R F2 3L' B2 3R2"],['Outer wing parity (wide)',"Rw2 B2 U2 Lw U2 Rw' U2 Rw U2 F2 Rw F2 Lw' B2 Rw2"],['Inner wing parity (wide)',"3Rw2 B2 U2 3Lw U2 3Rw' U2 3Rw U2 F2 3Rw F2 3Lw' B2 3Rw2"]]},
{ev:'777',id:'ep7',name:'7x7 edge pairing',kind:'pair',n:7,desc:'Last two edges for big cubes.',cases:[['L2E',"Dw R U R' F R' F' R Dw'"],['L2E inner',"3Dw R U R' F R' F' R 3Dw'"],['Flip pair',"R U R' F R' F' R"]]},

{ev:'333bf',id:'opswap',name:'Old Pochmann swaps',kind:'swap',desc:'The swap algorithms Old Pochmann is built on.',cases:[
['Edges: T perm',"R U R' U' R' F R2 U' R' U' R U R' F'"],['Corners: modified Y perm',"R U' R' U' R U R' F' R U R' U' R' F R"],['Ja (edge B/A)',"R' U L' U2 R U' R' U2 R L"],['Jb (edge B/C)',"R U R' F' R U R' U' R' F R2 U' R'"],['Parity: Ra',"R U' R' U' R U R D R' U' R D' R' U2 R'"]]},
{ev:'333fm',id:'fmc',name:'FMC insertions',kind:'cyc',desc:'Short commutators to insert into skeletons.',cases:[
['A perm (9)',"R' F R' B2 R F' R' B2 R2"],['Niklas (8)',"R U' L' U R' U' L U"],['Corner comm [R, U\' L\' U]',"R U' L' U R' U' L U"],['Corner comm [R\' D\' R, U]',"R' D' R U R' D R U'"],
['Edge 3-cycle (M)',"M2 U M U2 M' U M2"],['Edge 3-cycle [M\', U2]',"M' U2 M U2"],]},
{ev:'minx',id:'minxll',name:'Megaminx last layer',kind:'minx',desc:'Common last layer algorithms (U2 = 144°).',cases:[
['Edge flip (line)',"F R U R' U' F'"],['Edge flip (L)',"F U R U' R' F'"],['Sune',"R U R' U R U2' R'"],['Antisune',"R U2 R' U' R U' R'"],['Sexy-sledge',"R U R' U' R' F R F'"]]},
{ev:'clock',id:'clock7',name:'7-simul steps',kind:'text',desc:'The 7-simul method: dial moves written as pin positions.',cases:[
['1. Front cross (UR pin)','Pins UR: turn to match the top and right edges with the centre.'],['2. Front cross (DR pin)','Pins DR: match the bottom edge.'],['3. Front cross (DL)','Pins DL: match the left edge, the front cross is done.'],
['4. Flip (y2)','Turn the clock over, keep the same grip.'],['5. Back cross','Repeat steps 1–3 on the back, using the same pin pattern.'],['6. Corners (all pins up)','Match each corner to 12 o\'clock with all four pins up, then turn every dial home.']]}
];
if(typeof module!='undefined')module.exports=ALG_SRC;
