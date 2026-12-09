/* The Course — app logic. All study data lives in this browser (no accounts, no login). */
(()=>{
const C=CONFIG.courses[0],L=C.lectures,$=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],
esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),
KEY='thecourse.v1',DAY=864e5,IV=[0,1,3,7,14,30,60],V=$('#view');
let S={done:{},pos:{},notes:{},marks:[],cards:[],hl:{},ans:{},pf:null,last:null,vol:1,rate:1},Q='',PL={},kb=null,SEL='',LBL='',rvFlip=false,editId=null,CQ='',ex=0,ed=2;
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

function dash(){
 const n=nDone(),pct=Math.round(n/L.length*100),next=L.find(l=>!S.done[l.n])||L[0],cur=S.last?L[S.last-1]:next;
 V.innerHTML=`<section class="hero"><p class="kicker">Yale · ECON 252</p><h1>Financial Markets</h1><div class="hb"><div class="bar"><span style="width:${pct}%"></span></div><small>${n} of ${L.length} done</small></div></section>
 <div class="stats">${[['Lectures done',n],['Cards due',due().length],['Notes written',Object.values(S.notes).filter(x=>x&&x.trim()).length]].map(stat).join('')}</div>
 <h2>Continue</h2><div class="list">${row(cur)}</div><h2>Next up</h2><div class="list">${L.filter(l=>!S.done[l.n]&&l!==cur).slice(0,4).map(row).join('')||'<p class="empty">All lectures done.</p>'}</div>`}
function curriculum(){
 const q=Q.toLowerCase(),r=L.filter(l=>!q||(l.title+l.summary+(S.notes[l.n]||'')).toLowerCase().includes(q));
 V.innerHTML=`<h1>Lectures</h1><p class="sub">${q?`${r.length} results for “${esc(Q)}”`:`${L.length} lectures`}</p><div class="list">${r.map(row).join('')||'<p class="empty">No lectures match.</p>'}</div>`}

/* ---------- Lecture player ---------- */
const P={play:'M8 5v14l11-7z',pause:'M6 5h4v14H6zm8 0h4v14h-4z',vol:'M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4z',mute:'M3 9v6h4l5 5V4L7 9H3zm13 .6 1.4-1.4 1.6 1.6 1.6-1.6L22 10.6 20.4 12l1.6 1.4-1.4 1.4-1.6-1.6-1.6 1.6L16 13.4 17.6 12z',fs:'M5 5h5v2H7v3H5V5zm9 0h5v5h-2V7h-3V5zM5 14h2v3h3v2H5v-5zm12 0h2v5h-5v-2h3v-3z',pip:'M19 11h-8v6h8v-6zm4 8V4.98C23 3.88 22.1 3 21 3H3c-1.1 0-2 .88-2 1.98V19c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2zm-2 .02H3V4.97h18v14.05z',cine:'M4 7h16v10H4z',gear:'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.48.48 0 0 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z'};
const ic=k=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="${P[k]}"/></svg>`;
const TR={};
async function fetchTr(n){
 const k='thecourse.tr.'+n;try{const c=localStorage.getItem(k);if(c)return JSON.parse(c)}catch(e){}
 let r;try{r=await fetch(`${CONFIG.supabase.url}/functions/v1/transcript?n=${n}`)}catch(e){throw new Error('No connection. The transcript needs internet the first time.')}
 if(r.status==404)throw new Error('The transcript service is not deployed yet.');
 const j=await r.json().catch(()=>({}));if(!r.ok||!j.chapters)throw new Error(j.error||`Transcript service error (${r.status}).`);
 try{localStorage.setItem(k,JSON.stringify(j.chapters))}catch(e){}return j.chapters}
const savedHtml=n=>{
 const m=S.marks.map((x,i)=>x.n==n?`<div class="it"><button data-t="${x.t}"><b>${fmt(x.t)}</b> ${esc(x.label||'Bookmark')}</button><button class="x" data-a="delmark" data-i="${i}" aria-label="Delete bookmark">×</button></div>`:'').join(''),
 h=(S.hl[n]||[]).map((x,i)=>`<div class="it hl"><span>${esc(x)}</span><button class="x" data-a="delhl" data-i="${i}" aria-label="Remove highlight">×</button></div>`).join('');
 return`<h4 class="ch">Bookmarks</h4>${m||'<p class="empty">None yet.</p>'}<h4 class="ch">Highlights</h4>${h||'<p class="empty">Select text in the transcript to highlight it.</p>'}`};
function lecture(n){
 const l=L[n-1];if(!l)return nf();S.last=n;save();LBL='';
 V.innerHTML=`<div class="lgrid"><div>
 <div class="stage paused" id="stage"><video id="v" playsinline preload="metadata" src="${l.video}"></video><div class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><div class="spin" id="spin"></div><button class="bigp" data-a="play" aria-label="Play">${ic('play')}</button><div class="err" id="err" hidden></div>
 <div class="ctl"><div class="seek"><i id="bf"></i><i id="pg"></i><input id="sk" type="range" min="0" max="1000" value="0" aria-label="Seek"></div>
 <div class="cr"><button data-a="play" id="pp" aria-label="Play or pause">${ic('play')}</button><button data-a="skip" data-s="-10" aria-label="Back 10 seconds">−10</button><button data-a="skip" data-s="10" aria-label="Forward 10 seconds">+10</button><button data-a="mute" id="mt" aria-label="Mute">${ic('vol')}</button><input id="vl" class="vl" type="range" min="0" max="1" step=".05" value="${S.vol}" aria-label="Volume"><span id="tm" class="tm">0:00 / 0:00</span><span class="gap"></span>
 <button data-a="set" aria-label="Settings">${ic('gear')}</button><button data-a="pip" aria-label="Picture in picture">${ic('pip')}</button><button data-a="cine" aria-label="Cinema mode">${ic('cine')}</button><button data-a="fs" aria-label="Fullscreen">${ic('fs')}</button></div>
 <div class="menu" id="menu" hidden></div></div></div>
 <div class="bar2"><button data-a="mark">Bookmark</button><button data-a="done">${S.done[n]?'Done ✓':'Mark done'}</button></div>
 <p class="kicker">Lecture ${n} · ${dt(l.date)}</p><h1>${esc(l.title)}</h1><p class="sub">${esc(l.summary)}</p>
 <div class="pn">${n>1?`<a href="#/lecture/${n-1}">← Lecture ${n-1}</a>`:'<span></span>'}${n<L.length?`<a href="#/lecture/${n+1}">Lecture ${n+1} →</a>`:''}</div></div>
 <aside class="panel card"><div id="pop" hidden><button data-a="hl">Highlight</button><button data-a="hc">Make card</button></div>
 <div class="tabs">${['Transcript','Notes','Saved','Cards'].map((t,i)=>`<button data-a="tab" data-i="${i}" class="${i?'':'on'}">${t}</button>`).join('')}</div>
 <div class="tp"><div id="tr" class="tr"><p class="empty">Loading transcript…</p></div></div>
 <div class="tp" hidden><textarea id="nt" placeholder="Write your notes here. They save as you type.">${esc(S.notes[n]||'')}</textarea><small id="ns" class="empty"></small></div>
 <div class="tp" hidden><div id="sv" class="tr">${savedHtml(n)}</div></div>
 <div class="tp" hidden><textarea id="fq" class="sm" placeholder="Front: question or term"></textarea><textarea id="fa" class="sm" placeholder="Back: answer"></textarea><button class="btn" data-a="card">Add card</button></div></aside></div>`;
 const st=$('#stage'),v=$('#v'),box=$('#tr');let mode='video',idx=[],cur=-1,idle;
 v.volume=S.vol;v.playbackRate=S.rate;
 const upd=()=>{const d=v.duration||0,t=v.currentTime;$('#tm').textContent=fmt(t)+' / '+fmt(d);if(d){$('#pg').style.width=t/d*100+'%';$('#sk').value=t/d*1000}};
 const mi=()=>$('#mt').innerHTML=ic(v.muted||!v.volume?'mute':'vol');
 const pp=()=>{$('#pp').innerHTML=ic(v.paused?'play':'pause');st.classList.toggle('paused',v.paused)};
 const tg=()=>v.paused?v.play().catch(()=>{}):v.pause();
 const seekBy=s=>{v.currentTime=Math.max(0,Math.min(v.duration||1e9,v.currentTime+s))};
 const fs=()=>document.fullscreenElement?document.exitFullscreen():st.requestFullscreen?.();
 const menu=()=>{$('#menu').innerHTML=`<p>Speed</p><div class="opts">${[.5,.75,1,1.25,1.5,1.75,2].map(x=>`<button data-a="rate" data-v="${x}" class="${x==S.rate?'on':''}">${x==1?'Normal':x+'×'}</button>`).join('')}</div><p>Quality</p><div class="opts">${[['video','Video'],['audio','Audio only']].map(([k,t])=>`<button data-a="q" data-v="${k}" class="${k==mode?'on':''}">${t}</button>`).join('')}</div><small>Audio only uses far less data.</small>`};
 const setQ=m=>{if(m==mode)return;const t=v.currentTime,pl=!v.paused;mode=m;st.classList.toggle('audio',m=='audio');$('#err').hidden=true;v.src=m=='audio'?l.audio:l.video;v.load();
  v.addEventListener('loadedmetadata',()=>{v.currentTime=t;v.playbackRate=S.rate;if(pl)v.play().catch(()=>{})},{once:true});menu()};
 const sync=()=>{const t=v.currentTime;let k=-1;for(let i=0;i<idx.length&&idx[i].t<=t;i++)k=i;
  if(k>=0&&k!=cur){idx[cur]?.el.classList.remove('now');cur=k;const e=idx[k].el;e.classList.add('now');LBL=e.textContent.trim().slice(0,80);box.scrollTo({top:e.offsetTop-80,behavior:'smooth'})}};
 const hlHtml=p=>{let h=esc(p);(S.hl[n]||[]).forEach(x=>{const e=esc(x);h=h.split(e).join(`<mark>${e}</mark>`)});return h};
 const draw=()=>{const T=TR[n];box.innerHTML=T.map((c,i)=>{const nx=T[i+1],tot=c.paras.reduce((a,p)=>a+p.length,0)||1,span=nx?nx.start-c.start:tot/15;let acc=0;
  return`<h4 class="ch" data-t="${c.start}">${esc(c.title)}</h4>`+c.paras.map(p=>{const t=c.start+Math.round(acc/tot*span);acc+=p.length;return`<p class="tl" data-t="${t}">${hlHtml(p)}</p>`}).join('')}).join('');
  idx=$$('[data-t]',box).map(el=>({t:+el.dataset.t,el}));cur=-1;sync()};
 PL={n,tg,seekBy,fs,setQ,draw,mute:()=>{v.muted=!v.muted;mi()},rate:x=>{S.rate=v.playbackRate=x;save();menu()},cine:()=>document.body.classList.toggle('cinema'),
  pip:()=>document.pictureInPictureElement?document.exitPictureInPicture():(v.requestPictureInPicture?v.requestPictureInPicture().catch(()=>toast('Picture in picture is not available')):toast('Picture in picture is not available')),menu};
 menu();
 v.addEventListener('loadedmetadata',()=>{if(S.pos[n]&&!S.done[n]&&S.pos[n]<v.duration-5)v.currentTime=S.pos[n];upd()},{once:true});
 v.addEventListener('play',pp);v.addEventListener('pause',pp);v.addEventListener('waiting',()=>$('#spin').classList.add('on'));
 ['playing','canplay'].forEach(e=>v.addEventListener(e,()=>$('#spin').classList.remove('on')));
 v.addEventListener('progress',()=>{if(v.buffered.length&&v.duration)$('#bf').style.width=v.buffered.end(v.buffered.length-1)/v.duration*100+'%'});
 let tk=0;v.ontimeupdate=()=>{if(Date.now()-tk>2e3){tk=Date.now();S.pos[n]=v.currentTime;save()}
  if(v.duration&&v.currentTime/v.duration>.9&&!S.done[n]){S.done[n]=1;save();const d=$('[data-a=done]');if(d)d.textContent='Done ✓'}upd();sync()};
 v.onerror=()=>{const e=$('#err');e.hidden=false;e.innerHTML=mode=='video'?'This video could not be loaded.<button class="btn" data-a="q" data-v="audio">Try audio only</button>':'This audio could not be loaded.'};
 v.onclick=tg;v.ondblclick=fs;$('#sk').oninput=e=>{v.currentTime=e.target.value/1000*(v.duration||0)};
 $('#vl').oninput=e=>{v.volume=S.vol=+e.target.value;v.muted=false;mi();save()};
 st.onpointermove=()=>{st.classList.remove('idle');clearTimeout(idle);idle=setTimeout(()=>{if(!v.paused)st.classList.add('idle')},2600)};
 kb=e=>{const k=e.key;if(k==' '&&e.target.tagName=='BUTTON')return;
  if(k==' '||k=='k'){e.preventDefault();tg()}else if(k=='ArrowLeft'){e.preventDefault();seekBy(-5)}else if(k=='ArrowRight'){e.preventDefault();seekBy(5)}
  else if(k=='j')seekBy(-10);else if(k=='l')seekBy(10);else if(k=='m')PL.mute();else if(k=='f')fs();else if(k=='c')PL.cine();
  else if(k=='ArrowUp'||k=='ArrowDown'){e.preventDefault();v.volume=S.vol=Math.max(0,Math.min(1,v.volume+(k=='ArrowUp'?.1:-.1)));$('#vl').value=S.vol;mi()}else if(k=='Escape')$('#menu').hidden=true};
 fetchTr(n).then(t=>{TR[n]=t;draw()}).catch(e=>{box.innerHTML=`<p class="empty">${esc(e.message)}</p><button class="btn" data-a="retry">Try again</button>`});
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


const A={
 play:()=>PL.tg(),skip:b=>PL.seekBy(+b.dataset.s),mute:()=>PL.mute(),fs:()=>PL.fs(),pip:()=>PL.pip(),cine:()=>PL.cine(),set:()=>{const m=$('#menu');m.hidden=!m.hidden},
 rate:b=>PL.rate(+b.dataset.v),q:b=>PL.setQ(b.dataset.v),retry:()=>lecture(PL.n),
 tab:b=>{const k=+b.dataset.i;$$('.tp').forEach((e,i)=>e.hidden=i!=k);$$('.tabs button').forEach((x,i)=>x.classList.toggle('on',i==k))},
 done:b=>{const n=PL.n;S.done[n]?delete S.done[n]:S.done[n]=1;save();b.textContent=S.done[n]?'Done ✓':'Mark done'},
 mark:()=>{const v=$('#v');if(!v)return;const t=Math.floor(v.currentTime);S.marks.push({n:PL.n,t,label:LBL});save();$('#sv').innerHTML=savedHtml(PL.n);toast('Bookmarked '+fmt(t))},
 delmark:b=>{S.marks.splice(+b.dataset.i,1);save();$('#sv').innerHTML=savedHtml(PL.n)},
 delhl:b=>{S.hl[PL.n].splice(+b.dataset.i,1);save();$('#sv').innerHTML=savedHtml(PL.n);PL.draw?.()},
 hl:()=>{const a=S.hl[PL.n]=S.hl[PL.n]||[];if(SEL&&!a.includes(SEL))a.push(SEL);save();$('#pop').hidden=true;getSelection().removeAllRanges();PL.draw();$('#sv').innerHTML=savedHtml(PL.n);toast('Highlighted')},
 hc:()=>{A.tab({dataset:{i:3}});$('#fq').value=SEL;$('#pop').hidden=true;getSelection().removeAllRanges();$('#fa').focus()},
 card:()=>{const q=$('#fq').value.trim(),a=$('#fa').value.trim();if(!q||!a)return toast('Fill in both sides');S.cards.push({id:uid(),n:PL.n,q,a,box:0,due:Date.now(),rv:0});save();$('#fq').value=$('#fa').value='';toast('Card added')},
 ex:b=>{ex=+b.dataset.i;exams()},ed:b=>{ed=+b.dataset.i;exams()},
 flip:()=>{rvFlip=!rvFlip;$('#fl').classList.toggle('on',rvFlip);$('#gb').hidden=!rvFlip},gr:b=>grade(+b.dataset.g),
 addc:()=>{const q=$('#cf').value.trim(),a=$('#cb').value.trim();if(!q||!a)return toast('Fill in both sides');S.cards.push({id:uid(),n:+$('#cl').value,q,a,box:0,due:Date.now(),rv:0});save();study();toast('Card added')},
 eedit:b=>{editId=b.dataset.id;$('#dk').innerHTML=deck()},ecancel:()=>{editId=null;$('#dk').innerHTML=deck()},
 esave:b=>{const c=S.cards.find(x=>x.id==b.dataset.id),q=$('#ef').value.trim(),a=$('#eb').value.trim();if(!q||!a)return toast('Fill in both sides');c.q=q;c.a=a;editId=null;save();$('#dk').innerHTML=deck();toast('Saved')},
 edel:b=>{if(confirm('Delete this card?')){S.cards=S.cards.filter(x=>x.id!=b.dataset.id);save();study()}},
 adv:()=>{const q=pf();AS.forEach(([id,,m,s])=>q.px[id]*=Math.max(.1,1+m/12+s/Math.sqrt(12)*rn()));q.m++;q.hist.push(tv(q));save();lab()},
 reset:()=>{if(confirm('Reset the portfolio?')){S.pf=null;save();lab()}},
 buy:b=>trade('buy',b.dataset.id),sell:b=>trade('sell',b.dataset.id)};
function trade(a,id){const p=pf(),q=Math.floor(+$('#q_'+id).value),pp=p.px[id];
 if(!(q>0))return lab('Enter a quantity above zero.');
 if(a=='buy'){if(q*pp>p.cash)return lab('Not enough cash.');p.cash-=q*pp;p.sh[id]=(p.sh[id]||0)+q}
 else{if(q>(p.sh[id]||0))return lab('You do not hold that many.');p.cash+=q*pp;p.sh[id]-=q}
 save();lab(`${a=='buy'?'Bought':'Sold'} ${q} at $${pp.toFixed(2)}.`)}

V.addEventListener('click',e=>{
 if(!e.target.closest('#menu,[data-a=set]')){const m=$('#menu');if(m)m.hidden=true}
 const b=e.target.closest('[data-a],[data-t]');if(!b)return;
 if(!b.dataset.a){if(getSelection().toString())return;const v=$('#v');if(v){v.currentTime=+b.dataset.t;v.play().catch(()=>{})}return}
 A[b.dataset.a]?.(b)});
V.addEventListener('input',e=>{const t=e.target;
 if(t.id==='nt'){S.notes[PL.n]=t.value;save();$('#ns').textContent='Saved ✓'}
 else if(t.id==='ans'){S.ans[akey()]=t.value;save();$('#as').textContent='Saved ✓'}
 else if(t.id==='cs'){CQ=t.value;$('#dk').innerHTML=deck()}
 else if(t.closest('.calc'))calc()});
V.addEventListener('change',e=>{if(e.target.type==='range')e.target.blur()});
V.addEventListener('mousedown',e=>{if(e.target.closest('#pop'))e.preventDefault()});
V.addEventListener('mouseup',()=>setTimeout(()=>{const pop=$('#pop'),box=$('#tr');if(!pop)return;const s=getSelection(),t=s.toString().trim(),
 a=s.anchorNode?.parentElement?.closest('.tl'),f=s.focusNode?.parentElement?.closest('.tl');
 if(t.length<3||t.length>300||!a||a!==f||!box.contains(a)){pop.hidden=true;return}
 SEL=t;const r=s.getRangeAt(0).getBoundingClientRect(),pr=pop.parentElement.getBoundingClientRect();
 pop.style.left=Math.max(4,r.left-pr.left)+'px';pop.style.top=Math.max(4,r.top-pr.top-46)+'px';pop.hidden=false},0));
addEventListener('keydown',e=>{if(!kb||e.metaKey||e.ctrlKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;kb(e)});
$('#q').addEventListener('input',e=>{Q=e.target.value;location.hash=='#/curriculum'?curriculum():location.hash='#/curriculum'});
addEventListener('pointermove',e=>{const r=document.documentElement.style;r.setProperty('--mx',e.clientX+'px');r.setProperty('--my',e.clientY+'px')},{passive:true});
function render(){const [,p='',a]=location.hash.slice(1).split('/');document.body.classList.remove('cinema');kb=null;PL={};
 $$('.nav a').forEach(x=>x.classList.toggle('on',x.dataset.r==p||(p=='lecture'&&x.dataset.r=='curriculum')));
 ({'':dash,curriculum,lecture:()=>lecture(+a),study,lab:()=>lab(),exams}[p]||nf)();window.scrollTo(0,0);
 $$('.list>*,.stats>*,.grid3>*').forEach((e,i)=>e.style.setProperty('--i',Math.min(i,14)));
 $$('.stat strong').forEach(el=>{const m=el.textContent.match(/^(\d+)(%?)$/);if(!m||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const T=+m[1],t0=performance.now();(function f(t){const p=Math.min(1,(t-t0)/700);el.textContent=Math.round(T*(1-(1-p)**3))+m[2];if(p<1)requestAnimationFrame(f)})(t0)})}
addEventListener('hashchange',render);render();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
