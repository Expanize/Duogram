{
const $=i=>document.getElementById(i),B=document.body,esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const I=Object.fromEntries(Object.entries({back:'M15 5l-7 7 7 7',undo:'M9 6L4 11l5 5M4 11h10a5 5 0 010 10h-2',redo:'M15 6l5 5-5 5M20 11H10a5 5 0 000 10h2',hint:'M9 18h6M10 21.5h4M8.5 15A7 7 0 1115.500 15c-.6.6-.8 1.500-.8 3h-5.400c0-1.500-.2-2.400-.8-3z',gear:'M4 7h9M19 7h1M4 17h1M11 17h9M16 4v6M8 14v6',q:'M9 9a3 3 0 115 2.300c-1.300.9-2 1.500-2 3M12 18.500v.1',x:'M6 6l12 12M18 6L6 18',play:'M8 5l11 7-11 7z'}).map(([k,d])=>[k,`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`]));
$('back').innerHTML=I.back;$('undo').innerHTML=I.undo;$('redo').innerHTML=I.redo;$('hint').innerHTML=I.hint;$('bset').innerHTML=$('gset').innerHTML=I.gear;$('bhow').innerHTML=I.q;$('tx').innerHTML=I.x+'Cross';
document.querySelectorAll('.x').forEach(b=>{b.innerHTML=I.x;b.onclick=()=>b.closest('dialog').close()});

/* ---------- saved progress: this device at once, the player's account when available ---------- */
let S={g:{},o:{},a:null,last:null};
try{S=Object.assign(S,JSON.parse(localStorage.getItem('duogram1')||'{}'))}catch{}
const O=Object.assign({cross:true,warn:true,sound:true,clock:true,off:false,left:false},S.o);S.o=O;
const local=()=>{try{localStorage.setItem('duogram1',JSON.stringify(S))}catch{}};
let col=null;const dirty=new Set();let busy=false,syncT;
const flush=async()=>{if(!col||busy)return;busy=true;for(const id of [...dirty]){dirty.delete(id);try{await col.doc(id).set(S.g[id])}catch{dirty.add(id);break}}busy=false};
const put=id=>{S.g[id].u=Date.now();local();dirty.add(id);clearTimeout(syncT);syncT=setTimeout(flush,2500)};
(async()=>{try{const db=await window.claude?.use('db'),us=await window.claude?.use('user');if(!db||!us)return;const id=await us.id();if(!id)return;
 const c=db.collection('data/users/'+id),s=await c.get();
 s.docs.forEach(d=>{const r=d.data(),m=S.g[d.id];if(cur&&cur.p.id===d.id)return;if(!m||(r.u||0)>(m.u||0))S.g[d.id]={...r,d:r.d||m?.d||0};});
 const have=new Map(s.docs.map(d=>[d.id,d.data().u||0]));for(const k in S.g)if((S.g[k].u||0)>(have.get(k)||0))dirty.add(k);
 col=c;local();flush();if(!cur)home()}catch{}})();

/* ---------- puzzles ---------- */
const ALB=[...new Set(PUZZLES.map(p=>p.a))],byId={};
for(const a of ALB)PUZZLES.filter(p=>p.a===a).forEach((p,i)=>{p.no=i+1;byId[p.id]=p});
const prep=p=>{if(p.R)return p;p.sol=Array.from(p.d,c=>c==='.'?0:1);p.col=Array.from(p.d,c=>c==='.'?null:p.k[c.toLowerCase().charCodeAt()-97]);Object.assign(p,cluesFor(p.n,p.sol));return p};
const rng=s=>{let h=1779033703;for(const c of s)h=Math.imul(h^c.charCodeAt(),3432918353),h=h<<13|h>>>19;return()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const PAL=[['#0b6e8a','#19a9bd','#ff6b4a','#ffd34e'],['#7a1f4b','#e0457b','#ffa24c','#ffe08a'],['#17406d','#3b7dd8','#ff8fa3','#fff0c2'],['#1f5b3a','#48a860','#f7c325','#f2643d']];
const LV=['Easy','Medium','Hard','Expert'],AIM=[6,14,36,95];
// Mirrored tile patterns, nudged until pure logic solves them, then rated. Keeps the first board at the wanted level,
// or the closest one found. Everything comes from the seed, so a daily board is the same for everyone.
const make=(id,n,lv,title,a)=>{if(byId[id])return byId[id];const r=rng(id),h=Math.ceil(n/2);if(n===5)lv=0;let best=null;
 for(let tries=0;tries<(best?90:400);tries++){const both=r()<.3&&n>5&&lv<3,fill=[.62,.56,.52,.5][lv]+r()*.05;let q=Array.from({length:n*h},()=>r()<fill?1:0);
  if(n>5&&r()<[1,.8,.45,.25][lv]){const o=q;q=o.map((v,i)=>{let s=0,c=0;const x=i%h,y=i/h|0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)if(x+a>=0&&x+a<h&&y+b>=0&&y+b<n){s+=o[(y+b)*h+x+a];c++}return s/c>.62?1:s/c<.42?0:v})}
  const sol=Array.from({length:n*n},(_,i)=>{const y=i/n|0,x=i%n;return q[(both?Math.min(y,n-1-y):y)*h+Math.min(x,n-1-x)]});
  const f=sol.reduce((s,v)=>s+v)/(n*n);if(f<.36||f>.74)continue;
  for(let z=0;z<12;z++){const {R,C}=cluesFor(n,sol),s=rate(n,R,C);if(s.ok){if(R.concat(C).every(c=>c.length)){const l=levelFor(s),off=Math.abs(l-lv)*9+Math.abs(Math.log(s.effort/AIM[lv]));if(!best||off<best.off)best={off,R,C,sol:sol.slice(),l}}break}
   const open=[];s.g.forEach((v,i)=>{if(!v)open.push(i)});if(!open.length)break;const i=open[r()*open.length|0],X=i%n,Y=i/n|0,v=sol[i]?0:1;
   for(const yy of both?[Y,n-1-Y]:[Y])for(const xx of[X,n-1-X])sol[yy*n+xx]=v}
  if(best&&(n===5||best.l===lv))break}
 const k=PAL[r()*PAL.length|0],{R,C,sol,l}=best;
 return byId[id]={id,n,t:title,a,k,R,C,sol,l:n===5?0:l,col:sol.map((v,i)=>{const d=Math.hypot((i%n)-(n-1)/2,(i/n|0)-(n-1)/2)/n;return v?k[Math.min(3,d*5.5|0)]:null})}};
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const DS=[20,15,15,15,20,15,20],DL=[3,1,1,2,2,2,3],dayOff=o=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+o);return d};
const getP=id=>{if(byId[id])return prep(byId[id]);let m;
 if(m=/^d-(\d+)-(\d+)-(\d+)$/.exec(id)){const d=new Date(+m[1],m[2]-1,+m[3],12);return make(id,DS[d.getDay()],DL[d.getDay()],d.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'}),'Daily')}
 if(m=/^e-(\d+)-L(\d)-/.exec(id))return make(id,+m[1],+m[2],'Endless','Endless');return null};

/* ---------- home ---------- */
const paint=(cv,p,rec,full)=>{const n=p.n;cv.width=cv.height=n;const x=cv.getContext('2d'),ink=getComputedStyle(B).color;
 for(let i=0;i<n*n;i++){const c=full?p.col[i]:rec?.s?.[i]==='1'?ink:null;if(c){x.fillStyle=c;x.fillRect(i%n,i/n|0,1,1)}}};
const fmt=t=>(t/60|0)+':'+String(t%60|0).padStart(2,'0');
const label=p=>p.no?`${p.a} ${p.no}`:p.t;
let album=ALB.includes(S.a)?S.a:ALB[0];
// Stay at the level being played: this album first, then the others, then whatever is left.
const nextFor=p=>{const a=p?.no?p.a:album,L=PUZZLES.filter(q=>q.a===a),at=p?L.indexOf(p):-1,left=L.slice(at+1).concat(L.slice(0,at+1)).concat(PUZZLES.filter(q=>q.a!==a)).filter(q=>!S.g[q.id]?.d),lv=p?.no?p.l:S.lv??(Object.values(S.g).some(r=>r.d)?2:0);
 return left.find(q=>q.a===a&&q.l===lv)||left.find(q=>q.l===lv&&q.a!=='First dip')||left[0]};
const home=()=>{
 const lr=S.last&&S.g[S.last],lp=lr&&!lr.d&&getP(S.last),np=lp||nextFor()||PUZZLES[0];
 $('go').innerHTML=`${I.play}<span><b>${lp?'Continue':'Play next'}</b>${esc(label(np))}, ${np.n} × ${np.n}, ${LV[np.l]}</span>`;$('go').onclick=()=>open(np.id);
 const td=ymd(dayOff(0)),dn=i=>S.g['d-'+ymd(dayOff(i))]?.d;let st=0;for(let i=dn(0)?0:-1;dn(i);i--)st++;
 $('daily').innerHTML=`<b>Daily, ${LV[DL[new Date().getDay()]]}</b><small>${dn(0)?'Done. ':''}${st?st+(st>1?' days':' day')+' in a row':'Start a streak today'}</small><div class="week">${[-4,-3,-2,-1,0].map(i=>`<i class="${dn(i)?'ok':''}${i?'':' now'}">${'SMTWTFS'[dayOff(i).getDay()]}</i>`).join('')}</div>`;
 $('daily').onclick=()=>open('d-'+td);
 $('tabs').innerHTML=ALB.map(a=>`<button role="tab" aria-selected="${a===album}" data-a="${a}">${a}</button>`).join('');
 const L=PUZZLES.filter(p=>p.a===album);
 $('list').innerHTML=LV.map((name,l)=>{const q=L.filter(p=>p.l===l);return q.length?`<div class="sec"><h2>${name}</h2><span>${q.filter(p=>S.g[p.id]?.d).length} of ${q.length} solved</span></div><div class="grid">${q.map(p=>{const r=S.g[p.id],part=r&&!r.d&&r.s?.includes('1');return`<button data-p="${p.id}" class="${r?.d?'done':part?'part':''}" aria-label="${r?.d?esc(p.t)+', solved':`Puzzle ${p.no}, ${name}, ${p.n} by ${p.n}`+(part?', started':'')}">${r?.d||part?'<canvas></canvas>':`<span>${p.no}<small>${p.n} × ${p.n}</small></span>`}</button>`}).join('')}</div>`:''}).join('');
 document.querySelectorAll('#list canvas').forEach(c=>{const p=getP(c.parentNode.dataset.p),r=S.g[p.id];paint(c,p,r,r.d)});
};
$('tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=$('tabs').scrollLeft;S.a=album=b.dataset.a;local();home();$('tabs').scrollLeft=x;$('tabs').querySelector('[aria-selected=true]').scrollIntoView({block:'nearest',inline:'nearest'})};
$('list').onclick=e=>{const b=e.target.closest('[data-p]');if(b){S.lv=getP(b.dataset.p).l;open(b.dataset.p)}};
$('elv').innerHTML=LV.map((x,i)=>`<option value="${i}">${x}</option>`).join('');$('elv').value=S.el??2;$('elv').onchange=()=>{S.el=+$('elv').value;local()};
$('sizes').innerHTML=[5,10,15,20].map(n=>`<button data-n="${n}" aria-label="Endless ${n} by ${n}">${n}</button>`).join('');
const endless=n=>{for(const k in S.g)if(/^e-/.test(k)&&!S.g[k].d&&k!==S.last){delete S.g[k];col?.doc(k).delete().catch(()=>{})}open(`e-${n}-L${+$('elv').value}-${Date.now().toString(36)}`)};
$('sizes').onclick=e=>{const n=e.target.dataset.n;if(n)endless(+n)};

/* ---------- game ---------- */
let cur=null,tool=1,L=null,stroke=null,tipd=null,kb=null,anim=new Map(),raf=0,winAt=0,T={};
const cv=$('cv'),ctx=cv.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)');
const theme=()=>{const p=document.createElement('i');B.append(p);for(const k of['tile','tile2','fill','grout','rule','mark','hot','ink','dim','card'])p.style.color=`var(--${k})`,T[k]=getComputedStyle(p).color;p.remove()};
const lineOf=(q,i,g=cur.g)=>Array.from({length:cur.n},(_,j)=>g[q?j*cur.n+i:i*cur.n+j]);
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
// Which clues are settled, reading in from both ends until the first unknown tile.
const judge=(cl,ln)=>{const n=ln.length,ok=cl.map(()=>false);if(same(clueOf(ln),cl))return{ok:cl.map(()=>true),bad:false,full:true};
 const walk=(l,c,set)=>{let k=0,i=0;while(i<n&&k<c.length){if(l[i]===2){i++;continue}if(l[i]!==1)return;let e=i;while(e<n&&l[e]===1)e++;if(e-i!==c[k]||(e<n&&l[e]!==2))return;set(k++);i=e}};
 walk(ln,cl,k=>ok[k]=true);walk([...ln].reverse(),[...cl].reverse(),k=>ok[cl.length-1-k]=true);
 return{ok,bad:!solveLine(cl,ln),full:false}};
const refresh=()=>{const c=cur;c.J=[c.p.R.map((x,i)=>judge(x,lineOf(0,i))),c.p.C.map((x,i)=>judge(x,lineOf(1,i)))];
 const need=c.p.sol.reduce((a,b)=>a+b),f=c.g.filter(v=>v===1).length;$('prog').textContent=f?`${f} of ${need} tiles filled`:'Start with the biggest numbers: they have the least room to move.';
 paint($('mini'),{n:c.n,col:Array.from(c.g,v=>v===1?'#fff':null)},null,true);$('undo').disabled=!c.un.length;$('redo').disabled=!c.re.length};
const keep=()=>{const c=cur,r=S.g[c.p.id]||(S.g[c.p.id]={});r.s=c.over?'':Array.from(c.g).join('');r.t=Math.round(c.t);r.h=c.h;r.v=2;put(c.p.id)};

const open=id=>{const p=getP(id);if(!p)return;const r=S.g[id],n=p.n,go=r&&!r.d&&r.s?.length===n*n&&(p.no||r.v===2);
 cur={p,n,g:Uint8Array.from(go?r.s:Array(n*n).fill(0)),t:go?r.t||0:0,h:go?r.h||0:0,un:[],re:[],over:false};if(!go&&O.cross)for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(!p.R[i].length||!p.C[j].length)cur.g[i*n+j]=2;
 S.last=id;local();tipd=null;kb=null;stroke=null;winAt=0;anim.clear();
 $('name').textContent=label(p);$('home').hidden=true;$('game').hidden=false;$('game').classList.remove('over');$('won').hidden=true;tip();pick(1);clock();refresh();theme();size();
 cv.setAttribute('aria-label',`${n} by ${n} board, ${LV[p.l]}. Arrow keys move, space fills, X crosses, Z undoes, H gives a hint.`)};
const leave=()=>{if(cur&&!cur.over&&cur.g.includes(1))keep();cur=null;tip();$('game').hidden=true;$('home').hidden=false;size();home();flush();swap()};
$('back').onclick=leave;
const clock=()=>{if(cur)$('sub').textContent=LV[cur.p.l]+(O.clock?`, ${fmt(cur.t)}`:'')};
setInterval(()=>{if(cur&&!cur.over&&!document.hidden&&!document.querySelector('dialog[open]')){cur.t++;clock()}},1000);
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(cur&&!cur.over&&cur.g.includes(1))keep();flush()}});
const pick=t=>{tool=t;$('tf').setAttribute('aria-pressed',t===1);$('tx').setAttribute('aria-pressed',t===2)};
$('tf').onclick=()=>pick(1);$('tx').onclick=()=>pick(2);

/* layout: follows the shape of the screen, so folding mid-puzzle just re-flows */
// Installed on an iPhone Duo, the page is often told it is shorter than the screen after a rotation or an app switch,
// and screen.width/height can describe the other display. The width is right, and each display has fixed proportions
// (inner 2670 x 1878 px, outer 2034 x 1398 px), so the true height follows from the width.
// It is pinned all the time, not only when the page looks short: iOS can shrink the page while still reporting the old
// height, and then never says so. A pinned page can't shrink, whatever is reported.
const VER=12,INNER=2670/1878,OUTER=2034/1398,root=document.documentElement,app=()=>navigator.standalone===true||matchMedia('(display-mode:standalone)').matches;
const duo=()=>{const r=Math.max(screen.width,screen.height)/Math.min(screen.width,screen.height);return Math.abs(r-INNER)<.01||Math.abs(r-OUTER)<.01};
const tall=()=>{const w=innerWidth,h=innerHeight;let full=h,pin=false;
 if(app()&&duo()){const r=Math.min(w,h)<500?OUTER:INNER,x=Math.round(w>h?w/r:w*r);if(x-h>-3&&x-h<=170){full=x;pin=true}}
 const v=pin?full+'px':'';root.classList.toggle('short',pin);
 if(root.style.height!==v){root.style.height=B.style.height=v;B.style.setProperty('--h',v||'100vh')}
 if(scrollY||scrollX)scrollTo(0,0)};
addEventListener('scroll',()=>{if(root.classList.contains('short')&&(scrollY||scrollX))scrollTo(0,0)});
// Flat, the fold is just more screen. Partly folded (or when the player asks), the board keeps to one side of it.
// Safari 27.1 reports the posture only behind a feature flag; elsewhere this query simply never matches.
const bent=matchMedia('(device-posture: folded)');bent.addEventListener('change',()=>size());
const size=()=>{tall();const W=B.clientWidth,H=B.clientHeight,spread=W>=700&&W/H>1.1,aside=cur&&(O.off||bent.matches);
 B.className=(spread?'spread':'stack')+(O.left?' lefty':'')+(tipd?' tip':'')+(cur&&!spread&&W>=560&&H>=780&&aside?' tabletop':'');
 if(!cur){hero();return}
 if(spread){const st=getComputedStyle($('game')),pl=parseFloat(st.paddingLeft),pr=parseFloat(st.paddingRight),room=W-pl-pr-GAP;
  // Kept aside, a board stops at the real middle of the screen, where the fold is. Otherwise it grows to the
  // full height and the tools take what is left, never less than SIDE.
  const half=W/2-(O.left?pr:pl)-6,max=aside?half:Math.min(room-SIDE,W*.74);
  $('game').style.setProperty('--split',(aside||cur.over?max:Math.max(half,Math.min(max,measure(max,$('host').clientHeight).w+8)))+'px')}
 fit()};
const GAP=16,SIDE=196;
const measure=(W,H)=>{const n=cur.n,{R,C}=cur.p;let c=92,f,gw=0,gh=0;const w=(l,f)=>l.reduce((s,v)=>s+(v>9?1.28:.68)*f+f*.36,0);
 for(;c>8;c-=.5){f=Math.max(11,Math.min(22,c*.55));gw=Math.round(Math.max(...R.map(l=>w(l,f)),f*1.5)+10)+4;gh=Math.round(Math.max(...C.map(l=>l.length),1)*f*1.16+10)+4;if(c*n+gw+4<=W&&c*n+gh+4<=H)break}
 return{c,f,gw,gh,w:gw+c*n+4,h:gh+c*n+4}};
const fit=()=>{const W=$('host').clientWidth,H=$('host').clientHeight,n=cur.n;if(!W||!H)return;
 if(cur.over){const c=Math.min(76,Math.floor((Math.min(W,H)-12)/n*2)/2);L={c,f:12,gw:4,gh:4,w:c*n+8,h:c*n+8}}else L=measure(W,H);
 const d=L.d=Math.min(3,devicePixelRatio||1);
 cv.width=Math.round(L.w*d);cv.height=Math.round(L.h*d);cv.style.cssText=`width:${L.w}px;height:${L.h}px;left:${(W-L.w)/2}px;top:${(H-L.h)/2}px`;draw()};
const rr=(x,y,w,h,r)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r)};
const draw=()=>{raf=0;if(!cur||!L)return;const {c,f,gw,gh,w,h,d}=L,n=cur.n,now=performance.now(),{g,J,p}=cur;let more=false;
 ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
 const hot=stroke?[stroke.r,stroke.c]:kb&&document.activeElement===cv?kb:null;
 if(!cur.over){ctx.textBaseline='middle';ctx.textAlign='center';
  for(let q=0;q<2;q++)for(let i=0;i<n;i++){const j=J[q][i],cl=(q?p.C:p.R)[i],bad=j.bad&&O.warn,on=(hot&&hot[q]===i)||(tipd&&tipd.q===q&&tipd.i===i);
   ctx.fillStyle=bad?T.hot:on?T.fill:i%2?T.tile2:T.card;
   if(q)rr(gw+i*c+.5,2,c-1,gh-4,Math.min(7,c*.25));else rr(2,gh+i*c+.5,gw-4,c-1,Math.min(7,c*.25));ctx.fill();
   const L2=cl.length?cl:[0],o=cl.length?j.ok:[true];let at=q?gh-7:gw-8;
   for(let k=L2.length-1;k>=0;k--){const v=L2[k],ww=(v>9?1.28:.68)*f+f*.36;ctx.font=`${o[k]?400:700} ${f}px Rubik,ui-rounded,system-ui,sans-serif`;ctx.fillStyle=bad?'#2a0d05':on?T.card:T.ink;ctx.globalAlpha=o[k]&&!bad?.38:1;
    if(q){ctx.fillText(v,gw+i*c+c/2,at-f*.58+1);at-=f*1.16}else{ctx.fillText(v,at-ww/2+f*.18,gh+i*c+c/2+1);at-=ww}ctx.globalAlpha=1}}}
 ctx.fillStyle=T.grout;rr(gw-2,gh-2,n*c+4,n*c+4,8);ctx.fill();
 const r=Math.min(6,c*.17),five=cur.over?.7:Math.max(1.4,c*.03);
 // Every fifth gap has its own colour. The band reaches under the neighbouring tiles by their corner radius,
 // so it fills the gap edge to edge and flows into the rounded corners.
 if(!cur.over){ctx.fillStyle=T.rule;const t=(five+r)*2,a=.7,len=n*c-1.4;for(let k=5;k<n;k+=5){ctx.fillRect(gw+k*c-t/2,gh+a,t,len);ctx.fillRect(gw+a,gh+k*c-t/2,len,t)}}
 for(let i=0;i<n*n;i++){const X=i%n,Y=i/n|0;let v=g[i];if(stroke&&stroke.set.has(i))v=stroke.to;
  const l=X%5===0&&X?five:.7,t=Y%5===0&&Y?five:.7,x=gw+X*c+l,y=gh+Y*c+t,W=c-l-(X%5===4&&X<n-1?five:.7),H=c-t-(Y%5===4&&Y<n-1?five:.7);
  if(cur.over){const e=(now-winAt-(X+Y)*(620/n))/260,k=calm.matches?1:Math.max(0,Math.min(1,e));if(k<1)more=true;
   ctx.fillStyle=v===1&&k<.5?T.fill:k<.5?T.tile:p.col[i]||'#f4fafb';const s=Math.abs(Math.cos(k*Math.PI));rr(x+W*(1-s)/2,y,Math.max(.1,W*s),H,r);ctx.fill();
   ctx.fillStyle='#ffffff2e';rr(x+W*(1-s)/2,y,Math.max(.1,W*s),H*.2,r);ctx.fill();continue}
  ctx.fillStyle=v===2||hot&&(hot[0]===Y||hot[1]===X)?T.tile2:T.tile;rr(x,y,W,H,r);ctx.fill();
  let s=1;const a=anim.get(i);if(a!==undefined){s=(now-a)/130;if(s>=1||calm.matches){anim.delete(i);s=1}else{more=true;s=.55+.45*Math.sin(s*Math.PI*.62)/.93}}
  if(v===1){ctx.fillStyle=T.fill;const m=W*(1-s)/2;rr(x+m,y+m,W-2*m,H-2*m,r);ctx.fill();ctx.fillStyle='#ffffff30';rr(x+m+W*.12,y+m+H*.1,(W-2*m)*.76,H*.13,H*.06);ctx.fill()}
  else if(v===2){const m=c*(.5-.17*s),a=gw+X*c,b=gh+Y*c;ctx.strokeStyle=T.mark;ctx.lineWidth=Math.max(1.6,c*.075);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(a+m,b+m);ctx.lineTo(a+c-m,b+c-m);ctx.moveTo(a+c-m,b+m);ctx.lineTo(a+m,b+c-m);ctx.stroke()}
  if(tipd&&tipd.at.has(i)){ctx.strokeStyle=T.hot;ctx.lineWidth=Math.max(2,c*.1);rr(x+1.500,y+1.500,W-3,H-3,r);ctx.stroke();if(tipd.at.get(i)===1){ctx.fillStyle=T.hot;ctx.globalAlpha=.45;ctx.fill();ctx.globalAlpha=1}else if(tipd.at.get(i)===2){const m=c*.33,a=gw+X*c,b=gh+Y*c;ctx.lineWidth=Math.max(1.8,c*.09);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(a+m,b+m);ctx.lineTo(a+c-m,b+c-m);ctx.moveTo(a+c-m,b+m);ctx.lineTo(a+m,b+c-m);ctx.stroke()}}
  if(tipd?.ev?.has(i)){ctx.fillStyle=T.hot;ctx.beginPath();ctx.arc(x+W/2,y+H/2,c*.15,0,7);ctx.fill()}}
 if(hot&&!stroke&&!cur.over){ctx.strokeStyle=T.hot;ctx.lineWidth=3;rr(gw+hot[1]*c+1,gh+hot[0]*c+1,c-2,c-2,r);ctx.stroke()}
 if(more)raf=requestAnimationFrame(draw)};
const soon=()=>{if(!raf)raf=requestAnimationFrame(draw)};

/* sound */
let ac;const ping=(fq,d=.07,at=0,v=.05)=>{if(!O.sound)return;try{ac=ac||new AudioContext();if(ac.state==='suspended')ac.resume();const o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime+at;o.type='triangle';o.frequency.value=fq;a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a).connect(ac.destination);o.start(t);o.stop(t+d)}catch{}};

/* moves */
const apply=(ch,log=true)=>{if(!ch.length)return;const c=cur,D=[],t=performance.now(),set=(i,v)=>{if(c.g[i]!==v){D.push([i,c.g[i],v]);c.g[i]=v;anim.set(i,t)}};
 ch.forEach(([i,v])=>set(i,v));
 if(log){if(O.cross){const rows=new Set(ch.map(([i])=>i/c.n|0)),cols=new Set(ch.map(([i])=>i%c.n));
   for(const [q,ls] of[[0,rows],[1,cols]])for(const i of ls){const l=lineOf(q,i);if(same(clueOf(l),(q?c.p.C:c.p.R)[i])&&ch.some(x=>x[1]===1))l.forEach((v,j)=>{if(!v)set(q?j*c.n+i:i*c.n+j,2)})}}
  c.un.push(D);c.re=[]}
 tipd=null;tip();refresh();soon();
 if(c.J[0].every(j=>j.full)&&c.J[1].every(j=>j.full))win();else keep()};
const undo=()=>{const D=cur?.un.pop();if(!D)return;cur.re.push(D);apply(D.map(([i,a])=>[i,a]).reverse(),false)};
const redo=()=>{const D=cur?.re.pop();if(!D)return;cur.un.push(D);apply(D.map(([i,,b])=>[i,b]),false)};
$('undo').onclick=undo;$('redo').onclick=redo;
const cellAt=(e,clamp)=>{const b=cv.getBoundingClientRect();let c=Math.floor((e.clientX-b.left-L.gw)/L.c),r=Math.floor((e.clientY-b.top-L.gh)/L.c);const n=cur.n;if(clamp){c=Math.max(0,Math.min(n-1,c));r=Math.max(0,Math.min(n-1,r))}else if(c<0||r<0||c>=n||r>=n)return null;return[r,c]};
const trace=(r,c)=>{const s=stroke,n=cur.n;if(!s.ax&&(r!==s.r0||c!==s.c0))s.ax=Math.abs(c-s.c0)>=Math.abs(r-s.r0)?'h':'v';if(r===s.r0&&c===s.c0)s.ax=null;
 if(s.ax==='h')r=s.r0;if(s.ax==='v')c=s.c0;const a=s.ax==='v'?s.r0:s.c0,b=s.ax==='v'?r:c,was=s.set.size;s.r=r;s.c=c;s.set=new Set();
 for(let k=Math.min(a,b);k<=Math.max(a,b);k++){const i=s.ax==='v'?k*n+s.c0:s.r0*n+k;if(cur.g[i]===s.from)s.set.add(i)}
 if(s.set.size!==was)ping(300+s.set.size*32,.05,0,.03);
 // The bubble counts the run this stroke makes, including tiles it joins up with.
 let run=Math.abs(b-a)+1;if(s.to===1){const q=s.ax==='v'?1:0,l=lineOf(q,q?s.c0:s.r0).map((v,k)=>s.set.has(q?k*n+s.c0:s.r0*n+k)?1:v);let x=b,y=b;while(l[x-1]===1)x--;while(l[y+1]===1)y++;run=l[b]===1?y-x+1:run}
 const u=$('bub'),x=cv.offsetLeft+L.gw+(c+.5)*L.c,y=cv.offsetTop+L.gh+r*L.c;u.hidden=!s.ax;u.textContent=run;u.style.left=Math.max(24,Math.min($('host').clientWidth-24,x))+'px';u.style.top=Math.max(38,y-(s.touch?34:8))+'px';soon()};
cv.addEventListener('pointerdown',e=>{if(!cur||cur.over)return;if(stroke){stroke=null;$('bub').hidden=true;soon();return}const p=cellAt(e);if(!p)return;e.preventDefault();cv.focus({preventScroll:true});kb=null;
 const t=e.button===2?2:tool,from=cur.g[p[0]*cur.n+p[1]];stroke={id:e.pointerId,r0:p[0],c0:p[1],from,to:from===t?0:t,set:new Set(),touch:e.pointerType!=='mouse'};try{cv.setPointerCapture(e.pointerId)}catch{}trace(...p)});
cv.addEventListener('pointermove',e=>{if(!stroke||stroke.id!==e.pointerId)return;const p=cellAt(e,true);if(p[0]!==stroke.r||p[1]!==stroke.c)trace(...p)});
cv.addEventListener('pointerup',e=>{if(!stroke||stroke.id!==e.pointerId)return;const s=stroke;stroke=null;$('bub').hidden=true;apply([...s.set].map(i=>[i,s.to]));soon()});
cv.addEventListener('pointercancel',()=>{stroke=null;$('bub').hidden=true;soon()});
cv.addEventListener('contextmenu',e=>e.preventDefault());cv.addEventListener('blur',soon);
addEventListener('keydown',e=>{if(!cur||cur.over||document.querySelector('dialog[open]'))return;const k=e.key.toLowerCase(),n=cur.n;
 if(k==='z'){e.shiftKey?redo():undo();return}if(e.metaKey||e.ctrlKey||e.altKey)return;if(k==='h'){hint();return}if(document.activeElement!==cv)return;
 const m={arrowup:[-1,0],arrowdown:[1,0],arrowleft:[0,-1],arrowright:[0,1]}[k];
 if(m){e.preventDefault();kb=kb?[(kb[0]+m[0]+n)%n,(kb[1]+m[1]+n)%n]:[0,0];const v=cur.g[kb[0]*n+kb[1]];$('say').textContent=`Row ${kb[0]+1}, clue ${cur.p.R[kb[0]].join(' ')||0}. Column ${kb[1]+1}, clue ${cur.p.C[kb[1]].join(' ')||0}. ${['Unknown','Filled','Crossed'][v]}`;soon()}
 else if(kb&&(k===' '||k==='x')){e.preventDefault();const i=kb[0]*n+kb[1],t=k==='x'?2:1;apply([[i,cur.g[i]===t?0:t]])}});

/* hints: point at the easiest next line and say why */
const hint=()=>{if(!cur||cur.over)return;const {n,g,p}=cur,wrong=[];g.forEach((v,i)=>{if(v&&(v===1)!==(p.sol[i]===1))wrong.push(i)});cur.h++;
 if(wrong.length){tipd={q:-1,i:-1,at:new Map(wrong.map(i=>[i,0])),msg:`${wrong.length>1?`${wrong.length} tiles don’t`:'One tile doesn’t'} belong. Clear ${wrong.length>1?'them':'it'} and carry on.`,act:'Clear'};}
 else{let best=null;for(let q=0;q<2;q++)for(let i=0;i<n;i++){const l=lineOf(q,i),cl=(q?p.C:p.R)[i];if(!l.includes(0))continue;const h=explain(cl,l,q,i);if(h&&(!best||h.sc>best.sc)){const sq=j=>q?j*n+i:i*n+j,at=new Map(h.cells.map(([j,v])=>[sq(j),v])),vs=new Set(at.values());best={sc:h.sc,q,i,at,ev:new Set(h.ev.map(sq)),msg:h.msg,act:vs.size>1?'Place':vs.has(1)?'Fill':'Cross out'}}}
  if(!best){const f=findProbe(Uint8Array.from(g),n,p.R,p.C,60);if(f){const y=f.i/n|0,x=f.i%n;best={q:-1,i:-1,at:new Map([[f.i,f.v]]),act:f.v===1?'Fill':'Cross out',msg:`No single line helps, so try a “what if”. ${f.v===1?'Cross out':'Fill'} the outlined tile, follow what that forces, and ${f.id>=n?'column':'row'} ${f.id%n+1} can’t be finished. So it must be ${f.v===1?'filled':'empty'}.`}}
   else{const i=g.findIndex(v=>!v),v=p.sol[i]?1:2;best={q:-1,i:-1,at:new Map([[i,v]]),act:'Place',msg:`Row ${(i/n|0)+1}, column ${i%n+1} is ${v===1?'filled':'empty'}.`}}}
  tipd=best}
 tip();soon()};
const tip=()=>{const t=$('tip');t.hidden=!tipd;B.classList.toggle('tip',!!tipd);if(!tipd)return;t.innerHTML=`<p>${esc(tipd.msg)}</p><button class="big">${tipd.act}</button><button class="ic" aria-label="Dismiss hint">${I.x}</button>`;
 t.children[1].onclick=()=>{const m=[...tipd.at];ping(520);apply(m)};t.children[2].onclick=()=>{tipd=null;tip();soon()}};
$('hint').onclick=hint;

const win=()=>{const c=cur,p=c.p,r=S.g[p.id]||(S.g[p.id]={}),first=!r.d,old=r.b;c.over=true;kb=null;r.d=r.d||Date.now();if(!c.h&&(!old||c.t<old))r.b=c.t;keep();winAt=performance.now();
 [523,659,784,1047].forEach((f,i)=>ping(f,.35,i*.09,.06));$('name').textContent=p.no?p.t:label(p);
 const nx=p.a==='Endless'?null:nextFor(p),how=c.h?`${c.h} hint${c.h>1?'s':''} used`:old&&c.t>=old?`best ${fmt(old)}`:old?'a new best':'no hints';
 $('won').innerHTML=`<h2>${esc(p.no?p.t:'Solved')}</h2><p>${fmt(c.t)}, ${how}</p><div><button class="big">${p.a==='Endless'?'Another board':nx?'Next puzzle':'All albums'}</button><button class="alt">Albums</button></div>`;
 const [a,b]=$('won').querySelectorAll('button');a.onclick=()=>p.a==='Endless'?endless(p.n):nx?open(nx.id):leave();b.onclick=leave;$('won').hidden=false;$('game').classList.add('over');if(p.no){S.a=album=nx?.a||p.a;local()}$('say').textContent=`Solved. ${p.t}`;size()};

/* settings */
$('opts').innerHTML=[['cross','Cross out finished lines','Fills in the empties once a line’s runs are placed'],['warn','Flag impossible lines','Turns a clue coral when it can no longer work'],['off','Keep boards off the fold','For playing with your iPhone partly folded'],['left','Board on the right','For using the tools with your left thumb when unfolded'],['clock','Show the clock',''],['sound','Sound','']].map(([k,a,b])=>`<label class="sw"><span>${a}${b?`<small>${b}</small>`:''}</span><input type="checkbox" role="switch" id="o-${k}" ${O[k]?'checked':''}></label>`).join('');
$('opts').onchange=e=>{O[e.target.id.slice(2)]=e.target.checked;local();if(cur)clock();size()};
$('bset').onclick=$('gset').onclick=()=>{$('gamerow').hidden=!cur||cur.over;$('ver').textContent=`Version ${VER}. Page ${innerWidth} × ${innerHeight}, drawn ${B.clientHeight}, screen ${screen.width} × ${screen.height}${root.style.height?', pinned':''}`;$('set').showModal()};$('bhow').onclick=()=>$('how').showModal();
$('reset').onclick=()=>{$('set').close();const m=[];cur.g.forEach((v,i)=>{if(v)m.push([i,0])});apply(m)};
$('try').onclick=()=>{$('how').close();open((PUZZLES.find(p=>p.n===5&&!S.g[p.id]?.d)||PUZZLES[0]).id)};
document.querySelectorAll('dialog').forEach(d=>d.onclick=e=>{if(e.target===d)d.close()});

/* pool light, drawn once */
{const N=230,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),im=x.createImageData(N,N),t=11.5;
 for(let v=0;v<N;v++)for(let u=0;u<N;u++){const px=u/N*6.2832-250,py=v/N*6.2832-250;let a=px,b=py,s=1;for(let k=0;k<5;k++){const q=t*(1-3.5/(k+1)),A=px+Math.cos(q-a)+Math.sin(q+b),C=py+Math.sin(q-b)+Math.cos(q+a);a=A;b=C;s+=1/Math.hypot(px/(Math.sin(a+q)/.005),py/(Math.cos(b+q)/.005))}
  s=1.17-Math.pow(s/5,1.4);const o=(v*N+u)*4;im.data[o]=im.data[o+1]=im.data[o+2]=255;im.data[o+3]=Math.min(255,Math.pow(Math.abs(s),8)*255)}
 x.putImageData(im,0,0);const url=`url(${c.toDataURL()})`;document.querySelectorAll('.ripple').forEach(e=>e.style.backgroundImage=url)}
const hero=()=>{const c=$('hero'),w=Math.min(c.clientWidth,c.clientHeight);if(!w)return;const p=prep(HERO),n=p.n,d=Math.min(3,devicePixelRatio||1),k=w/n;c.width=c.clientWidth*d;c.height=c.clientHeight*d;const x=c.getContext('2d');x.scale(d,d);x.translate((c.clientWidth-w)/2,(c.clientHeight-w)/2);
 for(const s of[1,0])for(let i=0;i<n*n;i++){if(!p.col[i])continue;const X=i%n*k,Y=(i/n|0)*k;x.beginPath();if(s){x.fillStyle='#02303f66';x.rect(X+k*.45,Y+k*.6,k,k);x.fill()}else{x.fillStyle='#ffffff';x.rect(X-.4,Y-.4,k+.8,k+.8);x.fill();x.beginPath();x.fillStyle=p.col[i];x.roundRect(X+.5,Y+.5,k-1,k-1,k*.16);x.fill();x.fillStyle='#ffffff40';x.fillRect(X+k*.16,Y+k*.13,k*.68,k*.14)}}};
const ro=new ResizeObserver(()=>size());ro.observe($('host'));ro.observe(B);
const mo=new MutationObserver(()=>{theme();if(cur)soon();else home()});mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>{theme();if(cur)soon();else home()});
document.fonts?.ready.then(()=>{if(cur)soon()});document.fonts?.load('700 16px Rubik').then(()=>{if(cur)soon()}).catch(()=>{});
// iOS settles its measurements a moment after the app returns, so look again.
// Last resort: look twice a second, and lay out again if any size differs from the last look. Costs nothing when all is well.
let seen='';setInterval(()=>{if(document.hidden||stroke)return;const k=[innerWidth,innerHeight,root.clientWidth,root.clientHeight,B.clientWidth,B.clientHeight].join();if(k!==seen){size();seen=[innerWidth,innerHeight,root.clientWidth,root.clientHeight,B.clientWidth,B.clientHeight].join()}},500);
const wake=()=>{if(document.hidden)return;size();for(const t of[80,350,1000])setTimeout(size,t);};
for(const e of['pageshow','resize','orientationchange'])addEventListener(e,wake);document.addEventListener('visibilitychange',wake);
// Look for a new version on return; switch to it on the album screen, never mid-puzzle.
let fresh=false;const swap=()=>{if(fresh&&!cur)location.reload()};
if('serviceWorker' in navigator){const had=navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(g=>document.addEventListener('visibilitychange',()=>{if(!document.hidden)g.update().catch(()=>{})})).catch(()=>{});
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had){fresh=true;swap()}})}
const start=d=>{theme();size();home();hero();if(d?.id&&getP(d.id))open(d.id)};
window.claude?.hot?.snapshot(()=>{if(cur&&!cur.over&&cur.g.includes(1))keep();return{id:cur&&!cur.over?cur.p.id:null}});
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data);
}
