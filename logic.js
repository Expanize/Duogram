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
function solveGrid(n,R,C){const g=new Uint8Array(n*n);let passes=0,ch=true;while(ch){ch=false;passes++;
  for(let q=0;q<2;q++)for(let i=0;i<n;i++){const ix=j=>q?j*n+i:i*n+j,l=Array.from({length:n},(_,j)=>g[ix(j)]);if(!l.includes(0))continue;
   const s=solveLine((q?C:R)[i],l);if(!s)return{ok:false,g,passes};for(let j=0;j<n;j++)if(s[j]!==l[j]){g[ix(j)]=s[j];ch=true}}}
 return{ok:!g.includes(0),g,passes}}
function cluesFor(n,sol){const R=[],C=[];for(let i=0;i<n;i++){R.push(clueOf(Array.from({length:n},(_,j)=>sol[i*n+j])));C.push(clueOf(Array.from({length:n},(_,j)=>sol[j*n+i])))}return{R,C}}
if(typeof module!=='undefined')module.exports={clueOf,solveLine,solveGrid,cluesFor}
