/* The Course — app logic. All study data lives in this browser (no accounts, no login). */
(()=>{
const C=CONFIG.courses[0],L=C.lectures,$=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],
esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),
KEY='thecourse.v1',DAY=864e5,IV=[0,1,3,7,14,30,60],V=$('#view');
let S={done:{},pos:{},notes:{},marks:[],cards:[],hl:{},ans:{},rc:{},read:{},fl:{},last:null},Q='',PL={},kb=null,SEL='',LBL='',rvFlip=false,editId=null,CQ='',ex=0,ed=2,LID=0,sq=0,FN=0,FS=0,DB=null,DBP=null,YTP=null;
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY))||{})}catch(e){}
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
S.cards.forEach(c=>{c.id||(c.id=uid())});
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const fmt=t=>{t=Math.floor(t||0);const h=t/3600|0,m=t%3600/60|0,s=String(t%60).padStart(2,'0');return h?`${h}:${String(m).padStart(2,'0')}:${s}`:`${m}:${s}`};
const dt=d=>`${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][+d.slice(0,2)-1]} ${+d.slice(2,4)}, 20${d.slice(4)}`;
const due=()=>S.cards.filter(c=>c.due<=Date.now()).sort((a,b)=>a.due-b.due),nDone=()=>Object.keys(S.done).length;
const toast=m=>{let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';t.setAttribute('role','status');document.body.append(t)}t.textContent=m;t.classList.add('on');clearTimeout(t.k);t.k=setTimeout(()=>t.classList.remove('on'),2200)};
const row=l=>`<a class="lec ${S.done[l.n]?'done':''}" href="#/lecture/${l.n}"><span class="num">${S.done[l.n]?'✓':l.n}</span><b>${esc(l.title)}</b><span class="go">${S.pos[l.n]&&!S.done[l.n]?'Resume '+fmt(S.pos[l.n]):'Play'}</span></a>`;
const nf=()=>V.innerHTML='<h1>Page not found</h1><p class="sub"><a class="gl" href="#/">Back home</a></p>';
const stat=([a,b])=>`<div class="stat"><small>${a}</small><strong>${b}</strong></div>`;
const dl=(name,text,type)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1e3)};
/* Lecture data (transcripts, readings, materials, YouTube ids) is built once into data/transcripts.json */
const loadDB=()=>DBP||(DBP=fetch('data/transcripts.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>DB=d).catch(()=>{DBP=null;throw new Error('Lecture data has not been built yet. See README, step 2.')}));
/* Estimated timing: chapters have real start times; paragraphs and words are spread across each chapter by length. */
function flat(d,dur){const o=[];d.chapters.forEach((c,i)=>{const nx=d.chapters[i+1],tot=c.paras.reduce((a,p)=>a+p.length,0)||1,span=nx?Math.max(5,nx.start-c.start):(dur?Math.max(10,dur-c.start):tot/15);let a=0;c.paras.forEach(p=>{o.push({p,t0:c.start+a/tot*span,t1:c.start+(a+p.length)/tot*span,ch:i});a+=p.length})});return o}

function dash(){
 const n=nDone(),pct=Math.round(n/L.length*100),next=L.find(l=>!S.done[l.n])||L[0],cur=S.last?L[S.last-1]:next,dn=due().length,
 tasks=[...(dn?[[`Review ${dn} flashcard${dn>1?'s':''}`,'#/study']]:[]),[`${S.pos[cur.n]&&!S.done[cur.n]?'Continue':'Watch'} Lecture ${cur.n}`,`#/lecture/${cur.n}`],['Practise with an exam','#/exams']];
 V.innerHTML=`<section class="hero"><p class="kicker">Yale · ECON 252</p><h1>Financial Markets</h1><div class="hb"><div class="bar"><span style="width:${pct}%"></span></div><small>${n} of ${L.length} done</small></div></section>
 <div class="stats">${[['Lectures done',n],['Cards due',dn],['Notes written',Object.values(S.notes).filter(x=>x&&x.trim()).length]].map(stat).join('')}</div>
 <h2>Today</h2><div class="list">${tasks.map(([t,h],i)=>`<a class="lec" href="${h}"><span class="num">${i+1}</span><b>${t}</b><span class="go">Start</span></a>`).join('')}</div>
 <h2>Up next</h2><div class="list">${L.filter(l=>!S.done[l.n]&&l!==cur).slice(0,3).map(row).join('')||'<p class="empty">All lectures done.</p>'}</div>
 <h2>Your data</h2><div class="card dat"><button data-a="expmd">Export notes</button><button data-a="bk">Save backup</button><button data-a="rs">Restore backup</button><input type="file" id="rf" accept=".json" hidden><p class="empty">Everything is saved in this browser. Save a backup to keep it safe or move it to another device.</p></div>`}
async function curriculum(){
 const q=Q.trim(),ql=q.toLowerCase(),r=L.filter(l=>!ql||(l.title+l.summary+(S.notes[l.n]||'')).toLowerCase().includes(ql));
 V.innerHTML=`<h1>Lectures</h1><p class="sub">${q?`${r.length} lecture${r.length==1?'':'s'} match “${esc(q)}”`:`${L.length} lectures`}</p><div class="list">${r.map(row).join('')||(q?'':'<p class="empty">No lectures.</p>')}</div><div id="tsr"></div>`;
 if(ql.length<3)return;const my=++sq;try{await loadDB()}catch(e){return}if(my!=sq||!$('#tsr'))return;
 const o=[];for(const l of L){const d=DB[l.n];if(!d)continue;let c=0;for(const f of flat(d)){const i=f.p.toLowerCase().indexOf(ql);if(i<0)continue;
  const s=Math.max(0,i-60),e=Math.min(f.p.length,i+ql.length+110);o.push(`<a class="lec" href="#/lecture/${l.n}/${Math.floor(f.t0)}"><span class="num">${l.n}</span><span class="snip">${s?'…':''}${esc(f.p.slice(s,i))}<mark>${esc(f.p.slice(i,i+ql.length))}</mark>${esc(f.p.slice(i+ql.length,e))}…</span><span class="go">${fmt(f.t0)}</span></a>`);if(++c>=3)break}}
 $('#tsr').innerHTML=o.length?`<h2>Said in the lectures</h2><div class="list">${o.slice(0,30).join('')}</div>`:''}

/* ---------- Lecture ---------- */
const loadYT=()=>YTP||(YTP=new Promise(res=>{if(window.YT&&YT.Player)return res();const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';window.onYouTubeIframeAPIReady=res;s.onerror=()=>res();document.head.append(s);setTimeout(res,6000)}));
const savedHtml=n=>{
 const m=S.marks.map((x,i)=>x.n==n?`<div class="it"><button data-t="${x.t}"><b>${fmt(x.t)}</b> ${esc(x.label||'Bookmark')}</button><button class="x" data-a="delmark" data-i="${i}" aria-label="Delete bookmark">×</button></div>`:'').join(''),
 h=(S.hl[n]||[]).map((x,i)=>`<div class="it hl"><span>${esc(x)}</span><button class="x" data-a="delhl" data-i="${i}" aria-label="Remove highlight">×</button></div>`).join('');
 return`<h4 class="ch">Bookmarks</h4>${m||'<p class="empty">None yet.</p>'}<h4 class="ch">Highlights</h4>${h||'<p class="empty">Select text in the transcript to highlight it.</p>'}`};
const readHtml=(n,d)=>!d?'<p class="empty">Reading list is not available yet.</p>':`<h4 class="ch">Reading</h4>${(d.reading||[]).map(x=>`<p class="rd">${esc(x)}</p>`).join('')||'<p class="empty">No reading listed for this lecture.</p>'}<label class="chk"><input type="checkbox" data-a="read" ${S.read[n]?'checked':''}> I have done the reading</label><h4 class="ch">Materials</h4>${(d.resources||[]).map((r,i)=>`<button class="fl" data-a="pdf" data-i="${i}"><span>${esc(r.label)}</span><span>Open</span></button>`).join('')||'<p class="empty">None for this lecture.</p>'}`;
function onEnd(n){if(!S.done[n]){S.done[n]=1;save()}const b=$('[data-a=done]');if(b)b.textContent='Done ✓';flow(n)}
async function mountPlayer(my,n,yt,start){
 const st=$('#stage');
 const fallback=()=>{st.innerHTML=`<video id="v" controls playsinline preload="metadata" src="${L[n-1].video}"></video>`;const v=$('#v');v.addEventListener('loadedmetadata',()=>{if(start)v.currentTime=start},{once:true});v.addEventListener('ended',()=>onEnd(n));
  v.onerror=()=>st.insertAdjacentHTML('beforeend','<div class="err">This video could not be loaded.</div>');
  return{time:()=>v.currentTime,dur:()=>v.duration||0,seek:t=>{v.currentTime=t},play:()=>v.play().catch(()=>{}),pause:()=>v.pause(),playing:()=>!v.paused}};
 if(!yt)return fallback();await loadYT();if(my!=LID)return null;if(!window.YT||!YT.Player)return fallback();
 return new Promise(res=>{st.innerHTML='<div id="yt"></div>';let base=start||0,at=performance.now(),pl=false,rate=1,dur=0,ready=false,p;
  const ply={time:()=>pl?base+(performance.now()-at)/1e3*rate:base,dur:()=>dur,seek:t=>{p.seekTo(t,true);base=t;at=performance.now()},play:()=>p.playVideo(),pause:()=>p.pauseVideo(),playing:()=>pl,
   destroy:()=>{clearInterval(PL.iv);try{p.destroy()}catch(e){}}};
  const to=setTimeout(()=>{if(!ready)res(fallback())},9000);
  p=new YT.Player('yt',{videoId:yt,playerVars:{rel:0,modestbranding:1,playsinline:1,start:Math.floor(start||0),...(location.protocol.startsWith('http')?{origin:location.origin}:{})},
   events:{onReady:()=>{ready=true;clearTimeout(to);dur=p.getDuration();PL.iv=setInterval(()=>{try{base=p.getCurrentTime();at=performance.now();rate=p.getPlaybackRate();dur=p.getDuration()||dur}catch(e){}},250);res(ply)},
    onStateChange:e=>{pl=e.data==1;try{base=p.getCurrentTime();at=performance.now()}catch(x){}if(e.data==0)onEnd(n)},
    onError:()=>{if(!ready){clearTimeout(to);res(fallback())}}}})})}
async function lecture(n,t0){
 const l=L[n-1];if(!l)return nf();S.last=n;save();LBL='';const my=LID;PL={n};
 V.innerHTML=`<div class="lgrid"><div><div class="stage" id="stage"><div class="spin on"></div></div>
 <div class="audio-player"><div><b>Audio version</b><small>Official Yale MP3</small></div><audio controls preload="none" src="${esc(l.audio)}"></audio><a href="${esc(l.audio)}" target="_blank" rel="noopener">Download MP3 ↗</a></div>
 <div class="bar2"><button data-a="mark">Bookmark</button><button data-a="cine">Cinema</button><button data-a="done">${S.done[n]?'Done ✓':'Mark done'}</button><button data-a="flow">Review</button></div>
 <p class="kicker">Lecture ${n} · ${dt(l.date)}</p><h1>${esc(l.title)}</h1><p class="sub">${esc(l.summary)}</p>
 <div class="pn">${n>1?`<a href="#/lecture/${n-1}">← Lecture ${n-1}</a>`:'<span></span>'}${n<L.length?`<a href="#/lecture/${n+1}">Lecture ${n+1} →</a>`:''}</div></div>
 <aside class="panel card"><div id="pop" hidden><button data-a="hl">Highlight</button><button data-a="hc">Make card</button></div>
 <div class="tabs">${['Transcript','Notes','Saved','Cards','Reading'].map((t,i)=>`<button data-a="tab" data-i="${i}" class="${i?'':'on'}">${t}</button>`).join('')}</div>
 <div class="tp"><div id="tr" class="tr"><p class="empty">Loading transcript…</p></div><button class="live" id="lv" data-a="live" hidden>Jump to live</button></div>
 <div class="tp" hidden><textarea id="nt" placeholder="Write your notes here. They save as you type.">${esc(S.notes[n]||'')}</textarea><div class="bar2"><small id="ns" class="empty"></small><button data-a="expn">Export notes</button></div></div>
 <div class="tp" hidden><div id="sv" class="tr">${savedHtml(n)}</div></div>
 <div class="tp" hidden><textarea id="fq" class="sm" placeholder="Front: question or term"></textarea><textarea id="fa" class="sm" placeholder="Back: answer"></textarea><button class="btn" data-a="card">Add card</button></div>
 <div class="tp" hidden><div id="rd" class="tr"><p class="empty">Loading…</p></div></div></aside></div>`;
 let d=null,msg='';try{d=(await loadDB())[n]}catch(e){msg=e.message}if(my!=LID)return;
 const box=$('#tr');$('#rd').innerHTML=readHtml(n,d);PL.d=d;
 const start=t0!=null?t0:(S.pos[n]&&!S.done[n]&&S.pos[n]>5?S.pos[n]:0);
 const ply=await mountPlayer(my,n,d&&d.yt,start);if(my!=LID||!ply)return;PL.ply=ply;PL.destroy=ply.destroy;
 let PR=[],cur=-1,follow=true,durSeen=false;
 const hlHtml=p=>{let h=esc(p);(S.hl[n]||[]).forEach(x=>{const e=esc(x);h=h.split(e).join(`<mark>${e}</mark>`)});return h};
 const wt=q=>{const tot=q.p.length||1;let a=0;return q.words.map(w=>{const t=q.t0+a/tot*(q.t1-q.t0);a+=w.length+1;return t})};
 const act=k=>{const o=PR[cur];if(o){o.el.classList.remove('now');o.el.innerHTML=hlHtml(o.p);o.wi=-1}cur=k;if(k<0)return;const q=PR[k];
  PR.forEach((x,i)=>x.el.classList.toggle('past',i<k));q.el.classList.add('now');q.wt=wt(q);q.el.innerHTML=q.words.map((w,i)=>`<span class="w" data-t="${Math.floor(q.wt[i])}">${esc(w)}</span>`).join(' ');q.sp=[...q.el.children];q.wi=-1;LBL=q.p.slice(0,80);
  if(follow)box.scrollTo({top:q.el.offsetTop-90,behavior:'smooth'})};
 const sync=t=>{if(!PR.length)return;if(!durSeen&&ply.dur()){durSeen=true;flat(d,ply.dur()).forEach((f,i)=>{PR[i].t0=f.t0;PR[i].t1=f.t1})}
  let k=cur<0?0:cur;while(k<PR.length-1&&PR[k+1].t0<=t)k++;while(k>0&&PR[k].t0>t)k--;if(k!=cur)act(k);
  const q=PR[cur];if(!q||!q.sp)return;let w=q.wi<0?0:q.wi;while(w<q.wt.length-1&&q.wt[w+1]<=t)w++;while(w>0&&q.wt[w]>t)w--;
  if(w!==q.wi){const sp=q.sp;if(q.wi>=0)sp[q.wi].classList.remove('cw');if(w>q.wi){for(let i=Math.max(q.wi,0);i<w;i++)sp[i].classList.add('s')}else{for(let i=w;i<=q.wi;i++)sp[i].classList.remove('s')}sp[w].classList.add('cw');q.wi=w}};
 const draw=()=>{if(!d)return;const F=flat(d,ply.dur());let k=0;box.innerHTML=d.chapters.map(c=>`<h4 class="ch" data-t="${c.start}">${esc(c.title)}</h4>`+c.paras.map(()=>{const f=F[k++];return`<p class="tl" data-t="${Math.floor(f.t0)}">${hlHtml(f.p)}</p>`}).join('')).join('');
  PR=F;$$('.tl',box).forEach((el,i)=>{PR[i].el=el;PR[i].words=PR[i].p.split(/\s+/)});cur=-1;durSeen=!!ply.dur()};
 PL.draw=draw;PL.seek=t=>{ply.seek(t);ply.play();follow=true;$('#lv').hidden=true};
 PL.live=()=>{follow=true;$('#lv').hidden=true;if(PR[cur])box.scrollTo({top:PR[cur].el.offsetTop-90,behavior:'smooth'})};
 box.onwheel=box.ontouchmove=()=>{if(PR.length){follow=false;$('#lv').hidden=false}};
 if(d)draw();else box.innerHTML=`<p class="empty">${esc(msg||'Transcript not available for this lecture.')}</p>`;
 let tk=0;const tick=()=>{if(my!=LID)return;const t=ply.time(),now=Date.now();
  if(ply.playing()&&now-tk>2e3){tk=now;S.pos[n]=t;save()}
  if(ply.dur()&&t/ply.dur()>.9&&!S.done[n]){S.done[n]=1;save();const b=$('[data-a=done]');if(b)b.textContent='Done ✓'}
  sync(t);PL.raf=requestAnimationFrame(tick)};tick();
}

/* ---------- Exams ---------- */
const akey=()=>ex+(ed<2?'p':'e');
function exams(){const x=C.exams[ex],f=x.files[ed];
 V.innerHTML=`<h1>Exams</h1><div class="pills">${C.exams.map((e,i)=>`<button data-a="ex" data-i="${i}" class="${i==ex?'on':''}">${esc(e.title)}</button>`).join('')}</div><div class="pills sm">${x.files.map((p,i)=>`<button data-a="ed" data-i="${i}" class="${i==ed?'on':''}">${p[0]}</button>`).join('')}</div>
 <div class="exg"><iframe class="pdf" title="${esc(f[0])}" src="${f[1]}"></iframe><section class="card"><h3>My answers</h3><p class="sub">${ed<2?'Practice exam':'Exam'} · saves as you type <span id="as" class="ok"></span></p><textarea id="ans" placeholder="Write your answers here">${esc(S.ans[akey()]||'')}</textarea><a class="gl" href="${f[1]}" target="_blank" rel="noopener">PDF not showing? Open it</a></section></div>`}

/* ---------- Cards ---------- */
const nxt=(c,k)=>Math.max(1,IV[Math.min(6,c.box+k)]||1)+'d';
const deckItem=c=>editId==c.id?`<div class="card ed"><textarea id="ef">${esc(c.q)}</textarea><textarea id="eb">${esc(c.a)}</textarea><div class="bar2"><button class="btn" data-a="esave" data-id="${c.id}">Save</button><button data-a="ecancel">Cancel</button></div></div>`
 :`<div class="card dk ${c.due<=Date.now()?'isdue':''}"><div><b>${esc(c.q)}</b><p>${esc(c.a)}</p><small>${c.n?'Lecture '+c.n+' · ':''}${!c.rv?'New':c.due<=Date.now()?'Due now':'Next review '+new Date(c.due).toLocaleDateString()}</small></div><div class="act"><button data-a="eedit" data-id="${c.id}">Edit</button><button data-a="edel" data-id="${c.id}">Delete</button></div></div>`;
const deck=()=>{const q=CQ.toLowerCase(),r=S.cards.filter(c=>!q||(c.q+c.a).toLowerCase().includes(q)).sort((a,b)=>a.due-b.due);return r.map(deckItem).join('')||`<p class="empty">${S.cards.length?'No cards match.':'No cards yet. Create your first one above.'}</p>`};
function study(){
 const d=due(),c=d[0];rvFlip=false;
 V.innerHTML=`<h1>Cards</h1><div class="stats">${[['Total',S.cards.length],['Due now',d.length],['New',S.cards.filter(x=>!x.rv).length]].map(stat).join('')}</div>
 <div class="cg"><section class="card"><h3>Review</h3>${c?`<div class="flip" id="fl" data-a="flip" tabindex="0" role="button" aria-label="Flip card"><div class="in"><div class="face"><small>${c.n?'Lecture '+c.n+' · ':''}${d.length} due</small><p class="q">${esc(c.q)}</p><span class="hint">Click or press Space to flip</span></div><div class="face b"><small>Answer</small><p class="q">${esc(c.a)}</p></div></div></div>
 <div class="grade" id="gb" hidden><button class="g1" data-a="gr" data-g="0">Again<small>10 min</small></button><button class="g2" data-a="gr" data-g="1">Hard<small>1d</small></button><button class="g3" data-a="gr" data-g="2">Good<small>${nxt(c,1)}</small></button><button class="g4" data-a="gr" data-g="3">Easy<small>${nxt(c,2)}</small></button></div>`:'<p class="empty">Nothing due right now. Add a card or come back later.</p>'}</section>
 <section class="card"><h3>New card</h3><select id="cl"><option value="0">General</option>${L.map(l=>`<option value="${l.n}" ${l.n==S.last?'selected':''}>Lecture ${l.n}</option>`).join('')}</select><textarea id="cf" class="sm" placeholder="Front: question or term"></textarea><textarea id="cb" class="sm" placeholder="Back: answer"></textarea><button class="btn" data-a="addc">Add card</button></section></div>
 <h2>All cards</h2><input id="cs" placeholder="Search cards" value="${esc(CQ)}"><div class="list" id="dk">${deck()}</div>`;
 kb=e=>{if(!due()[0])return;if(e.key==' '||e.key=='Enter'){e.preventDefault();A.flip()}else if(rvFlip&&'1234'.includes(e.key))grade(+e.key-1)}}
function grade(g){const c=due()[0];if(!c)return;c.rv=(c.rv||0)+1;
 if(g==0){c.box=0;c.due=Date.now()+6e5}else{c.box=Math.max(0,Math.min(6,c.box+[0,0,1,2][g]));c.due=Date.now()+(g==1?1:Math.max(1,IV[c.box]))*DAY}
 save();study()}

/* Laboratory: calculators + simulated portfolio (fictional money, random prices) */
const AS=[['EQ','Global equity fund',.07,.16],['BD','Government bonds',.03,.05],['RE','Real-estate fund',.06,.12],['GD','Gold',.04,.15],['TK','Single tech stock',.10,.35]];
const pf=()=>S.pf||(S.pf={cash:1e5,m:0,px:Object.fromEntries(AS.map(a=>[a[0],100])),sh:{},hist:[1e5]});
const tv=p=>p.cash+AS.reduce((s,a)=>s+(p.sh[a[0]]||0)*p.px[a[0]],0),money=x=>(x<0?'−':'')+'$'+Math.round(Math.abs(x)).toLocaleString('en-US');
const rn=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(2*Math.PI*Math.random());
function spark(h){if(h.length<2)return'<p class="empty">Advance a month to start the value chart.</p>';const a=Math.min(...h),b=Math.max(...h),s=(b-a)||1;
 return`<svg viewBox="0 0 300 60" width="100%" height="70" role="img" aria-label="Portfolio value over time"><polyline fill="none" stroke="#c99b4a" stroke-width="2" points="${h.map((y,i)=>`${i/(h.length-1)*300},${56-(y-a)/s*52}`).join(' ')}"/></svg>`}
function lab(msg=''){const p=pf();
 V.innerHTML=`<h1>Lab</h1><p class="sub">Practice money only. Prices are random, not real.</p>
 <div class="two"><section class="card calc"><h3>Future value</h3><label>Starting amount ($)</label><input id="p" type="number" value="5000"><label>Monthly contribution ($)</label><input id="c" type="number" value="200"><label>Annual return (%)</label><input id="r" type="number" value="6" step=".1"><label>Years</label><input id="y" type="number" value="20"><output id="o1"></output></section>
 <section class="card calc"><h3>Net present value</h3><label>Cash flows by year, starting at year 0</label><input id="cf" value="-1000, 300, 400, 500"><label>Discount rate (%)</label><input id="dr" type="number" value="8" step=".1"><output id="o2"></output><p class="empty">Above zero means it beats the discount rate.</p></section></div>
 <section class="card"><div class="ph"><div><h3>Portfolio</h3><p class="sub">Month ${p.m} · Value ${money(tv(p))} · Cash ${money(p.cash)}</p></div><div><button class="btn" data-a="adv">Advance 1 month</button><button class="btn light" data-a="reset">Reset</button></div></div>
 <table><tr><th>Asset</th><th>Price</th><th>Held</th><th>Qty</th><th></th></tr>${AS.map(([id,n,m,s])=>`<tr><td>${n}<small>Assumed return ${Math.round(m*100)}%, volatility ${Math.round(s*100)}%</small></td><td>$${p.px[id].toFixed(2)}</td><td>${p.sh[id]||0}</td><td><input class="qty" id="q_${id}" type="number" min="1" value="100" aria-label="Quantity ${n}"></td><td><button class="btn" data-a="buy" data-id="${id}">Buy</button><button class="btn light" data-a="sell" data-id="${id}">Sell</button></td></tr>`).join('')}</table>
 <p id="msg" role="status">${msg}</p>${spark(p.hist)}</section>`;calc();
}
function calc(){const g=i=>parseFloat($('#'+i)?.value),o1=$('#o1');if(!o1)return;
 const P=g('p'),c=g('c'),r=g('r')/1200,m=g('y')*12;
 o1.textContent=[P,c,r,m].every(isFinite)?(()=>{const f=r?P*(1+r)**m+c*(((1+r)**m-1)/r):P+c*m;return`${money(f)} (you contribute ${money(P+c*m)})`})():'Enter numbers';
 const f=$('#cf').value.split(/[,\s]+/).filter(Boolean).map(Number),d=g('dr')/100;
 $('#o2').textContent=f.length&&f.every(isFinite)&&isFinite(d)?'NPV '+money(f.reduce((s,x,t)=>s+x/(1+d)**t,0)):'Enter numbers';}



/* ---------- Learning flow: pop-up after each lecture ---------- */
const modal=(html,cls='')=>{let m=$('#md');if(!m){m=document.createElement('div');m.id='md';m.addEventListener('click',e=>{if(e.target==m)closeMd()});document.body.append(m)}
 m.className='md on '+cls;m.innerHTML=`<div class="mc" role="dialog" aria-modal="true">${html}</div>`};
const closeMd=()=>{const m=$('#md');if(m){m.classList.remove('on');m.innerHTML=''}};
function openPdf(url,label,back){modal(`<div class="mh"><b>${esc(label)}</b><span><button class="lnk" data-a="${back?'mprev0':'mclose'}">${back?'Back':'Close'}</button></span></div><iframe class="pdfv" title="${esc(label)}" src="${url}"></iframe><a class="gl" href="${url}" target="_blank" rel="noopener">Not showing? Open it</a>`,'wide')}
function flow(n,step=0){FN=n;FS=step;const d=DB&&DB[n],ch=d?d.chapters.slice(0,8):[],dots=[0,1,2,3].map(i=>`<i class="${i==step?'on':i<step?'dn':''}"></i>`).join('');let b='';
 if(step==0)b=`<p class="kicker">Step 1 of 4 · Recall</p><h2>What do you remember?</h2><p class="sub">Without looking, explain each idea in your own words. Answers save automatically.</p>`+(ch.length?ch:[{title:L[n-1].title,paras:[]}]).map((c,i)=>`<div class="rq"><label for="rc${i}">${esc(c.title)}</label><textarea id="rc${i}" data-rc="${i}" class="sm" placeholder="Explain it in your own words">${esc(S.rc[n+':'+i]||'')}</textarea>${c.paras.length?`<button class="lnk" data-a="rev" data-i="${i}">Show what the lecture said</button><p class="rx" id="rx${i}" hidden>${esc(c.paras.join(' ').slice(0,700))}…</p>`:''}</div>`).join('');
 else if(step==1)b=`<p class="kicker">Step 2 of 4 · Cards</p><h2>Make it stick</h2><p class="sub">Turn this lecture's ideas into flashcards for spaced review.</p><div class="card"><b>${ch.length||1} card${ch.length>1?'s':''}</b><p class="empty">Front: “Explain: …”. Back: your answer, or the lecture's words if you left it blank.</p><button class="btn" data-a="mk">${S.fl[n]?'Cards added ✓':'Add cards'}</button></div>`;
 else if(step==2)b=`<p class="kicker">Step 3 of 4 · Reading and practice</p><h2>Go deeper</h2>${d?`${(d.reading||[]).map(x=>`<p class="rd">${esc(x)}</p>`).join('')||'<p class="empty">No reading listed.</p>'}<label class="chk"><input type="checkbox" data-a="read" ${S.read[n]?'checked':''}> I have done the reading</label>${(d.resources||[]).map((r,i)=>`<button class="fl" data-a="pdf" data-i="${i}" data-f="1"><span>${esc(r.label)}</span><span>Open</span></button>`).join('')}`:'<p class="empty">Reading and materials appear once the lecture data is built.</p>'}`;
 else{const dn=due().length;b=`<p class="kicker">Step 4 of 4 · Next</p><h2>Lecture ${n} complete</h2><div class="list">${dn?`<a class="lec" href="#/study" data-a="mclose"><span class="num">${dn}</span><b>Review your flashcards</b><span class="go">Go</span></a>`:''}${n<L.length?`<a class="lec" href="#/lecture/${n+1}" data-a="mclose"><span class="num">${n+1}</span><b>${esc(L[n].title)}</b><span class="go">Start</span></a>`:''}<a class="lec" href="#/exams" data-a="mclose"><span class="num">?</span><b>Practise with an exam</b><span class="go">Go</span></a></div>`}
 modal(`<div class="mh"><div class="dots">${dots}</div><button class="x" data-a="mclose" aria-label="Close">×</button></div>${b}<div class="mf"><button data-a="mprev" ${step?'':'disabled'}>Back</button>${step<3?'<button class="btn" data-a="mnext">Continue</button>':'<button class="btn" data-a="mclose">Done</button>'}</div>`)}
function exportMd(only){const o=['# The Course: my notes',''];
 (only?[L[only-1]]:L).forEach(l=>{const n=l.n,nt=(S.notes[n]||'').trim(),hl=S.hl[n]||[],mk=S.marks.filter(m=>m.n==n),rc=[0,1,2,3,4,5,6,7].map(i=>S.rc[n+':'+i]).filter(Boolean);
  if(!nt&&!hl.length&&!mk.length&&!rc.length)return;o.push(`## Lecture ${n}: ${l.title}`,'');
  if(nt)o.push('### Notes',nt,'');if(hl.length)o.push('### Highlights',...hl.map(x=>'- '+x),'');if(mk.length)o.push('### Bookmarks',...mk.map(m=>`- ${fmt(m.t)} ${m.label||''}`),'');if(rc.length)o.push('### Recall answers',...rc.map(x=>'- '+x.replace(/\n/g,' ')),'')});
 if(!only&&S.cards.length)o.push('## Flashcards','',...S.cards.map(c=>`- **${c.q}**: ${c.a}`));
 if(o.length<=2)return toast('Nothing to export yet');dl(only?`lecture-${only}-notes.md`:'the-course-notes.md',o.join('\n'),'text/markdown')}


const A={
 cine:()=>document.body.classList.toggle('cinema'),live:()=>PL.live?.(),flow:()=>flow(PL.n),
 tab:b=>{const k=+b.dataset.i;$$('.tp').forEach((e,i)=>e.hidden=i!=k);$$('.tabs button').forEach((x,i)=>x.classList.toggle('on',i==k))},
 done:b=>{const n=PL.n;if(S.done[n]){delete S.done[n];save();b.textContent='Mark done'}else{S.done[n]=1;save();b.textContent='Done ✓';flow(n)}},
 mark:()=>{if(!PL.ply)return;const t=Math.floor(PL.ply.time());S.marks.push({n:PL.n,t,label:LBL});save();$('#sv').innerHTML=savedHtml(PL.n);toast('Bookmarked '+fmt(t))},
 delmark:b=>{S.marks.splice(+b.dataset.i,1);save();$('#sv').innerHTML=savedHtml(PL.n)},
 delhl:b=>{S.hl[PL.n].splice(+b.dataset.i,1);save();$('#sv').innerHTML=savedHtml(PL.n);PL.draw?.()},
 hl:()=>{const a=S.hl[PL.n]=S.hl[PL.n]||[];if(SEL&&!a.includes(SEL))a.push(SEL);save();$('#pop').hidden=true;getSelection().removeAllRanges();PL.draw?.();$('#sv').innerHTML=savedHtml(PL.n);toast('Highlighted')},
 hc:()=>{A.tab({dataset:{i:3}});$('#fq').value=SEL;$('#pop').hidden=true;getSelection().removeAllRanges();$('#fa').focus()},
 card:()=>{const q=$('#fq').value.trim(),a=$('#fa').value.trim();if(!q||!a)return toast('Fill in both sides');S.cards.push({id:uid(),n:PL.n,q,a,box:0,due:Date.now(),rv:0});save();$('#fq').value=$('#fa').value='';toast('Card added')},
 expn:()=>exportMd(PL.n),expmd:()=>exportMd(),bk:()=>dl('the-course-backup.json',JSON.stringify(S),'application/json'),rs:()=>$('#rf').click(),
 read:b=>{S.read[PL.n||FN]=b.checked;save()},
 pdf:b=>{const n=b.dataset.f?FN:PL.n,r=DB?.[n]?.resources?.[+b.dataset.i];if(r)openPdf(r.url,r.label,!!b.dataset.f)},
 mclose:closeMd,mprev:()=>flow(FN,FS-1),mnext:()=>flow(FN,FS+1),mprev0:()=>flow(FN,2),rev:b=>{const e=$('#rx'+b.dataset.i);e.hidden=!e.hidden},
 mk:()=>{if(S.fl[FN])return toast('Cards already added');const ch=(DB?.[FN]?.chapters||[]).slice(0,8);
  (ch.length?ch:[{title:L[FN-1].title,paras:[]}]).forEach((c,i)=>S.cards.push({id:uid(),n:FN,q:'Explain: '+c.title,a:(S.rc[FN+':'+i]||'').trim()||c.paras.join(' ').slice(0,400)||c.title,box:0,due:Date.now(),rv:0}));
  S.fl[FN]=1;save();toast('Cards added');flow(FN,1)},
 ex:b=>{ex=+b.dataset.i;exams()},ed:b=>{ed=+b.dataset.i;exams()},
 flip:()=>{rvFlip=!rvFlip;$('#fl').classList.toggle('on',rvFlip);$('#gb').hidden=!rvFlip},gr:b=>grade(+b.dataset.g),
 addc:()=>{const q=$('#cf').value.trim(),a=$('#cb').value.trim();if(!q||!a)return toast('Fill in both sides');S.cards.push({id:uid(),n:+$('#cl').value,q,a,box:0,due:Date.now(),rv:0});save();study();toast('Card added')},
 eedit:b=>{editId=b.dataset.id;$('#dk').innerHTML=deck()},ecancel:()=>{editId=null;$('#dk').innerHTML=deck()},
 esave:b=>{const c=S.cards.find(x=>x.id==b.dataset.id),q=$('#ef').value.trim(),a=$('#eb').value.trim();if(!q||!a)return toast('Fill in both sides');c.q=q;c.a=a;editId=null;save();$('#dk').innerHTML=deck();toast('Saved')},
 edel:b=>{if(confirm('Delete this card?')){S.cards=S.cards.filter(x=>x.id!=b.dataset.id);save();study()}}};

V.addEventListener('click',e=>{
 const b=e.target.closest('[data-a],[data-t]');if(!b)return;
 if(!b.dataset.a){if(getSelection().toString())return;PL.seek?.(+b.dataset.t);return}
 A[b.dataset.a]?.(b)});
document.addEventListener('click',e=>{const b=e.target.closest('#md [data-a]');if(b)A[b.dataset.a]?.(b)});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset&&t.dataset.rc!=null&&FN){S.rc[FN+':'+t.dataset.rc]=t.value;save()}});
V.addEventListener('input',e=>{const t=e.target;
 if(t.id==='nt'){S.notes[PL.n]=t.value;save();$('#ns').textContent='Saved ✓'}
 else if(t.id==='ans'){S.ans[akey()]=t.value;save();$('#as').textContent='Saved ✓'}
 else if(t.id==='cs'){CQ=t.value;$('#dk').innerHTML=deck()}});
V.addEventListener('change',e=>{const t=e.target;if(t.id==='rf'&&t.files[0]){const r=new FileReader();r.onload=()=>{try{const o=JSON.parse(r.result);if(!o||typeof o!=='object'||!o.done)throw 0;Object.assign(S,o);save();toast('Backup restored');render()}catch(x){toast('That file is not a valid backup')}};r.readAsText(t.files[0])}});
V.addEventListener('mousedown',e=>{if(e.target.closest('#pop'))e.preventDefault()});
V.addEventListener('mouseup',()=>setTimeout(()=>{const pop=$('#pop'),box=$('#tr');if(!pop)return;const s=getSelection(),t=s.toString().trim(),
 a=s.anchorNode?.parentElement?.closest('.tl'),f=s.focusNode?.parentElement?.closest('.tl');
 if(t.length<3||t.length>300||!a||a!==f||!box.contains(a)){pop.hidden=true;return}
 SEL=t;const r=s.getRangeAt(0).getBoundingClientRect(),pr=pop.parentElement.getBoundingClientRect();
 pop.style.left=Math.max(4,r.left-pr.left)+'px';pop.style.top=Math.max(4,r.top-pr.top-46)+'px';pop.hidden=false},0));
addEventListener('keydown',e=>{if(e.key==='Escape')closeMd();if(!kb||e.metaKey||e.ctrlKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;kb(e)});
$('#q').addEventListener('input',e=>{Q=e.target.value;location.hash=='#/curriculum'?curriculum():location.hash='#/curriculum'});
addEventListener('pointermove',e=>{const r=document.documentElement.style;r.setProperty('--mx',e.clientX+'px');r.setProperty('--my',e.clientY+'px')},{passive:true});
function render(){const [,p='',a,b]=location.hash.slice(1).split('/');LID++;cancelAnimationFrame(PL.raf);try{PL.destroy?.()}catch(e){}clearInterval(PL.iv);closeMd();PL={};document.body.classList.remove('cinema');kb=null;
 $$('.nav a').forEach(x=>x.classList.toggle('on',x.dataset.r==p||(p=='lecture'&&x.dataset.r=='curriculum')));
 ({'':dash,curriculum,lecture:()=>lecture(+a,b!=null&&b!==''?+b:null),study,exams}[p]||nf)();window.scrollTo(0,0);
 $$('.list>*,.stats>*,.grid3>*').forEach((e,i)=>e.style.setProperty('--i',Math.min(i,14)));
 $$('.stat strong').forEach(el=>{const m=el.textContent.match(/^(\d+)(%?)$/);if(!m||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const T=+m[1],t0=performance.now();(function f(t){const p=Math.min(1,(t-t0)/700);el.textContent=Math.round(T*(1-(1-p)**3))+m[2];if(p<1)requestAnimationFrame(f)})(t0)})}
addEventListener('hashchange',render);render();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
