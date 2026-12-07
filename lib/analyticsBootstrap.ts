/** Gate vendor loading by the actual browser host, consent, GPC, and QA suppression. */
export function googleTagBootstrap(options: {
  hostname: string;
  measurementId: string;
  adsId: string;
  phoneConversionLabel?: string;
  phoneNumber?: string;
}): string {
  const config = JSON.stringify(options).replace(/</g, '\\u003c');
  return `(function () {
  var config = ${config};
  var host = window.location.hostname.toLowerCase();
  if (host !== config.hostname && host !== 'www.' + config.hostname) return;
  if (navigator.webdriver === true) return;
  try { if (sessionStorage.getItem('p5_analytics_disabled') === '1') return; } catch (e) {}

  function clearAttribution() {
    try {
      sessionStorage.removeItem('p5_attribution_first_v1');
      sessionStorage.removeItem('p5_attribution_latest_v1');
    } catch (e) {}
  }

  function isConsented() {
    if (navigator.globalPrivacyControl === true) return false;
    if (navigator.webdriver === true) return false;
    try { if (sessionStorage.getItem('p5_analytics_disabled') === '1') return false; } catch (e) {}
    var consent = window.p5Consent;
    return !!(
      consent &&
      consent.ad_storage === 'granted' &&
      consent.ad_user_data === 'granted' &&
      consent.analytics_storage === 'granted'
    );
  }

  // Retain a privacy-bounded first and latest campaign touch for consented visitors.
  // This is acquisition metadata only, never a lead or a conversion event.
  function rememberCampaign() {
    try {
      if (!isConsented()) {
        clearAttribution();
        return;
      }
      var query = new URLSearchParams(window.location.search || '');
      var allowed = ['gclid', 'gbraid', 'wbraid', 'fbclid', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
      var touch = { landing_page: window.location.pathname || '/' };
      var hasCampaign = false;
      for (var i = 0; i < allowed.length; i++) {
        var key = allowed[i];
        var value = query.get(key);
        if (value && value.length <= 300 && /^[A-Za-z0-9._~:-]+$/.test(value)) {
          touch[key] = value;
          hasCampaign = true;
        }
      }
      var ref = document.referrer ? new URL(document.referrer) : null;
      if (ref && /^https?:$/.test(ref.protocol) && ref.hostname.replace(/^www[.]/, '') !== config.hostname) touch.referrer = ref.origin;
      var firstKey = 'p5_attribution_first_v1';
      var latestKey = 'p5_attribution_latest_v1';
      if (!sessionStorage.getItem(firstKey)) sessionStorage.setItem(firstKey, JSON.stringify(touch));
      if (hasCampaign || !sessionStorage.getItem(latestKey)) sessionStorage.setItem(latestKey, JSON.stringify(touch));
    } catch (e) { /* No storage or invalid campaign data must never block a form. */ }
  }

  function syncGoogleTag() {
    if (!isConsented()) {
      clearAttribution();
      if (typeof window.gtag === 'function') {
        window.gtag('consent', 'update', {
          ad_storage: 'denied',
          ad_user_data: 'denied',
          ad_personalization: 'denied',
          analytics_storage: 'denied'
        });
      }
      return;
    }
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'update', {
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted',
      analytics_storage: 'granted'
    });
    try { if (!sessionStorage.getItem('p5_entry_path')) sessionStorage.setItem('p5_entry_path', window.location.pathname); } catch (e) {}
    rememberCampaign();
    if (document.getElementById('p5-google-tag')) return;
    window.gtag('js', new Date());
    window.gtag('config', config.measurementId);
    window.gtag('config', config.adsId);
    if (config.phoneConversionLabel && config.phoneNumber) {
      window.gtag('config', config.adsId + '/' + config.phoneConversionLabel, { phone_conversion_number: config.phoneNumber });
    }
    var script = document.createElement('script');
    script.id = 'p5-google-tag';
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(config.measurementId);
    document.head.appendChild(script);
  }

  if (window.addEventListener) window.addEventListener('p5:consent', syncGoogleTag);
  syncGoogleTag();
})();`;
}
