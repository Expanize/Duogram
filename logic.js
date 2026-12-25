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
function spread(g,n,R,C,todo,cap=1e9){let looked=0;while(todo.size&&looked<cap){const id=todo.values().next().value;todo.delete(id);looked++;const q=id>=n?1:0,i=id%n,l=lineAt(g,n,q,i),s=solveLine((q?C:R)[i],l);if(!s)return{ok:false,looked};
  for(let j=0;j<n;j++)if(s[j]!==l[j]){g[q?j*n+i:i*n+j]=s[j];todo.add(q?j:n+j)}}return{ok:true,looked}}
// "What if": a square whose opposite value soon breaks a line. Returns the shortest such argument.
function findProbe(g,n,R,C,cap=14){let best=null;for(let i=0;i<n*n;i++){if(g[i])continue;const y=i/n|0,x=i%n;
  let near=(y===0||x===0||y===n-1||x===n-1)?1:0;if(x&&g[i-1])near++;if(x<n-1&&g[i+1])near++;if(y&&g[i-n])near++;if(y<n-1&&g[i+n])near++;if(!near)continue;
  for(const v of[1,2]){const h=g.slice();h[i]=v;const r=spread(h,n,R,C,new Set([y,n+x]),best?best.looked-1:cap);if(!r.ok&&(!best||r.looked<best.looked)){best={i,v:3-v,looked:r.looked};if(r.looked<=2)return best}}}return best}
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
function solveGrid(n,R,C){return rate(n,R,C)}
if(typeof module!=='undefined')module.exports={levelFor,clueOf,solveLine,solveGrid,cluesFor,rate,findProbe,spread};
