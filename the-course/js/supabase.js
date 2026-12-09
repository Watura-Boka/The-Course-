/* Backend: anonymous Supabase session (identity for AI rate limits only). Study data stays in localStorage. */
window.Backend=(()=>{
const {url,publishableKey}=CONFIG.supabase;let ready;
const init=()=>ready||(ready=(async()=>{try{const c=supabase.createClient(url,publishableKey),{data:{session}}=await c.auth.getSession();
 if(!session){const r=await c.auth.signInAnonymously();if(r.error)throw r.error}return c}catch(e){console.warn('Supabase unavailable',e);return null}})());
return{async ask(body){const c=await init();if(!c)throw new Error('Could not connect. Check your internet connection.');
 const {data,error}=await c.functions.invoke('professor',{body});
 if(error){let m='The professor is unavailable right now.';try{m=(await error.context.json()).error||m}catch(e){}throw new Error(m)}
 if(data?.error)throw new Error(data.error);return data}}})();
