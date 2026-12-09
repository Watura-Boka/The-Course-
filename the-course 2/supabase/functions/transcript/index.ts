// Public transcript reader for Yale ECON 252 lectures. No secrets, no login: deploy with --no-verify-jwt.
const H={'Access-Control-Allow-Origin':'*','Content-Type':'application/json','Cache-Control':'public, max-age=86400'};
const cache=new Map<number,unknown>();
const reply=(b:unknown,s=200)=>new Response(JSON.stringify(b),{status:s,headers:H});
const NAMED:Record<string,string>={nbsp:' ',amp:'&',lt:'<',gt:'>',quot:'"',rsquo:"'",lsquo:"'",ldquo:'"',rdquo:'"',ndash:'-',mdash:'-',hellip:'...'};
async function transcript(n:number){
 if(!Number.isInteger(n)||n<1||n>23)return null;
 if(cache.has(n))return cache.get(n);
 const r=await fetch(`https://oyc.yale.edu/economics/econ-252-11/lecture-${n}`);
 if(!r.ok)throw new Error('yale '+r.status);
 const h=(await r.text()).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g,'');
 const i=h.search(/Chapter\s+1\.[^\n<]*\[0?0:00:00\]/);if(i<0)throw new Error('no transcript');
 const txt=h.slice(i).replace(/<br\s*\/?>|<\/p>|<\/div>|<\/tr>|<\/td>/g,'\n').replace(/<[^>]+>/g,'')
  .replace(/&#0?39;/g,"'").replace(/&#(\d+);/g,(_,d)=>String.fromCharCode(+d)).replace(/&([a-z]+);/g,(m,k)=>NAMED[k]??m).split('Back to Top')[0];
 const ch:{title:string,start:number,paras:string[]}[]=[];
 for(const raw of txt.split('\n')){const line=raw.trim();if(!line)continue;
  const m=line.match(/^Chapter\s+\d+\.\s*(.+?)\s*\[(\d+):(\d+):(\d+)\]$/);
  if(m)ch.push({title:m[1],start:+m[2]*3600+ +m[3]*60+ +m[4],paras:[]});else if(ch.length)ch[ch.length-1].paras.push(line)}
 if(!ch.length)throw new Error('parse');
 cache.set(n,ch);return ch;
}
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers:H});
 try{const c=await transcript(+new URL(req.url).searchParams.get('n')!);return c?reply({chapters:c}):reply({error:'No such lecture.'},400)}
 catch(e){console.error(e);return reply({error:'The Yale transcript could not be read right now.'},502)}
});
