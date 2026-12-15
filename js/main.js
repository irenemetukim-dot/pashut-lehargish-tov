/* פשוט להרגיש טוב - התנהגות הדף */
(function () {
  'use strict';
  var CFG = window.SITE_CONFIG || {};
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- מקור התנועה (לדעת מאיפה הגיעו המצטרפות) ----------
     דוגמה: ...?src=story או ?utm_source=instagram  */
  var params = new URLSearchParams(location.search);
  var source = (params.get('src') || params.get('utm_source') || 'direct').slice(0, 40);

  /* ---------- מדידת לחיצות על כפתורי ההצטרפות ---------- */
  function track(loc) {
    var data = { location: loc, source: source };
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({ event: 'join_click' }, data));
    try { if (window.fbq) window.fbq('trackCustom', 'JoinCommunityClick', data); } catch (e) {}
    try { if (window.gtag) window.gtag('event', 'join_click', data); } catch (e) {}
  }

  /* ---------- הודעה קטנה ---------- */
  var toastEl = document.querySelector('.toast'), toastT;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, 3200);
  }

  /* ---------- כפתורי הצטרפות ---------- */
  var url = (CFG.whatsappGroupUrl || '').trim();
  var validUrl = /^https:\/\/(chat\.whatsapp\.com|wa\.me|api\.whatsapp\.com)\//.test(url);
  document.querySelectorAll('.js-join').forEach(function (a) {
    if (validUrl) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; }
    a.addEventListener('click', function (e) {
      track(a.getAttribute('data-loc') || 'unknown');
      if (!validUrl) {
        e.preventDefault();
        toast('קישור ההצטרפות לקבוצה יתווסף בקרוב');
      }
    });
  });

  /* ---------- כפתור צף בנייד: מופיע אחרי השער, נעלם ליד ההנעה האחרונה ---------- */
  var dock = document.querySelector('.dock');
  var heroCta = document.getElementById('hero-cta');
  var finalSec = document.getElementById('join');
  if (dock && heroCta && finalSec && 'IntersectionObserver' in window) {
    var pastHero = false, nearFinal = false;
    var upd = function () { dock.classList.toggle('is-on', pastHero && !nearFinal); };
    new IntersectionObserver(function (en) {
      en.forEach(function (x) { pastHero = !x.isIntersecting && x.boundingClientRect.top < 0; });
      upd();
    }).observe(heroCta);
    new IntersectionObserver(function (en) {
      en.forEach(function (x) { nearFinal = x.isIntersecting; });
      upd();
    }, { rootMargin: '0px 0px -10% 0px' }).observe(finalSec);
  }

  /* ---------- אנימציות גלילה עדינות ---------- */
  var rv = document.querySelectorAll('.rv');
  if (reduce || !('IntersectionObserver' in window)) {
    rv.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (x.isIntersecting) { x.target.classList.add('is-in'); io.unobserve(x.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rv.forEach(function (el) { io.observe(el); });
  }

  /* ---------- קרוסלה (מימין לשמאל, החלקה + חצים) ---------- */
  document.querySelectorAll('[data-car]').forEach(function (car) {
    var track_ = car.querySelector('.car__track');
    var prev = car.querySelector('.car__prev');
    var next = car.querySelector('.car__next');
    var bar = car.querySelector('.car__bar span');
    function step() {
      var c = track_.querySelector('.cover');
      if (!c) return track_.clientWidth * 0.8;
      var gap = parseFloat(getComputedStyle(track_).columnGap) || 16;
      return c.getBoundingClientRect().width + gap;
    }
    function max() { return Math.max(0, track_.scrollWidth - track_.clientWidth); }
    function pos() { return Math.abs(track_.scrollLeft); } // ב-RTL הערך שלילי בדפדפנים עדכניים
    function ui() {
      var m = max(), p = pos();
      prev.disabled = p <= 2;
      next.disabled = p >= m - 2;
      if (bar) {
        var vis = track_.clientWidth / track_.scrollWidth;
        bar.style.width = Math.min(100, (vis + (1 - vis) * (m ? p / m : 0)) * 100) + '%';
      }
    }
    var dir = getComputedStyle(track_).direction === 'rtl' ? -1 : 1;
    next.addEventListener('click', function () {
      track_.scrollBy({ left: dir * step(), behavior: reduce ? 'auto' : 'smooth' });
    });
    prev.addEventListener('click', function () {
      track_.scrollBy({ left: -dir * step(), behavior: reduce ? 'auto' : 'smooth' });
    });
    track_.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); next.click(); }
      if (e.key === 'ArrowRight') { e.preventDefault(); prev.click(); }
    });
    track_.addEventListener('scroll', ui, { passive: true });
    window.addEventListener('resize', ui);
    ui();
  });

  /* ---------- מדידה: נטענת רק אם הוגדרה, ורק אחרי הסכמה ---------- */
  var pixelId = (CFG.metaPixelId || '').trim();
  var gaId = (CFG.ga4MeasurementId || '').trim();
  if (pixelId || gaId) {
    var KEY = 'plt-consent';
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    var fresh = saved && (Date.now() - saved.t) < 365 * 864e5;
    var loadAll = function () {
      if (pixelId && /^\d{5,20}$/.test(pixelId)) {
        /* קוד הבסיס הרשמי של מטא */
        !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
        window.fbq('set', 'autoConfig', false, pixelId);
        window.fbq('init', pixelId);
        window.fbq('track', 'PageView');
      }
      if (gaId && /^G-[A-Z0-9]{4,}$/.test(gaId)) {
        var s = document.createElement('script');
        s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + gaId;
        document.head.appendChild(s);
        window.gtag = function () { window.dataLayer.push(arguments); };
        window.gtag('js', new Date());
        window.gtag('config', gaId, { anonymize_ip: true });
      }
    };
    if (fresh && saved.ok) { loadAll(); }
    else if (!fresh) {
      var cc = document.createElement('div');
      cc.className = 'cc'; cc.setAttribute('role', 'dialog'); cc.setAttribute('aria-label', 'הסכמה לעוגיות');
      cc.innerHTML = '<p>אני משתמשת בעוגיות כדי למדוד ביקורים ולחיצות באתר ולשפר אותו. לא נאסף שום פרט אישי שלך.</p>' +
        '<div class="cc__row"><button type="button" class="cc__ok">מאשרת</button><button type="button" class="cc__no">לא, תודה</button></div>';
      document.body.appendChild(cc);
      var done = function (ok) {
        try { localStorage.setItem(KEY, JSON.stringify({ ok: ok, t: Date.now() })); } catch (e) {}
        cc.remove();
        if (ok) loadAll();
      };
      cc.querySelector('.cc__ok').addEventListener('click', function () { done(true); });
      cc.querySelector('.cc__no').addEventListener('click', function () { done(false); });
    }
  }
})();
