/* Instalar la oficina como app en el Mac o el iPhone */
(()=>{
const $=i=>document.getElementById(i),ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1),mac=!ios&&/Mac/.test(navigator.platform),
 safari=/Safari\//.test(ua)&&!/Chrome|Chromium|CriOS|FxiOS|Edg/.test(ua),modo=matchMedia('(display-mode:standalone)'),puesta=()=>navigator.standalone===true||modo.matches;
let pide=null,lista=false;
const PASOS=ios?['Abre esta página en Safari y toca Compartir, el cuadrado con la flecha.','Elige «Añadir a pantalla de inicio» y después «Añadir».','Abre «Mi oficina» desde su icono.']
 :mac&&safari?['Arriba, en la barra del Mac, abre el menú Archivo.','Elige «Añadir al Dock» y después «Añadir».','Abre «Mi oficina» desde el Dock y entra con tu usuario.']
 :mac&&!/Chrome|Edg/.test(ua)?['Abre esta página en Safari.','En el menú Archivo, elige «Añadir al Dock».','Abre «Mi oficina» desde el Dock y entra con tu usuario.']
 :['Abre el menú del navegador, los tres puntos de arriba a la derecha.','Busca la opción de instalar «Mi oficina» como app.','Ábrela desde su icono.'];
function pinta(){const p=puesta()||lista;$('inst').hidden=p;$('i-si').hidden=p||!pide;$('i-pasos').hidden=p||!!pide;
 $('i-est').textContent=puesta()?'Estás usando la app instalada.':lista?'Instalada. Ábrela desde su icono.':'Con su icono, su ventana y sus avisos, sin abrir el navegador.'}
$('i-pasos').innerHTML=PASOS.map(x=>`<li>${x}</li>`).join('');
async function instala(){if(!pide)return;const e=pide;pide=null;e.prompt();const {outcome}=await e.userChoice;if(outcome==='accepted')lista=true;pinta()}
$('inst').onclick=()=>{if(pide)instala();else{location.hash='ajustes';setTimeout(()=>$('s-inst').scrollIntoView({block:'center'}),60)}};
$('i-si').onclick=instala;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();pide=e;pinta()});
addEventListener('appinstalled',()=>{lista=true;pide=null;pinta()});
modo.addEventListener?.('change',pinta);pinta();
})();
