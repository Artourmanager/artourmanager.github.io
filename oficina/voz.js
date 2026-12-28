/* Dictado: un micrófono en cada cuadro de texto. Púlsalo y habla; el botón de enviar, mientras escucha, para y envía. */
(()=>{
const Oido=window.SpeechRecognition||window.webkitSpeechRecognition,MIC='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11.500" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0013 0M12 18v3"/></svg>';
let s=null;
const estado=(t,m,on)=>{const f=t.form,p=f&&f.querySelector('[role=status]');f?.querySelector('.mic')?.setAttribute('aria-pressed',on);if(p){p.textContent=m;p.hidden=!m}};
function fin(x,m){if(s!==x)return;s=null;clearTimeout(x.reloj);estado(x.t,m||'',false);x.luego?.()}
function para(luego){const x=s;if(!x)return luego?.();x.quiere=false;x.luego=luego;try{x.r.stop()}catch(e){}x.reloj=setTimeout(()=>{try{x.r.abort()}catch(e){}fin(x)},1800)}
function corta(){const x=s;if(!x)return;x.quiere=false;fin(x);try{x.r.abort()}catch(e){}}
const FALLOS={'not-allowed':'El micrófono está bloqueado. Permítelo en los ajustes del dispositivo, o usa el micrófono del teclado.','service-not-allowed':'Aquí no se puede dictar con este botón. Usa el micrófono del teclado.','audio-capture':'No encuentro ningún micrófono.','network':'El dictado necesita conexión. Prueba otra vez.'};
function empieza(t){
 if(!Oido){estado(t,FALLOS['service-not-allowed'],false);t.focus();return}
 const x=s={t,quiere:true,previo:t.value.trim(),mal:'',oido:false,vacias:0};
 const escucha=()=>{const r=x.r=new Oido();r.lang='es-ES';r.continuous=true;r.interimResults=true;let algo=false;
  r.onresult=e=>{if(s!==x||x.r!==r)return;let v='';for(const q of e.results)v=(v+' '+q[0].transcript.trim()).trim();if(!v)return;algo=x.oido=true;x.v=v;t.value=(x.previo+' '+(x.previo?v:v[0].toUpperCase()+v.slice(1))).trim();t.scrollTop=t.scrollHeight};
  r.onerror=e=>{if(!['no-speech','aborted'].includes(e.error))x.mal=FALLOS[e.error]||'No te he podido oír. Prueba otra vez.'};
  r.onend=()=>{if(s!==x||x.r!==r)return;x.vacias=algo?0:x.vacias+1;
   if(x.quiere&&!x.mal&&x.vacias<2&&t.isConnected){x.previo=t.value.trim();try{escucha();return}catch(e){}}
   if(x.mal&&x.mal!==FALLOS.network)t.focus();fin(x,x.mal||(x.oido?'':'No he oído nada. Pulsa el micrófono y prueba otra vez.'))};
  r.start()};
 try{escucha();estado(t,'Te escucho. Cuando acabes, pulsa '+(t.form.querySelector('.go')?.textContent||'enviar')+'.',true)}catch(e){fin(x,'No te he podido oír. Prueba otra vez.')}}
document.addEventListener('click',e=>{const b=e.target.closest('.mic');if(!b)return;const t=b.form.querySelector('textarea'),era=s?.t;if(era===t)para();else{corta();empieza(t)}});
addEventListener('submit',e=>{if(!s||s.t.form!==e.target)return;e.preventDefault();e.stopImmediatePropagation();const f=e.target;para(()=>{if(f.isConnected&&f.checkValidity())f.requestSubmit()})},true);
addEventListener('keydown',e=>{if(s&&e.target===s.t)corta()},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)corta()});
document.getElementById('ficha').addEventListener('close',()=>{if(s?.t.id==='tarea')corta()});
function pon(){if(s&&!s.t.isConnected)corta();document.querySelectorAll('#pide,#fenc,#dudas form').forEach(f=>{if(f.querySelector('.mic'))return;const b=document.createElement('button');b.type='button';b.className='mic';b.innerHTML=MIC;b.setAttribute('aria-label','Dictar');b.setAttribute('aria-pressed','false');f.querySelector('.go').before(b)})}
pon();new MutationObserver(pon).observe(document.getElementById('ldudas'),{childList:true});
})();
