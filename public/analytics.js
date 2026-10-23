(()=>{
 const key='shifen-cookie-preferences-v1',id='G-HXM22WWPKP';let effective=false,initialized=false,pageDenied=false;
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}').analytics===true;
 function command(){(window.dataLayer ||= []).push(arguments)}
 function apply(allow){effective=allow;window['ga-disable-'+id]=!allow;command('consent','update',{analytics_storage:allow?'granted':'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  if(!allow){for(const part of document.cookie.split(';')){const name=part.trim().split('=')[0];if(!/^_ga(?:_|$)|^_gid$|^_gat/.test(name))continue;for(const domain of ['',location.hostname,'.'+location.hostname])document.cookie=name+'=; Max-Age=0; path=/; SameSite=Lax'+(domain?'; domain='+domain:'');}return}
  if(initialized)return;initialized=true;window.gtag=command;command('js',new Date());command('config',id,{anonymize_ip:true});const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+id;document.head.appendChild(s);
 }
 const value=allow=>JSON.stringify({analytics:allow,preferences:false,marketing:false});
 function refuse(){try{const denied=value(false);localStorage.setItem(key,denied);if(localStorage.getItem(key)===denied)return true}catch{}try{localStorage.removeItem(key);if(localStorage.getItem(key)===null)return true}catch{}return false}
 window.shifenAnalytics={get:()=>effective,set:allow=>{pageDenied=true;apply(false);try{localStorage.getItem(key);const stored=value(allow);localStorage.setItem(key,stored);if(localStorage.getItem(key)!==stored)throw Error('Unconfirmed choice');if(allow){pageDenied=false;apply(true)}return{saved:true,effective,sharedOff:!allow}}catch{apply(false);const sharedOff=refuse();return{saved:!allow&&sharedOff,effective:false,sharedOff}}}};
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null){try{apply(!pageDenied&&read())}catch{apply(false)}window.dispatchEvent(new Event('shifen-analytics-change'))}});
 try{apply(read())}catch{apply(false)}
})();
