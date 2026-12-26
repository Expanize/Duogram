// Nonogram logic. States: 0 unknown, 1 filled, 2 crossed.
function clueOf(a){const r=[];let c=0;for(const v of a){if(v===1)c++;else if(c){r.push(c);c=0}}if(c)r.push(c);return r}
// Every square's value that is common to all valid arrangements, or null if none fits.
function solveLine(cl,ln){const n=ln.length,k=cl.length,F=new Uint8Array(n),E=new Uint8Array(n),memo=new Int8Array((n+2)*(k+1));
 const rec=(i,j)=>{if(i>=n)return j===k;const m=i*(k+1)+j;if(memo[m])return memo[m]===1;let ok=false;
  if(ln[i]!==1&&rec(i+1,j)){E[i]=1;ok=true}
  if(j<k){const e=i+cl[j];let fit=e<=n&&(e===n||ln[e]!==1);for(let x=i;fit&&x<e;x++)if(ln[x]===2)fit=false;
   if(fit&&rec(e===n?n:e+1,j+1)){for(let x=i;x<e;x++)F[x]=1;if(e<n)E[e]=1;ok=true}}
  memo[m]=ok?1:2;return ok};
 if(!rec(0,0))return null;return Array.from(ln,(v,i)=>v||(F[i]&&!E[i]?1:E[i]&&!F[i]?2:0))}
function cluesFor(n,sol){const R=[],C=[];for(let i=0;i<n;i++){R.push(clueOf(Array.from({length:n},(_,j)=>sol[i*n+j])));C.push(clueOf(Array.from({length:n},(_,j)=>sol[j*n+i])))}return{R,C}}
const lineAt=(g,n,q,i)=>{const l=new Array(n);for(let j=0;j<n;j++)l[j]=g[q?j*n+i:i*n+j];return l};
// Follow line logic from the lines in `todo` until it runs out. False on a contradiction. `cap` limits the lines looked at.
function spread(g,n,R,C,todo,cap=1e9){let looked=0;while(todo.size&&looked<cap){const id=todo.values().next().value;todo.delete(id);looked++;const q=id>=n?1:0,i=id%n,l=lineAt(g,n,q,i),s=solveLine((q?C:R)[i],l);if(!s)return{ok:false,looked,id};
  for(let j=0;j<n;j++)if(s[j]!==l[j]){g[q?j*n+i:i*n+j]=s[j];todo.add(q?j:n+j)}}return{ok:true,looked}}
// "What if": a square whose opposite value soon breaks a line. Returns the shortest such argument.
function findProbe(g,n,R,C,cap=14){let best=null;for(let i=0;i<n*n;i++){if(g[i])continue;const y=i/n|0,x=i%n;
  let near=(y===0||x===0||y===n-1||x===n-1)?1:0;if(x&&g[i-1])near++;if(x<n-1&&g[i+1])near++;if(y&&g[i-n])near++;if(y<n-1&&g[i+n])near++;if(!near)continue;
  for(const v of[1,2]){const h=g.slice();h[i]=v;const r=spread(h,n,R,C,new Set([y,n+x]),best?best.looked-1:cap);if(!r.ok&&(!best||r.looked<best.looked)){best={i,v:3-v,looked:r.looked,id:r.id};if(r.looked<=2)return best}}}return best}
// Solve the way a person does and add up the effort: how many lines must be scanned to find one that gives something,
// round after round, plus every "what if" needed when plain line logic is stuck. ok means solvable, so also unique.
function rate(n,R,C,maxProbe=0){const g=new Uint8Array(n*n);let rounds=0,effort=0,probes=0,first=0;
 for(;;){const got=[];let open=0,useful=0;for(let q=0;q<2;q++)for(let i=0;i<n;i++){const l=lineAt(g,n,q,i);if(!l.includes(0))continue;open++;const s=solveLine((q?C:R)[i],l);if(!s)return{ok:false,g};let u=false;for(let j=0;j<n;j++)if(s[j]!==l[j]){got.push([q?j*n+i:i*n+j,s[j]]);u=true}if(u)useful++}
  if(!open)break;
  if(useful){rounds++;effort+=open/useful;for(const[i,v]of got)g[i]=v;if(rounds===1)first=new Set(got.map(x=>x[0])).size/(n*n);continue}
  if(probes>=maxProbe)return{ok:false,g,rounds,effort,probes,first};const p=findProbe(g,n,R,C);if(!p)return{ok:false,g,rounds,effort,probes,first};probes++;effort+=8+p.looked;g[p.i]=p.v}
 return{ok:true,g,rounds,effort,probes,first}}
// 0 easy, 1 medium, 2 hard, 3 expert. A board that hands over much of itself at first look can't be hard, however long the rest takes.
function levelFor(r){const e=r.effort,f=r.first;return e>=60&&f<=.25?3:e>=26&&f<=.36?2:e>=9?1:0}
// Every start each run can still take. `must` = {k,a,b}: run k has to cover squares a to b.
function startsFor(cl,ln,must){const n=ln.length,K=cl.length,memo=new Map(),P=cl.map(()=>new Set());
 const fits=(i,k)=>{const e=i+cl[k];if(e>n||ln[e]===1||(must&&must.k===k&&!(i<=must.a&&e>must.b)))return false;for(let x=i;x<e;x++)if(ln[x]===2)return false;return true};
 const go=(i,k)=>{if(i>=n)return k===K;const m=i*(K+1)+k;if(memo.has(m))return memo.get(m);let ok=ln[i]!==1&&go(i+1,k);if(k<K&&fits(i,k)&&go(Math.min(n,i+cl[k]+1),k+1)){P[k].add(i);ok=true}memo.set(m,ok);return ok};
 // Only follow squares that can be reached from the start, so every recorded start belongs to a full arrangement.
 return go(0,0)?P.map(s=>[...s].sort((a,b)=>a-b)):null}
// One step on one line, with the reason in words. `ev` are the filled squares the reason leans on, shown dotted.
function explain(cl,ln,q,at){const n=ln.length,s=solveLine(cl,ln);if(!s)return null;const todo=[];s.forEach((v,j)=>{if(v!==ln[j])todo.push(j)});if(!todo.length)return null;
 const line=`${q?'column':'row'} ${at+1}`,Line=line[0].toUpperCase()+line.slice(1),u=q?'row':'column',span=(a,b)=>a===b?`${u} ${a+1}`:`${u}s ${a+1}–${b+1}`,join=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
 const name=k=>{const same=cl.map((v,i)=>v===cl[k]?i:-1).filter(i=>i>=0),w=same.indexOf(k);return same.length<2?`the ${cl[k]}`:w===0?`the first ${cl[k]}`:w===same.length-1?`the last ${cl[k]}`:`the ${['','second','third','fourth','fifth','sixth','seventh','eighth','ninth'][w]} ${cl[k]}`};
 const out=[],add=(cells,msg,sc,ev=[])=>{cells=cells.filter(j=>s[j]&&!ln[j]);if(cells.length)out.push({cells:cells.map(j=>[j,s[j]]),msg,sc:sc+cells.length/n,ev})},many=(c,a,b)=>c.length>1?a:b;
 const sum=cl.reduce((a,b)=>a+b,0)+cl.length-1,blank=ln.every(v=>!v),clue=cl.join(' ');
 if(!cl.length)add(todo,`${Line} is 0, so every tile is empty.`,100);
 else if(String(clueOf(ln))===String(cl))add(todo,`${Line} already has all its runs. Cross out the rest.`,95);
 else if(blank&&sum===n)add(todo,cl.length>1?`${Line} fits exactly one way: ${cl.join(' + ')} plus the gaps makes ${n}.`:`${Line} is ${n}, so every tile is filled.`,90);
 else{if(!s.includes(0))add(todo,`There is only one way left to fit ${clue} into ${line}.`,72);
  const P=startsFor(cl,ln),lo=P.map(a=>a[0]),hi=P.map((a,k)=>a[a.length-1]+cl[k]-1),blocks=[];
  for(let j=0;j<n;j++)if(ln[j]===1){const a=j;while(ln[j+1]===1)j++;blocks.push({a,b:j,own:cl.map((_,k)=>k).filter(k=>P[k].some(x=>x<=a&&x+cl[k]>j))})}
  const dots=b=>Array.from({length:b.b-b.a+1},(_,i)=>b.a+i),dt=b=>b.a===b.b?'dotted tile':'dotted tiles';
  for(const b of blocks){const z=b.b-b.a+1;if(b.own.every(k=>cl[k]===z)){const c=[b.a-1,b.b+1].filter(j=>j>=0&&j<n&&!ln[j]);add(c,`The dotted run in ${line} is a complete ${z}. ${many(c,'The tiles on each side are','The tile next to it is')} empty.`,85,dots(b))}}
  const small=Math.min(...cl),tight=[];for(let j=0;j<n;j++)if(ln[j]!==2){const a=j;while(j<n-1&&ln[j+1]!==2)j++;if(j-a+1<small)for(let x=a;x<=j;x++)tight.push(x)}
  add(tight,`The smallest run in ${line} is ${small}, too long for ${many(tight,'these gaps','this gap')}. Cross ${many(tight,'them','it')} out.`,68);
  cl.forEach((z,k)=>{const c=todo.filter(j=>j>=P[k][P[k].length-1]&&j<lo[k]+z);if(!c.length)return;const b=blocks.find(b=>b.own.length===1&&b.own[0]===k),N=name(k),room=hi[k]-lo[k]+1;
   add(c,b?`In ${line}, the ${dt(b)} can only be part of ${N}. It has to fit within ${span(lo[k],hi[k])}, so it always covers ${many(c,'these tiles','this tile')}.`:cl.length===1&&blank?`In ${line}, slide the ${z} from end to end: ${many(c,'these tiles are','this tile is')} covered every time.`:`In ${line}, the other numbers and crosses leave ${N} only ${span(lo[k],hi[k])}. That’s ${room} tiles for a run of ${z}, so it always covers ${many(c,'these','this one')}.`,blank?60:b?56:54,b?dots(b):[])});
  // Squares between two runs, or beyond the last one, that neither can stretch to
  for(let k=0;k<=cl.length;k++){const c=todo.filter(j=>s[j]===2&&(k===0||j>hi[k-1])&&(k===cl.length||j<lo[k]));if(!c.length)continue;const own=x=>blocks.find(b=>b.own.length===1&&b.own[0]===x),L=k>0?own(k-1):0,M=k<cl.length?own(k):0;if(L===undefined||M===undefined)continue;
   const it=many(c,'these tiles','this tile');add(c,L&&M?`In ${line}, the dotted tiles belong to ${name(k-1)} and ${name(k)}. Neither can stretch to ${it}, so cross ${many(c,'them','it')} out.`:`In ${line}, the ${dt(L||M)} can only be part of ${name(L?k-1:k)}, the ${cl.length<2?'only':L?'last':'first'} run. It can’t stretch to ${it}, so cross ${many(c,'them','it')} out.`,50,[...(L?dots(L):[]),...(M?dots(M):[])])}
  // A block that could be one of two runs, with the same result either way
  for(const b of blocks)if(b.own.length===2)for(const side of[0,1])for(const v of[1,2]){const c=todo.filter(j=>s[j]===v&&(side?j>b.b:j<b.a));if(!c.length)continue;const w=q?['above','below'][side]:['to the left','to the right'][side];
   const tell=k=>{const S=startsFor(cl,ln,{k,a:b.a,b:b.b}),r=cl.map((_,i)=>i).filter(i=>side?i>k:i<k);if(!r.length)return`nothing else goes ${w}`;if(r.some(i=>S[i].length>1))return null;return`the ${join(r.map(i=>cl[i]))} ${w} only fit${r.length>1?'':'s'} in ${join(r.map(i=>span(S[i][0],S[i][0]+cl[i]-1)))}`},A=b.own.map(tell),nm=b.own.map(name),good=A.every(Boolean);
   add(c,`In ${line}, the ${dt(b)} must be part of ${nm[0]} or ${nm[1]}. `+(good?`If it’s ${nm[0]}, ${A[0]}. If it’s ${nm[1]}, ${A[1]}. Either way,`:`Try both: either way,`)+` ${many(c,'these tiles are','this tile is')} ${v===1?'filled':'empty'}.`,good?46:36,dots(b))}
  const j=todo.reduce((a,x)=>{const d=y=>Math.min(9,...ln.map((v,z)=>v?Math.abs(z-y):9));return d(x)<d(a)?x:a});
  add([j],`Test this tile in ${line}. If you ${s[j]===1?'cross it out':'fill it'}, ${clue} no longer fits, so it must be ${s[j]===1?'filled':'empty'}.`,20)}
 return out.sort((a,b)=>b.sc-a.sc)[0]}
function solveGrid(n,R,C){return rate(n,R,C)}
if(typeof module!=='undefined')module.exports={explain,startsFor,levelFor,clueOf,solveLine,solveGrid,cluesFor,rate,findProbe,spread};
