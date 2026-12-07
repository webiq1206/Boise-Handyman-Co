import Script from 'next/script';
import { afterFirstInteraction } from '@/lib/deferredThirdParty';

const CLARITY_PROJECT_ID = 'y2aeap6n0p';

/**
 * Microsoft Clarity. Requires affirmative analytics consent (default denied)
 * and honors Global Privacy Control, navigator.webdriver, and QA suppression.
 * Once consented, the stub queues calls and clarity.ms is requested only on
 * the first interaction or 5 seconds after load (lib/deferredThirdParty.ts).
 * Form fields are already masked by the beforeInteractive clarity-form-mask
 * script in app/layout.tsx.
 */
export function MicrosoftClarity() {
  // Production-only: keep dev sessions out of Clarity heatmaps/recordings.
  if (process.env.NODE_ENV !== 'production') return null;
  if (!CLARITY_PROJECT_ID) return null;
  return (
    <Script
      id="clarity-script"
      strategy="afterInteractive"
      dangerouslySetInnerHTML={{
        __html: `(function(c,l,a,r,i,t,y){
            var armed=false;
            function allowed(){
              if(typeof navigator!=='undefined'&&(navigator.webdriver===true||navigator.globalPrivacyControl===true))return false;
              try{if(c.sessionStorage&&c.sessionStorage.getItem('p5_analytics_disabled')==='1')return false;}catch(err){}
              var p=c.p5Consent;
              return !!(p&&p.ad_storage==='granted'&&p.ad_user_data==='granted'&&p.analytics_storage==='granted');
            }
            function syncClarity(){
              if(!allowed()){
                if(typeof c[a]==='function'){try{c[a]('consent',false);}catch(err){}}
                return;
              }
              if(armed){
                if(typeof c[a]==='function'){try{c[a]('consent',true);}catch(err){}}
                return;
              }
              armed=true;
              c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
              ${afterFirstInteraction('if(!allowed())return;t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i+"?ref=bwt";y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);')}
            }
            if(c.addEventListener)c.addEventListener('p5:consent',syncClarity);
            syncClarity();
        })(window, document, "clarity", "script", "${CLARITY_PROJECT_ID}");`,
      }}
    />
  );
}
