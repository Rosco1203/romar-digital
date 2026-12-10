/* RoMar Digital site events. No dependencies. Never blocks navigation.
 *
 * T1, Meta Pixel 984952230972026 event split (fires only if the page already loaded the pixel):
 *   office line tel:+15615686032 ............ Lead
 *   AI receptionist demo line +17542903402 .. DemoCall (custom), not Lead
 *   the six demo lines ...................... DemoCall (custom), not Lead
 *   https://buy.stripe.com/ checkout link ... CheckoutClick (custom), not Lead
 *   a "Book a call" control [data-book-call]  BookCallClick (custom), not Lead
 *   any demo-line tel: link ................. DemoLineClick (custom) with {line, phone}, in addition to
 *                                             DemoCall, and never Lead. A link can also carry
 *                                             data-demo-line="<line name>"; a tel: link with that
 *                                             attribute counts as a demo line unless it is the office line.
 *   Form success fires Lead in the page's own form script, once per successful submit.
 *
 * Google Ads (AW-18583509735) click conversions run only when this tag has data-google-ads="on"
 * (home pages and /get-started/), with the same conversion labels the home pages used before.
 *
 * T3: utm_source, utm_medium, utm_campaign, utm_content, utm_term, fbclid and the first landing
 * path + query are kept in sessionStorage for this tab. A visit with no UTMs or fbclid never
 * blanks a stored set. Forms read them with window.RoMarSource(). Nothing here is sent anywhere
 * except inside the visitor's own form submission.
 */
(function () {
  var me = document.currentScript;
  var ADS = !!(me && me.getAttribute('data-google-ads') === 'on');
  var AW = 'AW-18583509735/';
  var OFFICE = '+15615686032';
  var AI_LINE = '+17542903402'; /* RoMar AI receptionist line: a demo, so DemoCall, not Lead */
  var DEMO = ['+12089340280', '+17542540902', '+17869816843', '+17727580270', '+19549458223', '+17868402907'];
  var DEMO_NAMES = {
    '+17542903402': 'ai_receptionist_demo',
    '+12089340280': 'hvac_demo',
    '+17542540902': 'plumbing_demo',
    '+17869816843': 'home_improvement_demo',
    '+17727580270': 'electrical_demo',
    '+19549458223': 'auto_repair_demo',
    '+17868402907': 'salon_demo'
  };
  function demoLineClick(line, phone) {
    try { if (window.fbq) window.fbq('trackCustom', 'DemoLineClick', { line: line, phone: phone }); } catch (e) {}
  }

  function meta(standard, name) {
    try { if (window.fbq) { if (standard) window.fbq('track', name); else window.fbq('trackCustom', name); } } catch (e) {}
  }
  function ads(label) {
    if (!ADS) return;
    try { if (window.gtag) window.gtag('event', 'conversion', { send_to: AW + label }); } catch (e) {}
  }

  document.addEventListener('click', function (e) {
    try {
      var a = e.target && e.target.closest ? e.target.closest('[data-book-call], a[href^="tel:"], a[href^="https://buy.stripe.com/"]') : null;
      if (!a) return;
      if (a.hasAttribute('data-book-call')) { meta(false, 'BookCallClick'); return; }
      var h = a.getAttribute('href') || '';
      if (h.indexOf('tel:') === 0) {
        var n = h.slice(4).replace(/[^\d+]/g, '');
        if (n === OFFICE) { ads('z1YUCMzemLsdEOe1p51F'); meta(true, 'Lead'); return; }
        var isDemo = false;
        if (n === AI_LINE) { ads('z1YUCMzemLsdEOe1p51F'); meta(false, 'DemoCall'); isDemo = true; }
        else if (DEMO.indexOf(n) > -1) { ads('v2Z9CMnemLsdEOe1p51F'); meta(false, 'DemoCall'); isDemo = true; }
        else if (a.hasAttribute('data-demo-line')) { isDemo = true; }
        if (isDemo) demoLineClick(a.getAttribute('data-demo-line') || DEMO_NAMES[n] || 'demo_line', n);
      } else {
        ads('6lshCM_emLsdEOe1p51F'); meta(false, 'CheckoutClick');
      }
    } catch (err) {}
  });

  /* ---- T3 source capture ---- */
  var KEY = 'romar_source_v1';
  var FIELDS = [['utm_source', 100], ['utm_medium', 100], ['utm_campaign', 150], ['utm_content', 150], ['utm_term', 150], ['fbclid', 255]];
  function clip(v, n) { return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, '').slice(0, n); }
  function here() { return clip(location.pathname + location.search, 300); }
  function read() {
    try { var o = JSON.parse(window.sessionStorage.getItem(KEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; }
  }
  function write(o) { try { window.sessionStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  (function capture() {
    var stored = read(), fresh = {}, any = false, q = null;
    try { q = new URLSearchParams(location.search); } catch (e) { q = null; }
    if (q) {
      for (var i = 0; i < FIELDS.length; i++) {
        var v = q.get(FIELDS[i][0]);
        if (v) { fresh[FIELDS[i][0]] = clip(v, FIELDS[i][1]); any = true; }
      }
    }
    if (any) { fresh.landing_path = here(); write(fresh); }       /* a new ad click replaces the set */
    else if (!stored.landing_path) { stored.landing_path = here(); write(stored); }
  })();
  window.RoMarSource = function () {
    var s = read(), out = {};
    for (var i = 0; i < FIELDS.length; i++) out[FIELDS[i][0]] = s[FIELDS[i][0]] || '';
    out.landing_path = s.landing_path || here();
    return out;
  };
})();
