// AI professor. OPENAI_API_KEY is a Supabase secret; it never reaches the browser.
import {createClient} from 'https://esm.sh/@supabase/supabase-js@2.45.4';
const ORIGIN=Deno.env.get('ALLOWED_ORIGIN')||'*'; // set to your GitHub Pages origin
const cors={'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type','Content-Type':'application/json'};
const out=(b:unknown,s=200)=>new Response(JSON.stringify(b),{status:s,headers:cors});
const cache=new Map<number,unknown>();
// Reads the public Yale transcript for lecture n (1-23) and splits it into timed chapters.
async function transcript(n:number){
 if(!Number.isInteger(n)||n<1||n>23)return null;
 if(cache.has(n))return cache.get(n);
 const r=await fetch(`https://oyc.yale.edu/economics/econ-252-11/lecture-${n}`);
 if(!r.ok)throw new Error('yale '+r.status);
 let h=(await r.text()).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g,'');
 const i=h.search(/Chapter\s+1\.[^\n<]*\[0?0:00:00\]/);if(i<0)throw new Error('no transcript');
 const txt=h.slice(i).replace(/<br\s*\/?>|<\/p>|<\/div>|<\/tr>|<\/td>/g,'\n').replace(/<[^>]+>/g,'')
  .replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#0?39;|&rsquo;|&#8217;/g,"'").replace(/&#(\d+);/g,(_,d)=>String.fromCharCode(+d)).split('Back to Top')[0];
 const ch:{title:string,start:number,paras:string[]}[]=[];
 for(const raw of txt.split('\n')){const line=raw.trim();if(!line)continue;
  const m=line.match(/^Chapter\s+\d+\.\s*(.+?)\s*\[(\d+):(\d+):(\d+)\]$/);
  if(m)ch.push({title:m[1],start:+m[2]*3600+ +m[3]*60+ +m[4],paras:[]});else if(ch.length)ch[ch.length-1].paras.push(line)}
 if(!ch.length)throw new Error('parse');
 cache.set(n,ch);return ch;
}
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers:cors});
 try{
  const t0=await req.clone().json().catch(()=>({}));
  if(t0.mode==='transcript'){try{const c=await transcript(+t0.n);return c?out({chapters:c}):out({error:'No such lecture.'},400)}catch(e){console.error(e);return out({error:'Transcript is not available right now.'},502)}}
  const key=Deno.env.get('OPENAI_API_KEY');if(!key)return out({error:'The AI professor is not configured yet.'},503);
  const sb=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const {data:{user}}=await sb.auth.getUser((req.headers.get('Authorization')||'').replace('Bearer ',''));
  if(!user)return out({error:'Session not recognised. Reload the page.'},401);
  const b=await req.json(),l=b.lecture||{},s=(x:unknown,n:number)=>String(x??'').slice(0,n);
  const u=await sb.rpc('bump_usage',{uid:user.id,cap:30}),g=await sb.rpc('bump_usage',{uid:'00000000-0000-0000-0000-000000000000',cap:3000});
  if(u.error||g.error)return out({error:'Usage check failed. Try again shortly.'},500);
  if(!u.data)return out({error:'Daily limit reached (30 requests). Come back tomorrow.'},429);
  if(!g.data)return out({error:'The professor is busy today. Try again tomorrow.'},429);
  const quiz=b.mode==='quiz';
  const sys=`You are a patient professor for Yale ECON 252 Financial Markets (Open Yale Courses). Explain in simple English with one concrete example. Ground answers in the lecture context; if a question goes beyond it, say so and label general finance knowledge as such. Never give personal investment advice. Lecture ${s(l.n,3)}: ${s(l.title,200)}. ${s(l.summary,400)}`;
  const msgs=quiz?[{role:'user',content:'Write 4 multiple-choice questions testing this lecture. Reply only with JSON: {"questions":[{"q":"","options":["","","",""],"answer":0,"explain":""}]} where answer is the index 0-3 of the correct option.'}]
   :(Array.isArray(b.messages)?b.messages.slice(-8):[]).map((m:any)=>({role:m.role==='assistant'?'assistant':'user',content:s(m.content,1500)}));
  if(!msgs.length)return out({error:'Ask a question first.'},400);
  const r=await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${key}`},
   body:JSON.stringify({model:Deno.env.get('OPENAI_MODEL')||'gpt-4o-mini',temperature:.4,max_tokens:quiz?900:600,...(quiz?{response_format:{type:'json_object'}}:{}),messages:[{role:'system',content:sys},...msgs]})});
  if(!r.ok){console.error(r.status,await r.text());return out({error:'The AI service returned an error. Try again later.'},502)}
  const txt=(await r.json()).choices?.[0]?.message?.content||'';
  if(!quiz)return out({reply:txt});
  const qs=(JSON.parse(txt).questions||[]).filter((q:any)=>q.q&&Array.isArray(q.options)&&q.options.length===4&&Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4);
  return qs.length?out({questions:qs}):out({error:'Could not generate a quiz. Try again.'},502);
 }catch(e){console.error(e);return out({error:'Something went wrong. Try again.'},500)}
});
