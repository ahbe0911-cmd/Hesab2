(function(){
  async function apply(){
    const cap=globalThis.Capacitor;
    if(!cap||cap.getPlatform?.()!=='android')return;
    const bar=cap.Plugins?.StatusBar;
    if(!bar)return;
    try {
      await bar.setOverlaysWebView({overlay:false});
      await bar.setStyle({style:'DARK'}); // Style.Dark: white icons
      await bar.setBackgroundColor({color:'#163AA3'});
    } catch(error){console.warn('StatusBar configuration failed',error);}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply,{once:true});else apply();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)apply()});
})();
