/* The Course — app logic. State lives in localStorage (no accounts). */
(()=>{
const C=CONFIG.courses[0],L=C.lectures,$=(s,e=document)=>e.querySelector(s),
esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),
KEY='thecourse.v1',DAY=864e5,V=$('#view');
let S={done:{},pos:{},notes:{},marks:[],cards:[],pf:null,last:null,quiz:{right:0,total:0},mistakes:[]},Q='',chat=[],pn=0,QZ=null,busy=false;
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY))||{})}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const fmt=t=>{t=Math.floor(t||0);const h=t/3600|0,m=t%3600/60|0,s=String(t%60).padStart(2,'0');return h?`${h}:${String(m).padStart(2,'0')}:${s}`:`${m}:${s}`};
const dt=d=>`${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][+d.slice(0,2)-1]} ${+d.slice(2,4)}, 20${d.slice(4)}`;
const due=()=>S.cards.filter(c=>c.due<=Date.now()),nDone=()=>Object.keys(S.done).length;
const row=l=>`<a class="lec ${S.done[l.n]?'done':''}" href="#/lecture/${l.n}"><span class="num">${S.done[l.n]?'✓':l.n}</span><span><b>${esc(l.title)}</b><small>${esc(l.summary)}</small></span><span class="go">${S.pos[l.n]&&!S.done[l.n]?'Resume '+fmt(S.pos[l.n]):'Open'}</span></a>`;
const nf=()=>V.innerHTML='<h1>Page not found</h1><p class="sub"><a href="#/">Back to the dashboard</a></p>';

function dash(){
 const n=nDone(),pct=Math.round(n/L.length*100),next=L.find(l=>!S.done[l.n])||L[0],cur=S.last?L[S.last-1]:next;
 V.innerHTML=`<section class="hero"><p class="kicker">${esc(C.school)}</p><h1>${esc(C.title)}</h1><p>${esc(C.blurb)}</p><div class="hb"><div class="bar"><span style="width:${pct}%"></span></div><small>${n} of ${L.length} · ${pct}%</small></div></section>
 <div class="stats">${[['Lectures completed',n],['Bookmarks',S.marks.length],['Flashcards due',due().length],['Quiz accuracy',S.quiz.total?Math.round(S.quiz.right/S.quiz.total*100)+'%':'–']].map(([a,b])=>`<div class="stat"><small>${a}</small><strong>${b}</strong></div>`).join('')}</div>
 <h2>Continue learning</h2><div class="list">${row(cur)}</div><h2>Up next</h2><div class="list">${L.filter(l=>!S.done[l.n]&&l!==cur).slice(0,4).map(row).join('')||'<p class="empty">You have completed every lecture.</p>'}</div>`;
}
function curriculum(){
 const q=Q.toLowerCase(),r=L.filter(l=>!q||(l.title+l.summary+(S.notes[l.n]||'')).toLowerCase().includes(q));
 V.innerHTML=`<h1>Curriculum</h1><p class="sub">${q?`${r.length} results for “${esc(Q)}”`:`${L.length} lectures`}</p><div class="list">${r.map(row).join('')||'<p class="empty">No lectures match your search.</p>'}</div>`;
}
const marksHtml=n=>S.marks.map((m,i)=>m.n==n?`<div class="bm"><button data-t="${m.t}"><span class="t">${fmt(m.t)}</span> ${esc(m.label)}</button><button class="x" data-a="delmark" data-i="${i}" aria-label="Delete bookmark">×</button></div>`:'').join('')||'<p class="empty">No bookmarks yet.</p>';
function lecture(n){
 const l=L[n-1];if(!l)return nf();S.last=n;save();
 V.innerHTML=`<div class="lgrid"><div><div class="stage"><video id="v" controls playsinline preload="metadata" src="${l.video}"></video><div id="err" class="err" hidden><b>This Yale resource did not load.</b><a href="${l.yale}" target="_blank" rel="noopener">Open the lecture on Open Yale Courses</a></div></div>
 <div class="bar2"><button data-a="mode">Audio only</button><select id="sp" aria-label="Playback speed">${[.75,1,1.25,1.5,2].map(x=>`<option value="${x}" ${x==1?'selected':''}>${x}×</option>`).join('')}</select><button data-a="mark">+ Bookmark</button><button data-a="cinema">Cinema</button><button data-a="done">${S.done[n]?'Completed ✓':'Mark complete'}</button></div>
 <p class="kicker">Lecture ${n} · ${dt(l.date)}</p><h1>${esc(l.title)}</h1><p class="sub">${esc(l.summary)}</p></div>
 <aside class="panel"><section class="card"><h3>My notes</h3><textarea id="nt" placeholder="Private notes, saved automatically">${esc(S.notes[n]||'')}</textarea></section>
 <section class="card"><h3>Bookmarks</h3><div id="bm">${marksHtml(n)}</div></section>
 <section class="card"><h3>New flashcard</h3><input id="fq" placeholder="Question"><input id="fa" placeholder="Answer"><button class="btn" data-a="card">Add card</button><p id="cm" class="empty" role="status"></p></section>
 <section class="card"><h3>Resources</h3><a href="${l.transcript}" target="_blank" rel="noopener">Transcript (Yale)</a><a href="${l.yale}" target="_blank" rel="noopener">Lecture page and materials (Yale)</a></section></aside></div>`;
 const v=$('#v');v.addEventListener('loadedmetadata',()=>{if(S.pos[n]&&!S.done[n])v.currentTime=S.pos[n]},{once:true});
 let tk=0;v.ontimeupdate=()=>{if(Date.now()-tk>2e3){tk=Date.now();S.pos[n]=v.currentTime;save()}
  if(v.duration&&v.currentTime/v.duration>.9&&!S.done[n]){S.done[n]=1;save();$('[data-a=done]').textContent='Completed ✓'}};
 v.onerror=()=>$('#err').hidden=false;
}
function study(){study0();const m=S.mistakes.slice(-8).reverse();V.insertAdjacentHTML('beforeend',`<h2>Mistake log</h2>${m.map(x=>`<div class="card" style="margin-bottom:8px"><small class="empty">Lecture ${x.n}</small><br><b>${esc(x.q)}</b><br>${esc(x.a)}</div>`).join('')||'<p class="empty">Questions you miss in quizzes appear here.</p>'}`)}
function study0(){
 const d=due(),c=d[0];
 V.innerHTML=`<h1>Flashcards</h1><p class="sub">${S.cards.length} cards · ${d.length} due now</p>`+(c?`<div class="fc"><small class="empty">Lecture ${c.n}</small><p class="q">${esc(c.q)}</p><p id="ans" hidden>${esc(c.a)}</p><div class="row"><button class="btn" data-a="show">Show answer</button><span id="gr" hidden><button class="btn light" data-a="grade" data-g="0">Again</button> <button class="btn gold" data-a="grade" data-g="1">Got it</button></span></div></div>`:`<p class="empty">${S.cards.length?'All caught up. Come back later.':'No cards yet. Add them from any lecture page while you study.'}</p>`);
}
/* Laboratory: calculators + simulated portfolio (fictional money, random prices) */
const AS=[['EQ','Global equity fund',.07,.16],['BD','Government bonds',.03,.05],['RE','Real-estate fund',.06,.12],['GD','Gold',.04,.15],['TK','Single tech stock',.10,.35]];
const pf=()=>S.pf||(S.pf={cash:1e5,m:0,px:Object.fromEntries(AS.map(a=>[a[0],100])),sh:{},hist:[1e5]});
const tv=p=>p.cash+AS.reduce((s,a)=>s+(p.sh[a[0]]||0)*p.px[a[0]],0),money=x=>(x<0?'−':'')+'$'+Math.round(Math.abs(x)).toLocaleString('en-US');
const rn=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(2*Math.PI*Math.random());
function spark(h){if(h.length<2)return'<p class="empty">Advance a month to start the value chart.</p>';const a=Math.min(...h),b=Math.max(...h),s=(b-a)||1;
 return`<svg viewBox="0 0 300 60" width="100%" height="70" role="img" aria-label="Portfolio value over time"><polyline fill="none" stroke="#c99b4a" stroke-width="2" points="${h.map((y,i)=>`${i/(h.length-1)*300},${56-(y-a)/s*52}`).join(' ')}"/></svg>`}
function lab(msg=''){const p=pf();
 V.innerHTML=`<h1>Learning laboratory</h1><p class="sub">Simulated money only. Prices are random, driven by assumed returns and volatility, and are not real market data.</p>
 <div class="two"><section class="card calc"><h3>Future value</h3><label>Starting amount ($)</label><input id="p" type="number" value="5000"><label>Monthly contribution ($)</label><input id="c" type="number" value="200"><label>Annual return (%)</label><input id="r" type="number" value="6" step=".1"><label>Years</label><input id="y" type="number" value="20"><output id="o1"></output></section>
 <section class="card calc"><h3>Net present value</h3><label>Cash flows by year, starting at year 0</label><input id="cf" value="-1000, 300, 400, 500"><label>Discount rate (%)</label><input id="dr" type="number" value="8" step=".1"><output id="o2"></output><p class="empty">Positive NPV means the project earns more than the discount rate.</p></section></div>
 <section class="card"><div class="ph"><div><h3>Practice portfolio</h3><p class="sub">Month ${p.m} · Value ${money(tv(p))} · Cash ${money(p.cash)}</p></div><div><button class="btn" data-a="adv">Advance 1 month</button><button class="btn light" data-a="reset">Reset</button></div></div>
 <table><tr><th>Asset</th><th>Price</th><th>Held</th><th>Qty</th><th></th></tr>${AS.map(([id,n,m,s])=>`<tr><td>${n}<small>Assumed return ${Math.round(m*100)}%, volatility ${Math.round(s*100)}%</small></td><td>$${p.px[id].toFixed(2)}</td><td>${p.sh[id]||0}</td><td><input class="qty" id="q_${id}" type="number" min="1" value="100" aria-label="Quantity ${n}"></td><td><button class="btn" data-a="buy" data-id="${id}">Buy</button><button class="btn light" data-a="sell" data-id="${id}">Sell</button></td></tr>`).join('')}</table>
 <p id="msg" role="status">${msg}</p>${spark(p.hist)}</section>`;calc();
}
function calc(){const g=i=>parseFloat($('#'+i)?.value),o1=$('#o1');if(!o1)return;
 const P=g('p'),c=g('c'),r=g('r')/1200,m=g('y')*12;
 o1.textContent=[P,c,r,m].every(isFinite)?(()=>{const f=r?P*(1+r)**m+c*(((1+r)**m-1)/r):P+c*m;return`${money(f)} (you contribute ${money(P+c*m)})`})():'Enter numbers';
 const f=$('#cf').value.split(/[,\s]+/).filter(Boolean).map(Number),d=g('dr')/100;
 $('#o2').textContent=f.length&&f.every(isFinite)&&isFinite(d)?'NPV '+money(f.reduce((s,x,t)=>s+x/(1+d)**t,0)):'Enter numbers';}

V.addEventListener('input',e=>{if(e.target.id==='nt'){S.notes[+location.hash.split('/')[2]]=e.target.value;save()}if(e.target.closest('.calc'))calc();if(e.target.id==='sp')$('#v').playbackRate=+e.target.value});
V.addEventListener('click',e=>{const b=e.target.closest('[data-a],[data-t]');if(!b)return;const v=$('#v'),n=+location.hash.split('/')[2];
 if(b.dataset.t!=null){v.currentTime=+b.dataset.t;v.play().catch(()=>{});return}
 const a=b.dataset.a,p=S.pf;
 if(a=='mode'){const t=v.currentTime,pl=!v.paused,au=b.textContent=='Audio only';v.src=au?L[n-1].audio:L[n-1].video;b.textContent=au?'Show video':'Audio only';
  v.addEventListener('loadedmetadata',()=>{v.currentTime=t;if(pl)v.play().catch(()=>{})},{once:true});$('#err').hidden=true}
 else if(a=='mark'){const lb=prompt('Bookmark label (optional)');if(lb===null)return;S.marks.push({n,t:Math.floor(v.currentTime),label:lb});save();$('#bm').innerHTML=marksHtml(n)}
 else if(a=='delmark'){S.marks.splice(+b.dataset.i,1);save();$('#bm').innerHTML=marksHtml(n)}
 else if(a=='cinema'){document.body.classList.toggle('cinema');b.textContent=document.body.classList.contains('cinema')?'Exit cinema':'Cinema'}
 else if(a=='done'){S.done[n]?delete S.done[n]:S.done[n]=1;save();b.textContent=S.done[n]?'Completed ✓':'Mark complete'}
 else if(a=='card'){const q=$('#fq').value.trim(),an=$('#fa').value.trim();if(!q||!an){$('#cm').textContent='Fill in both sides.';return}
  S.cards.push({n,q,a:an,box:0,due:Date.now()});save();$('#fq').value=$('#fa').value='';$('#cm').textContent='Card added.'}
 else if(a=='show'){$('#ans').hidden=false;$('#gr').hidden=false;b.hidden=true}
 else if(a=='grade'){const c=due()[0],iv=[0,1,3,7,14,30];c.box=+b.dataset.g?Math.min(5,c.box+1):0;c.due=Date.now()+(c.box?iv[c.box]*DAY:6e5);save();study()}
 else if(a=='adv'){const q=pf();AS.forEach(([id,,m,s])=>q.px[id]*=Math.max(.1,1+m/12+s/Math.sqrt(12)*rn()));q.m++;q.hist.push(tv(q));save();lab()}
 else if(a=='reset'){if(confirm('Reset the practice portfolio?')){S.pf=null;save();lab()}}
 else if(a=='buy'||a=='sell'){const id=b.dataset.id,q=Math.floor(+$('#q_'+id).value),pp=p.px[id];
  if(!(q>0))return lab('Enter a quantity above zero.');
  if(a=='buy'){if(q*pp>p.cash)return lab('Not enough cash for that order.');p.cash-=q*pp;p.sh[id]=(p.sh[id]||0)+q}
  else{if(q>(p.sh[id]||0))return lab('You do not hold that many.');p.cash+=q*pp;p.sh[id]-=q}
  save();lab(`${a=='buy'?'Bought':'Sold'} ${q} at $${pp.toFixed(2)}.`)}});
function exams(){V.innerHTML=`<h1>Exams</h1><p class="sub">Official Yale papers and solutions, opened from Yale’s own site. <a class="gl" href="${C.syllabus}" target="_blank" rel="noopener">Course syllabus ↗</a></p><div class="grid3">${C.exams.map(x=>`<section class="card"><p class="kicker">${esc(x.covers)}</p><h3>${esc(x.title)}</h3>${x.files.map(f=>`<a class="fl" href="${f[1]}" target="_blank" rel="noopener">${f[0]}<span>PDF ↗</span></a>`).join('')}<a class="fl" href="${x.page}" target="_blank" rel="noopener">Exam page on Yale<span>↗</span></a></section>`).join('')}</div>`}
/* AI professor (via Supabase Edge Function) */
const meta=n=>({n,title:L[n-1].title,summary:L[n-1].summary});
function prof(){pn=pn||S.last||1;
 V.innerHTML=`<h1>AI Professor</h1><p class="sub">Ask about a lecture in simple English, or be tested. Limited to 30 requests a day.</p>
 <div class="bar2"><select id="pl" aria-label="Lecture">${L.map(l=>`<option value="${l.n}" ${l.n==pn?'selected':''}>${l.n}. ${esc(l.title.slice(0,60))}</option>`).join('')}</select><button data-a="quiz">Quiz me (4 questions)</button></div>
 <div class="card" id="chat" aria-live="polite">${chat.map(m=>`<p class="m ${m.role}"><b>${m.role=='user'?'You':'Professor'}:</b> ${esc(m.content)}</p>`).join('')||'<p class="empty">Try: “Explain diversification as if I am new to finance.”</p>'}</div>
 <div class="bar2"><input id="pq" placeholder="Ask a question" maxlength="500" style="flex:1;padding:8px;border:1px solid var(--line);border-radius:9px"><button class="btn" data-a="ask">Ask</button></div><div id="qz"></div>`}
async function ask(){const t=$('#pq').value.trim();if(!t||busy)return;busy=true;chat.push({role:'user',content:t});
 try{const r=await Backend.ask({mode:'ask',lecture:meta(pn),messages:chat.slice(-8)});chat.push({role:'assistant',content:r.reply})}
 catch(e){chat.push({role:'assistant',content:'Sorry: '+e.message})}busy=false;prof()}
async function quiz(){if(busy)return;busy=true;$('#qz').innerHTML='<p class="empty">Writing questions…</p>';
 try{const r=await Backend.ask({mode:'quiz',lecture:meta(pn)});QZ={n:pn,qs:r.questions,i:0,ok:0};showq()}catch(e){$('#qz').innerHTML=`<p class="err2">${esc(e.message)}</p>`}busy=false}
function showq(){const z=QZ,q=z.qs[z.i],box=$('#qz');if(!q){box.innerHTML=`<div class="card"><h3>Score: ${z.ok} of ${z.qs.length}</h3><p class="sub">Missed questions were saved to your mistake log and flashcards.</p></div>`;return}
 box.innerHTML=`<div class="card"><p class="kicker">Question ${z.i+1} of ${z.qs.length}</p><p class="q">${esc(q.q)}</p>${q.options.map((o,k)=>`<button class="opt" data-a="pick" data-i="${k}">${esc(o)}</button>`).join('')}</div>`}
function pick(i){const z=QZ,q=z.qs[z.i];if(z.done)return;z.done=1;const ok=i==q.answer;S.quiz.total++;
 if(ok){S.quiz.right++;z.ok++}else{S.mistakes.push({n:z.n,q:q.q,a:q.options[q.answer],e:q.explain||''});S.cards.push({n:z.n,q:q.q,a:`${q.options[q.answer]}. ${q.explain||''}`,box:0,due:Date.now()})}
 save();$('#qz').querySelectorAll('.opt').forEach((b,k)=>{b.disabled=true;if(k==q.answer)b.classList.add('good');else if(k==i)b.classList.add('bad')});
 $('#qz').insertAdjacentHTML('beforeend',`<p>${ok?'Correct.':'Not quite.'} ${esc(q.explain||'')}</p><button class="btn" data-a="next">${z.i+1<z.qs.length?'Next question':'Finish'}</button>`)}
V.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)({ask,quiz,pick:()=>pick(+b.dataset.i),next:()=>{QZ.i++;QZ.done=0;showq()}})[b.dataset.a]?.()});
V.addEventListener('change',e=>{if(e.target.id==='pl')pn=+e.target.value});
V.addEventListener('keydown',e=>{if(e.target.id==='pq'&&e.key==='Enter')ask()});
$('#q').addEventListener('input',e=>{Q=e.target.value;location.hash=='#/curriculum'?curriculum():location.hash='#/curriculum'});
function render(){const [,p='',a]=location.hash.slice(1).split('/');document.body.classList.remove('cinema');
 document.querySelectorAll('.nav a').forEach(x=>x.classList.toggle('on',x.dataset.r==p||(p=='lecture'&&x.dataset.r=='curriculum')));
 ({'':dash,curriculum,lecture:()=>lecture(+a),study,lab:()=>lab(),professor:prof,exams}[p]||nf)();window.scrollTo(0,0);
 document.querySelectorAll('.list>*,.stats>*,.grid3>*').forEach((e,i)=>e.style.setProperty('--i',Math.min(i,14)));
 document.querySelectorAll('.stat strong').forEach(el=>{const m=el.textContent.match(/^(\d+)(%?)$/);if(!m||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const T=+m[1],t0=performance.now();(function f(t){const p=Math.min(1,(t-t0)/700);el.textContent=Math.round(T*(1-(1-p)**3))+m[2];if(p<1)requestAnimationFrame(f)})(t0)})}
addEventListener('hashchange',render);render();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
