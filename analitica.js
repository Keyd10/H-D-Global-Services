(() => {
  const id = 'G-K5NDYH9L32';
  const key = 'hd.analytics.v1';
  const duration = 180 * 86400;
  const disabled = 'ga-disable-' + id;
  let loaded = false;
  function preference() {
    try {
      const item = JSON.parse(localStorage.getItem(key));
      if (item?.expires > Date.now() && typeof item.allow === 'boolean') return item.allow;
    } catch {}
    return null;
  }
  const panel = document.createElement('section');
  panel.className = 'hd-consent';
  panel.setAttribute('aria-label','Preferencias de cookies');
  panel.innerHTML = `<strong>¿Nos ayudas a mejorar la web?</strong>
    <p>Con tu permiso, H&amp;D usa cookies de Google Analytics para medir visitas y clics de contacto. Puedes llamar y navegar aunque las rechaces. <a href="/cookies">Consultar la política de cookies</a></p>
    <div><button type="button">Rechazar</button><button type="button">Aceptar</button></div>`;
  panel.hidden = true;
  document.body.append(panel);
  const [reject, accept] = panel.querySelectorAll('button');
  const change = document.querySelector('#hd-preferencias');
  function open() { panel.hidden = false; reject.focus(); }
  change?.addEventListener('click',open);
  function enable() {
    if (loaded || location.hostname !== 'hydglobalservices.es') return;
    loaded = true;
    window[disabled] = false;
    window.dataLayer ||= [];
    function tag(){ window.dataLayer.push(arguments); }
    tag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    tag('js',new Date());
    tag('config',id,{page_location:location.origin+location.pathname,page_referrer:'',
      cookie_expires:duration,cookie_update:false,allow_google_signals:false,allow_ad_personalization_signals:false});
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id='+id;
    document.head.append(script);
    document.addEventListener('click',event=>{
      const a = event.target.closest('a[href]');
      if (!a || window[disabled]) return;
      const name = a.protocol==='tel:' && a.href!=='tel:112' ? 'click_telefono'
        : a.protocol==='mailto:' ? 'click_correo'
        : ['wa.me','api.whatsapp.com','web.whatsapp.com'].includes(a.hostname) ? 'click_whatsapp' : '';
      if (name) tag('event',name,{send_to:id});
    },true);
  }
  function stop() {
    window[disabled] = true;
    for (const pair of document.cookie.split(';')) {
      const name = pair.trim().split('=')[0];
      if (!['_ga','_ga_'+id.slice(2)].includes(name)) continue;
      for (const domain of ['', '; Domain=hydglobalservices.es'])
        document.cookie = name+'=; Max-Age=0; Path=/'+domain;
    }
    if (loaded) location.reload();
  }
  function choose(allow) {
    try { localStorage.setItem(key,JSON.stringify({allow,expires:Date.now()+duration*1000})); } catch {}
    panel.hidden = true;
    if (allow) enable(); else stop();
    change?.focus();
  }
  accept.onclick = () => choose(true);
  reject.onclick = () => choose(false);
  function sync() {
    const allow = preference();
    panel.hidden = allow !== null;
    if (allow) enable(); else stop();
  }
  window.addEventListener('storage',e=>{ if (!e.key || e.key===key) sync(); });
  sync();
})();
