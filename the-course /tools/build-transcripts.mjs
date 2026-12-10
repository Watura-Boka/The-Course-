// Build lecture data from Yale's official Open Yale / OpenMedia pages.
// Run by GitHub Actions; no manual workflow run is needed after the first push.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
const OYC='https://oyc.yale.edu',OPENMEDIA='https://openmedia.yale.edu/projects/iphone/departments/econ/econ252_11';
const NAMED={nbsp:' ',amp:'&',lt:'<',gt:'>',quot:'"',rsquo:"'",lsquo:"'",ldquo:'"',rdquo:'"',ndash:'-',mdash:'-',hellip:'...'};
const text=h=>h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi,'').replace(/<br\s*\/?>|<\/(p|div|tr|td|li|h\d)>/gi,'\n').replace(/<[^>]+>/g,'').replace(/&#0?39;/g,"'").replace(/&#(\d+);/g,(_,d)=>String.fromCharCode(+d)).replace(/&([a-z]+);/gi,(m,k)=>NAMED[k.toLowerCase()]??m);
const get=async url=>{let last;for(let i=0;i<4;i++){try{const r=await fetch(url,{headers:{'User-Agent':'Mozilla/5.0 (compatible; TheCourseBuilder/1.0)'}});if(r.ok)return await r.text();last=new Error(`${r.status} ${r.statusText}`)}catch(e){last=e}await new Promise(r=>setTimeout(r,1200*(i+1)))}throw new Error(`could not fetch ${url}: ${last?.message||'unknown error'}`)};
const cfg=await readFile('js/config.js','utf8');
const start=cfg.indexOf('window.CONFIG=')+'window.CONFIG='.length,end=cfg.indexOf('\n};',start);
if(start<0||end<0)throw new Error('Could not read course catalogue in js/config.js');
const catalogue=JSON.parse(cfg.slice(start,end+2));
const lectures=catalogue.courses[0].lectures;
const out={};let bad=0;
for(const lecture of lectures){
 const n=lecture.n,nn=String(n).padStart(2,'0');
 try{
  const [page,transcriptHtml]=await Promise.all([get(lecture.yale||`${OYC}/economics/econ-252-11/lecture-${n}`),get(lecture.transcript||`${OPENMEDIA}/transcript${nn}.html`)]);
  const yt=(page.match(/youtube(?:-nocookie)?\.com\/(?:embed\/|watch\?v=)([\w-]{11})/)||[])[1]||null;
  let i=transcriptHtml.search(/Chapter\s+1\./i);if(i<0)i=transcriptHtml.search(/Professor Robert Shiller:/i);
  const body=text(transcriptHtml.slice(Math.max(i,0))).split(/\[end of transcript\]|Back to Top/i)[0];
  const chapters=[];
  for(const raw of body.split('\n')){const line=raw.trim();if(!line)continue;
   const m=line.match(/^Chapter\s+\d+\.\s*(.+?)\s*\[(\d+):(\d+):(\d+)\]$/i);
   if(m)chapters.push({title:m[1],start:+m[2]*3600+ +m[3]*60+ +m[4],paras:[]});
   else{if(!chapters.length)chapters.push({title:'Lecture',start:0,paras:[]});chapters.at(-1).paras.push(line)}
  }
  const a=page.match(/>\s*Assignment\s*<\/h\d>([\s\S]*?)(?=<h\d[^>]*>\s*Resources)/i);
  const reading=a?text(a[1]).split('\n').map(s=>s.trim()).filter(Boolean):[];
  const r=page.match(/<h\d[^>]*>\s*Resources\s*<\/h\d>([\s\S]*?)(?=<footer|<h2[^>]*>\s*Footer|$)/i);
  const resources=[];
  for(const m of (r?r[1]:'').matchAll(/<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)){
   const href=m[1].replace(/&amp;/g,'&');if(!/\.pdf/i.test(href))continue;
   resources.push({label:text(m[2]).replace(/\s*\[PDF\]\s*/i,'').trim()||'Material',url:new URL(href,OYC).href})
  }
  const words=chapters.reduce((s,c)=>s+c.paras.join(' ').split(/\s+/).filter(Boolean).length,0);
  out[n]={title:lecture.title,yt,video:lecture.video,audio:lecture.audio,transcript:lecture.transcript,chapters,reading,resources};
  console.log(`Lecture ${n}: transcript ${words} words, ${chapters.length} chapters, video/audio links included${yt?'':' (HTML video fallback)'}`);
  if(words<100||!chapters.length)bad++;
 }catch(e){console.log(`Lecture ${n}: FAILED (${e.message})`);bad++}
}
await mkdir('data',{recursive:true});
await writeFile('data/transcripts.json',JSON.stringify(out));
console.log(bad?`\nBuild finished with ${bad} lecture(s) needing attention.`:'\nAll 23 official lecture transcripts and media links built successfully.');
if(bad)process.exitCode=1;
