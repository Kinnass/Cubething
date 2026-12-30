/* CubeTime — FMC technique tutorials: Domino Reduction, Domino Finish, NISS.
   Every example solve and every case label here is checked by tools/verify-algs.js on the cubie model.
   A lesson is [title, summary, body, example]. Body: paragraphs split by blank lines, "• " bullets, `moves` in backticks.
   Example: {scr, steps:[{l, m, side:'n'|'i', note}], sol}: side 'i' = moves done on the inverse scramble (NISS). */
var ALG_FMC=(function(){
var SCR="U' B2 D' L2 U2 B2 U L2 D2 F2 U B2 U L2 U L' U' L' B U' F R D U B2";
var EO="F' D L B' F",DR="R2 U R D L2 F2 U' L'",FIN="B2 F2 U2 L2 U' B2 U' B2 R2 F2 U R2";
var EO2="F' D L' B' F",DR2="U B2 R U' L F2 D2 U2 L",FIN2="U2 R2 D B2 U' B2 D R2";
var NORMAL={scr:SCR,steps:[
  {l:'EO on F/B (5 moves)',m:EO,side:'n',note:'8 bad edges at the start. Afterwards no edge is flipped: the cube can be solved without F or B quarter turns. Case: 5c3e.'},
  {l:'DR on U/D (8 moves)',m:DR,side:'n',note:'Only U, D, R, L and F2, B2, so EO stays. After `R2 U R` it is 4c2e; `D L2 F2 U\'` lines the pieces up and the `L\'` trigger finishes it. Every U and D sticker is now on U or D.'},
  {l:'Domino Finish (12 moves)',m:FIN,side:'n',note:'Only U, D and half turns from here, so DR is never broken.'}],
  sol:EO+' '+DR+' '+FIN};
var NISSX={scr:SCR,steps:[
  {l:'EO on normal (5 moves)',m:EO2,side:'n',note:'A different 5-move EO than in the DR example. Case: 5c3e.'},
  {l:'Switch: DR on the inverse (9 moves)',m:DR2,side:'i',note:'The inverse scramble is the inverse of everything so far: (scramble + EO)\'. It keeps EO, so DR works there too: 4c2e after 5 moves, then the `L` trigger.'},
  {l:'Domino Finish on the inverse (8 moves)',m:FIN2,side:'i',note:'This DR finishes in 8 instead of 12.'}],
  sol:"F' D L' B' F R2 D' B2 U B2 D' R2 U2 L' U2 D2 F2 L' U R' B2 U'"};
return [
{ev:'333fm',id:'fmc-dr',name:'Domino Reduction (DR)',kind:'tut',desc:'The step-by-step method behind most top FMC results: EO, then DR, then finish.',cases:[
['What DR is','Reduce the cube so it can be solved with U, D and half turns only.',
`Domino Reduction (DR) splits a solve into small steps that are each easy to find with few moves:

• EO: edge orientation on one axis.
• DR: the cube can be solved with \`U D R2 L2 F2 B2\` only.
• Finish: solve it with those moves (see Domino Finish).

The name comes from the 3×3×2 "domino" puzzle, which only has those moves. After DR the cube behaves like one: the U and D faces only show the U and D colours (white/yellow), and the middle-layer edges are in the middle layer.

A full DR solve is usually 20 to 30 moves, and it works on every scramble, which is why it is the main FMC method today.`],
['Step 1: EO (edge orientation)','Orient every edge on one axis: 3 to 6 moves.',
`An edge is "good" on the F/B axis when it can be solved without F or B quarter turns. U, D, R, L and F2, B2 never change that; one quarter turn of F or B flips four edges.

• Count the bad edges: 0, 2, 4, 6, 8, 10 or 12 (always even).
• Find short sequences that end with a quarter turn of F or B and bring the count to 0.
• Try all three axes (F/B, R/L, U/D): one of them is usually much shorter.

In FMC, write down every short EO you find (3 to 5 moves): you choose between them in the next step.`],
['Step 2: DR from EO','Orient the corners and put the E-slice edges in the E slice.',
`From EO on F/B, use only \`U D R L F2 B2\` (EO stays) and aim for DR on U/D:

• every corner shows its U or D colour on U or D;
• the four middle-layer (E-slice) edges are in the E slice.

DR cases are named by what is still wrong: "4c2e" means 4 corners not oriented and 2 E-slice edges outside the E slice. Lower is not always better: what matters is how close it is to a trigger.

R and L quarter turns change the corners and the slice; U and D move pieces into place for them. Typical DR from EO: 5 to 9 moves.`],
['Triggers','The last moves of DR: a quarter turn of R or L that fixes everything at once.',
`A trigger is a short sequence, ending in a quarter turn of R or L, that finishes DR when the bad pieces are lined up for it. These are checked on the cube (case before the trigger → DR):

• \`R\`: solves a 4c2e (4 corners in the R layer, 2 edges).
• \`R U R'\`, \`R U' R'\`, \`R' U R\`: solve a 3c1e.
• \`R U2 R'\`, \`R F2 R'\`: solve a 4c1e.
• \`R L\`: solves an 8c4e.

So DR is: from EO, use U, D, F2, B2 (and R/L) to build one of these cases, then do the trigger. In the worked example, \`R2 U R\` reaches a 4c2e, \`D L2 F2 U'\` lines its pieces up with the L layer, and the \`L'\` trigger finishes DR.`],
['Worked example','EO 5 + DR 8 + finish 12 = 25 moves, with the cube after every step.',
`Scramble: \`${SCR}\`

Follow the steps below: watch the U and D faces turn white and yellow only after the DR step.`,NORMAL]]},

{ev:'333fm',id:'fmc-df',name:'Domino Finish (DF)',kind:'tut',desc:'Solving the cube after DR with U, D and half turns only.',cases:[
['The moves','After DR, only U, D, R2, L2, F2, B2 are used.',
`Every move in \`U D R2 L2 F2 B2\` keeps DR, so from here you can never break what you built. That makes the cube much smaller: there are about 20 billion DR states against 43 quintillion full cube states.

A good finish from DR is 10 to 14 moves. The worked example's finish is 12.`],
['Direct finish: blocks','Build blocks with DR moves, then solve the rest.',
`Blockbuilding works inside DR too, it is just slower to see:

• Make pairs and 1×2×2 blocks on U and D with U, D and half turns.
• Grow them into a 2×2×3 or two 1×2×3 blocks.
• Finish the last pieces; leave a few if an insertion will fix them.

Since the colours on U and D are already right, look at the side stickers to see which pieces match.`],
['HTR (half turn reduction)','A second reduction: then only half turns are needed.',
`Instead of finishing directly, many solvers do one more step: HTR, to a state solvable with \`U2 D2 R2 L2 F2 B2\` only.

• From DR, HTR usually takes 3 to 7 moves (U and D quarter turns plus half turns).
• The half-turn finish is then usually 8 to 12 moves, and it is easy to see because each piece can only be in a few places.

DR → HTR → finish is the most reliable way to a good DR solve; direct finishes are sometimes shorter.`],
['Leave slice','Solve everything but the E slice, then fix it with an insertion.',
`After DR the E-slice edges are already in the E slice, but often in the wrong order. A common trick:

• Solve everything except those edges (the "slice").
• Write down the skeleton and fix the last edges by inserting a short edge cycle somewhere in it, where moves cancel.

This often saves several moves compared with solving the slice directly.`],
['Worked example','The 12-move finish from the DR example.',
`The same solve as in Domino Reduction: after EO \`${EO}\` and DR \`${DR}\`, the finish \`${FIN}\` uses only U, D and half turns. Step through it and watch DR stay intact the whole time.`,NORMAL]]},

{ev:'333fm',id:'fmc-niss',name:'NISS',kind:'tut',desc:'Normal-Inverse Scramble Switch: solve the inverse scramble when it is easier.',cases:[
['The idea','A solution of the inverse scramble, inverted, solves the scramble.',
`NISS stands for Normal-Inverse Scramble Switch. The inverse scramble is the scramble written backwards with every move inverted: \`R U F'\` becomes \`F U' R'\`.

If a sequence X solves the inverse scramble, then X backwards and inverted solves the normal scramble. So you can find steps on whichever side looks better, and even switch in the middle of a solve.`],
['The rule','Moves on the inverse go at the end, backwards and inverted.',
`Write moves found on the inverse in brackets. If you did N on the normal scramble and (I) on the inverse, the final solution is:

N + (I backwards and inverted)

Example: normal \`R U\`, then inverse \`(F D')\`. Whatever you add later on the normal side goes in the middle, and the solution ends with \`D F'\`: \`R U … D F'\`.`],
['Switching mid-solve','The inverse scramble includes the moves you already did.',
`When you switch after doing N on the normal side, the scramble to solve on the inverse side is the inverse of (scramble + N). Write it out (or set it up on a second cube) and continue there.

Everything done before keeps working: EO is still EO on the inverse, and a block on one side is a block on the other.`],
['Premoves','A move at the start of one side is a move at the end of the other.',
`If a step on the normal side would be perfect except for one move, add that move at the start of the inverse (a premove), or the other way round. In the final solution it ends up at the very end, and it often cancels with the last moves.

Strong FMC solvers check both sides for every step: EO, DR and blocks.`],
['Worked example','EO on normal, then DR and finish on the inverse: 22 moves instead of 25.',
`Scramble: \`${SCR}\` (the same as in the DR example, which took 25 moves).

Here the EO is done on the normal side, then the solve switches to the inverse for DR and the finish. Steps on the inverse show the inverse scramble's cube.`,NISSX]]}
];})();
if(typeof module!='undefined')module.exports=ALG_FMC;
