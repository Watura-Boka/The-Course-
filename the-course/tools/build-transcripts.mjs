// Builds data/transcripts.json from the public Open Yale Courses lecture pages (run once, needs Node 18+).
// Per lecture it saves: the YouTube id, timed transcript chapters, assigned reading and PDF materials.
import {writeFile,mkdir} from 'node:fs/promises';
const BASE=process.env.YALE_BASE||'https://oyc.yale.edu',NAMED={nbsp:' ',amp:'&',lt:'<',gt:'>',quot:'"',rsquo:"'",lsquo:"'",ldquo:'"',rdquo:'"',ndash:'-',mdash:'-',hellip:'...'};
const text=h=>h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g,'').replace(/<br\s*\/?>|<\/(p|div|tr|td|li|h\d)>/gi,'\n').replace(/<[^>]+>/g,'')
 .replace(/&#0?39;/g,"'").replace(/&#(\d+);/g,(_,d)=>String.fromCharCode(+d)).replace(/&([a-z]+);/gi,(m,k)=>NAMED[k.toLowerCase()]??m);
const get=async url=>{for(let i=0;i<3;i++){try{const r=await fetch(url,{headers:{'User-Agent':'Mozilla/5.0 (course-builder)'}});if(r.ok)return await r.text()}catch{}await new Promise(r=>setTimeout(r,1500))}throw new Error('could not fetch '+url)};
const out={};let bad=0;
for(let n=1;n<=23;n++){
 try{
  const h=await get(`${BASE}/economics/econ-252-11/lecture-${n}`);
  const yt=(h.match(/youtube(?:-nocookie)?\.com\/embed\/([\w-]{11})/)||[])[1]||null;
  let i=h.search(/Chapter\s+1\.[^\n<]*\[0?0:00:00\]/);
  if(i<0)i=h.search(/Professor Robert Shiller:/);
  const body=text(h.slice(Math.max(i,0))).split(/\[end of transcript\]|Back to Top/)[0];
  const chapters=[];
  for(const raw of body.split('\n')){const line=raw.trim();if(!line)continue;
   const m=line.match(/^Chapter\s+\d+\.\s*(.+?)\s*\[(\d+):(\d+):(\d+)\]$/);
   if(m)chapters.push({title:m[1],start:+m[2]*3600+ +m[3]*60+ +m[4],paras:[]});
   else{if(!chapters.length)chapters.push({title:'Lecture',start:0,paras:[]});chapters.at(-1).paras.push(line)}}
  const a=h.match(/>\s*Assignment\s*<\/h\d>([\s\S]*?)(?=<h\d[^>]*>\s*Resources)/i);
  const reading=a?text(a[1]).split('\n').map(s=>s.trim()).filter(Boolean):[];
  const r=h.match(/<h\d[^>]*>\s*Resources\s*<\/h\d>([\s\S]*?)(?=<footer|<h2[^>]*>\s*Footer|$)/i);
  const resources=[];
  for(const m of (r?r[1]:'').matchAll(/<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)){
   const href=m[1].replace(/&amp;/g,'&');if(!/\.pdf/i.test(href))continue;
   resources.push({label:text(m[2]).replace(/\s*\[PDF\]\s*/i,'').trim()||'Material',url:new URL(href,BASE).href})}
  const words=chapters.reduce((s,c)=>s+c.paras.join(' ').split(/\s+/).length,0);
  out[n]={yt,chapters,reading,resources};
  console.log(`Lecture ${n}: youtube ${yt?'yes':'NO'}, ${chapters.length} chapters, ${words} words, ${reading.length} reading lines, ${resources.length} materials`);
  if(!yt||words<500)bad++;
 }catch(e){console.log(`Lecture ${n}: FAILED (${e.message})`);bad++}
}
await mkdir('data',{recursive:true});
await writeFile('data/transcripts.json',JSON.stringify(out));
console.log(bad?`\nDone with ${bad} lecture(s) needing attention. Send me the lines above.`:'\nAll 23 lectures built.');
