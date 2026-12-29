/* Sesión, datos y avisos. La clave es pública: los datos solo los puede leer el propietario con su sesión. */
(()=>{
const URL_='https://ctlllxnwcrkxmxzkhccw.supabase.co',CLAVE='sb_publishable_DW38cuExlBRYniSLMzPZBg_tMyJza62',VAPID='BBdI12D6J5SDdewyMtyOEuaH7rZnmxEuyw66y1JFwwILa6d0NTpp3SV8zgh0M-HyC34Aa5RgpDFAYcw0vhOIfbM';
const sb=supabase.createClient(URL_,CLAVE,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
const $=i=>document.getElementById(i),oye=new Map(),LIM={consultas:60,encargos:60,asuntos:400,equipo:60};
async function trae(c){const {data,error}=await sb.from('oficina').select('id,data').eq('coleccion',c).order('actualizado',{ascending:false}).limit(LIM[c]||100);if(error)throw error;return data}
async function repasa(c){for(const o of oye.get(c)||[]){try{o.si((await trae(c)).map(x=>({...x.data,id:x.id})))}catch(e){o.no?.(e)}}}
const pend={};const pronto=c=>{clearTimeout(pend[c]);pend[c]=setTimeout(()=>repasa(c),150)};
const guarda=async(c,id,parche)=>{const {error}=await sb.rpc('oficina_guarda',{coleccion:c,id,parche});if(error)throw error;pronto(c)};
const llama=async(accion,x={})=>{const {data:{session}}=await sb.auth.getSession();const r=await fetch(URL_+'/functions/v1/oficina',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+(session?.access_token||'')},body:JSON.stringify({accion,...x})});const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(j.error||'fallo'),{codigo:j.error});return j};
const hilo=async a=>{const {data,error}=await sb.from('oficina').select('id,data').eq('coleccion','encargos').eq('data->>agente',a).is('data->>tarea',null).order('data->creado',{ascending:false}).limit(40);if(error)throw error;return data.map(x=>({...x.data,id:x.id}))};
window.datos={guarda,llama,hilo,mira(c,si,no){oye.set(c,[...(oye.get(c)||[]),{si,no}]);repasa(c)}};

/* ---------- Avisos ---------- */
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1),puesta=navigator.standalone===true||matchMedia('(display-mode:standalone)').matches;
const reg='serviceWorker' in navigator?navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).catch(()=>null):Promise.resolve(null);
navigator.serviceWorker?.addEventListener('message',e=>{if(e.data?.pestana)location.hash=e.data.pestana;if(e.data?.nueva){nueva=true;renueva()}});
/* Versión nueva: se recarga sola, sin perder lo que se esté escribiendo */
let nueva=false;const renueva=()=>{if(nueva&&(document.hidden||![...document.querySelectorAll('textarea,input:not([type=hidden])')].some(x=>x.value&&x.offsetParent)))location.reload()};
const busca=()=>{document.hidden?renueva():reg.then(r=>r?.update()).catch(()=>{})};document.addEventListener('visibilitychange',busca);setInterval(busca,6e5);
const bytes=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const puede=()=>'Notification' in window&&'PushManager' in window;
async function apunta(){const r=await reg;if(!r)throw 0;const s=await r.pushManager.getSubscription()||await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes(VAPID)});const {error}=await sb.from('oficina_push').upsert({endpoint:s.endpoint,sub:s.toJSON()});if(error)throw error}
function pintaAvisos(t){const ok=puede()&&Notification.permission==='granted';$('avisos').hidden=ok||!puede();$('a-probar').hidden=!ok;$('a-si').hidden=ok||!puede()||Notification.permission==='denied';
 $('a-est').textContent=t||(ok?'Activados en este dispositivo.':!puede()?(ios?'Para recibir avisos, abre la oficina desde el icono de la pantalla de inicio.':'Este navegador no admite avisos.'):Notification.permission==='denied'?'Están bloqueados. Actívalos en los ajustes del dispositivo, en Notificaciones, Mi oficina.':'Te avisa cuando alguien te pregunta o termina un encargo.')}
async function activa(){try{if(await Notification.requestPermission()==='granted'){pintaAvisos('Un momento…');await apunta();pintaAvisos();await llama('probar')}else pintaAvisos()}catch(e){pintaAvisos('No se han podido activar. Prueba otra vez.')}}
$('avisos').onclick=()=>{location.hash='ajustes';activa()};$('a-si').onclick=activa;
$('a-probar').onclick=async()=>{try{const r=await llama('probar');pintaAvisos(r.enviados.some(x=>x>=200&&x<300)?'Enviado. Debería llegarte en unos segundos.':'No ha salido. Cierra la app, ábrela y prueba otra vez.')}catch(e){pintaAvisos('No ha salido. Prueba otra vez.')}};

/* ---------- Conexión con el equipo ---------- */
async function conexion(){try{const {agentes}=await llama('estado');$('c-est').textContent=agentes?'Conectado. Tus encargos les llegan desde aquí.':'Falta conectar el equipo para que reciba encargos desde aquí.';$('c-lab').hidden=agentes;$('c-cambia').hidden=!agentes;window.datos.conectado=agentes}catch(e){$('c-est').textContent='No se ha podido comprobar.'}}
$('c-cambia').onclick=()=>{$('c-lab').hidden=false;$('c-cambia').hidden=true;$('c-valor').focus()};
$('conecta').addEventListener('submit',async e=>{e.preventDefault();const v=$('c-valor').value.trim();if(!v)return;$('c-est').textContent='Un momento…';try{await llama('clave',{valor:v});$('c-valor').value='';await conexion()}catch(x){$('c-est').textContent=x.codigo?.startsWith('Esa')?x.codigo:'No se ha guardado. Prueba otra vez.'}});

/* ---------- Entrar ---------- */
let dentro=false;const muestra=x=>{document.body.dataset.puerta=x;$('puerta').hidden=x==='no'};
async function entra(){if(dentro)return;let n;try{n=await trae('equipo')}catch(e){muestra('entrar');$('e-r').textContent='Sin conexión. Prueba otra vez.';return}
 if(!n.length){$('e-r').textContent='Esta cuenta no tiene acceso a la oficina.';muestra('entrar');return}
 dentro=true;muestra('no');dispatchEvent(new Event('oficina:dentro'));pintaAvisos();conexion();
 if(puede()&&Notification.permission==='granted')apunta().catch(()=>{});
 sb.channel('oficina').on('postgres_changes',{event:'*',schema:'public',table:'oficina'},m=>{const c=(m.new&&m.new.coleccion)||(m.old&&m.old.coleccion);if(c)pronto(c)}).subscribe();
 const todo=()=>{if(!document.hidden)oye.forEach((_,c)=>pronto(c))};document.addEventListener('visibilitychange',todo);addEventListener('online',todo);setInterval(todo,30000)}
$('entrar').addEventListener('submit',async e=>{e.preventDefault();$('e-b').disabled=true;$('e-r').textContent='Un momento…';const {error}=await sb.auth.signInWithPassword({email:$('e-c').value.trim(),password:$('e-p').value});$('e-b').disabled=false;
 if(error){$('e-r').textContent=/Invalid login/i.test(error.message)?'Correo o contraseña incorrectos.':/fetch|network/i.test(error.message)?'Sin conexión. Prueba otra vez.':'No se ha podido entrar. Espera un minuto y prueba otra vez.';return}$('e-r').textContent='';$('e-p').value='';entra()});
$('seguir').onclick=()=>muestra('entrar');
$('salir').onclick=async()=>{try{const s=await(await reg)?.pushManager.getSubscription();if(s){await sb.from('oficina_push').delete().eq('endpoint',s.endpoint);await s.unsubscribe()}}catch(e){}await sb.auth.signOut({scope:'local'});location.reload()};
addEventListener('DOMContentLoaded',()=>sb.auth.getSession().then(({data:{session}})=>session?entra():muestra(ios&&!puesta?'instalar':'entrar')));
})();
