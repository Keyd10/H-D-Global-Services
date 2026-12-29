import vm from 'node:vm';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const code=fs.readFileSync('analitica.js','utf8');
let stored,loads=0,click,reloads=0;
function visit(){
 const no={focus(){}},yes={},panel={setAttribute(){},querySelectorAll(){return [no,yes]}};
 const window={addEventListener(){}};
 const location={hostname:'hydglobalservices.es',origin:'https://hydglobalservices.es',pathname:'/',reload(){reloads++}};
 const document={cookie:'_ga=abc',createElement:t=>t==='section'?panel:{},querySelector(){},body:{append(){}},head:{append(){loads++}},addEventListener(k,f){click=f}};
 vm.runInNewContext(code,{document,window,location,localStorage:{getItem:()=>stored,setItem:(k,v)=>stored=v}});
 return {no,yes,window,panel};
}
let v=visit();assert.equal(loads,0);assert.equal(v.panel.hidden,false);v.no.onclick();v=visit();assert.equal(loads,0);assert.equal(v.panel.hidden,true);
v.yes.onclick();assert.equal(loads,1);v=visit();assert.equal(loads,2);
for(const href of ['tel:112','tel:603326111','https://wa.me/34603326111?text=privado','mailto:email@test.com'])click({target:{closest:()=>new URL(href)}});
assert.deepEqual(Array.from(v.window.dataLayer).filter(x=>x[0]==='event').map(x=>x[1]),['click_telefono','click_whatsapp','click_correo']);
assert(!JSON.stringify(v.window.dataLayer).includes('privado'));
v.no.onclick();assert.equal(reloads,1);visit();assert.equal(loads,2);console.log('OK');

