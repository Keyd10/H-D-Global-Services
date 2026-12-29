import {cp,readFile,writeFile,readdir,mkdtemp} from 'node:fs/promises';
import {join} from 'node:path';
import {preparar} from './preparar.mjs';
import {rm,rename} from 'node:fs/promises';
const src=await preparar('https://hydglobalservices.es/');
const clean=text=>text.replaceAll('../index.html','../').replaceAll('index.html','./').replace(/\.html(?=["<#?])/g,'');
const dest=await mkdtemp('dist/ga-');
await cp(src,dest,{recursive:true});
for(const f of ['analitica.js','analitica.css']) await cp(f,join(dest,f));
await writeFile(join(dest,'_headers'), '/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: SAMEORIGIN\n');
for(const f of ['404.html','sitemap.xml']) await writeFile(join(dest,f),clean(await readFile(join(dest,f),'utf8')));
let count=0;
for(const file of await readdir(dest,{recursive:true})){
  if(!file.endsWith('.html')||file==='404.html')continue;
  const path=join(dest,file);
  let html=clean(await readFile(path,'utf8'));
  if(html.includes('analitica.js'))throw Error('Usa la versión base sin analítica');
  html=html.replace('</head>','<link rel="stylesheet" href="/analitica.css"><script defer src="/analitica.js"></script></head>');
  if(file==='cookies.html')html=html.replace(/<p>Esta web no instala cookies.*?desactivada\.<\/p>/,
    `<p>Usamos almacenamiento local para recordar durante 180 días si aceptas o rechazas la analítica. Puedes cambiar de opinión en cualquier momento.</p>
    <button id="hd-preferencias" type="button">Cambiar preferencias de cookies</button>
    <h2>Google Analytics 4</h2><p>Solo si aceptas, Google puede instalar las cookies _ga y _ga_K5NDYH9L32 durante un máximo de 180 días para distinguir visitantes y sesiones. Medimos visitas, interacción y clics en el teléfono, WhatsApp y correo. Un clic no confirma que se haya realizado una llamada o enviado un mensaje.</p>
    <p>Al rechazar, se desactiva la medición y se borran esas cookies de este navegador. Puedes seguir utilizando todos nuestros servicios. <a href="https://policies.google.com/technologies/partner-sites?hl=es">Cómo utiliza Google los datos</a>.</p>`);
  if(file==='privacidad.html')html=html.replace('funcionan en tu dispositivo.', 'funcionan en tu dispositivo. Cloudflare Workers aloja esta web. Para servir las páginas y proteger el sitio, Cloudflare puede tratar datos técnicos como tu dirección IP y la información del navegador. Consulta la <a href="https://www.cloudflare.com/privacypolicy/" rel="noopener noreferrer">política de privacidad de Cloudflare</a>.').replace('<!--datos-opcionales-->',`<h2>Estadísticas de uso</h2><p>Con tu consentimiento utilizamos Google Analytics 4 para conocer las páginas visitadas y medir el uso de los canales de contacto. Google Ireland Limited trata identificadores de navegador, datos del dispositivo y actividad de navegación. Puede haber transferencias internacionales. Consulta las <a href="https://policies.google.com/privacy/frameworks?hl=es">garantías de Google</a>. Puedes retirar el consentimiento en <a href="/cookies">Cookies</a> sin afectar al tratamiento anterior.</p><!--datos-opcionales-->`);
  if(!html.includes('/analitica.js')||file==='cookies.html'&&!html.includes('id="hd-preferencias"'))throw Error(file);
  await writeFile(path,html);count++;
}
await rm('dist/public',{recursive:true,force:true});
await rename(dest,'dist/public');
console.log('dist/public',count);
