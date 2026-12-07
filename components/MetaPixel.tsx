import Script from 'next/script';
import { atWindowLoad } from '@/lib/deferredThirdParty';
import { handymanBrowserDataset } from '@/lib/metaDataset';

const META_PIXEL_ID = handymanBrowserDataset(process.env.NEXT_PUBLIC_META_PIXEL_ID);

/**
 * Meta (Facebook) Pixel.
 *
 * Requires affirmative advertising consent (default denied) and honors Global
 * Privacy Control, automated-browser detection (navigator.webdriver), and QA
 * suppression (sessionStorage.p5_analytics_disabled === '1'). When consented,
 * fbevents.js loads at the window load event with no interaction wait and no
 * timeout (owner decision B, 1 November 2026). If consent is withdrawn,
 * fbq('consent', 'revoke') is called immediately.
 *
 * No-op outside production, so local/dev traffic never pollutes the real dataset.
 */
export function MetaPixel() {
  if (process.env.NODE_ENV !== 'production') return null;
  if (!META_PIXEL_ID) return null;
  return (
    <Script id="meta-pixel" strategy="afterInteractive">
      {`(function(f,b,e,v){
var started=false;
function allowed(){
  if(typeof navigator!=='undefined'&&(navigator.webdriver===true||navigator.globalPrivacyControl===true))return false;
  try{if(f.sessionStorage&&f.sessionStorage.getItem('p5_analytics_disabled')==='1')return false;}catch(err){}
  var c=f.p5Consent;
  return !!(c&&c.ad_storage==='granted'&&c.ad_user_data==='granted'&&c.analytics_storage==='granted');
}
function syncMeta(){
  if(!allowed()){
    if(typeof f.fbq==='function'){try{f.fbq('consent','revoke');}catch(err){}}
    return;
  }
  if(started){
    if(typeof f.fbq==='function'){try{f.fbq('consent','grant');}catch(err){}}
    return;
  }
  started=true;
  var n,t,s;
  if(!f.fbq){
    n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};
    if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];
  }
  fbq('set','autoConfig',false,'${META_PIXEL_ID}');
  fbq('init','${META_PIXEL_ID}');
  fbq('track','PageView');
  ${atWindowLoad('t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s);')}
}
if(f.addEventListener)f.addEventListener('p5:consent',syncMeta);
syncMeta();
})(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');`}
    </Script>
  );
}
