/* מונה פשוט לדף הקהילה (אושר על ידי אירן, 22.12.2026).
   סופר בנפרד: כניסות לדף (v-) ולחיצות על כפתורי ההצטרפות (j-), לפי מקור (?src=).
   בלי עוגיות, בלי אחסון בדפדפן, בלי מזהה אישי. נשלח רק שם המונה. השירות: abacus.jasoncameron.dev
   לחיצה על הכפתור אינה הצטרפות בפועל לקבוצה. */
(function () {
  'use strict';
  var NS = window.PLT_COUNTER_NS || 'plt-pashut-7k3q';
  var BASE = 'https://abacus.jasoncameron.dev/hit/' + NS + '/';
  var p = new URLSearchParams(location.search);
  var src = (p.get('src') || p.get('utm_source') || 'direct').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40) || 'direct';
  function hit(key) {
    try { fetch(BASE + key, { mode: 'cors', credentials: 'omit', cache: 'no-store', keepalive: true, referrerPolicy: 'no-referrer' }).catch(function () {}); } catch (e) {}
  }
  hit('v-all'); hit('v-' + src);
  document.querySelectorAll('.js-join').forEach(function (a) {
    a.addEventListener('click', function () { hit('j-all'); hit('j-' + src); });
  });
})();
