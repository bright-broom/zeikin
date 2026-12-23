/*
 * 計測と広告の初期化（CSP で inline script を禁止しているため、自前ドメインの外部ファイルにしている）。
 *   data-ga4 : GA4 の測定 ID。gtag('config') を呼ばないと gtag.js を読んでも計測されない
 *   data-ads : "1" のとき、ページ内の AdSense 明示スロット（ins.adsbygoogle）を埋める
 * PR リンク（rel に sponsored を含む a）のクリックを GA4 の affiliate_click イベントとして送る。
 * パラメータは src/site/affiliates.ts の prLink が付ける data-offer・data-genre・data-placement（Looker Studio の集計軸）。
 */
(function () {
  var script = document.currentScript;
  var ga4 = script && script.getAttribute('data-ga4');
  var ads = script && script.getAttribute('data-ads') === '1';

  window.dataLayer = window.dataLayer || [];
  var gtag =
    window.gtag ||
    function () {
      window.dataLayer.push(arguments);
    };
  window.gtag = gtag;

  if (ga4) {
    // 計算の条件が URL に付いていても GA4 に送らない。流入元を見分けるための名前だけ残す
    var kept = [];
    new URLSearchParams(window.location.search).forEach(function (value, key) {
      if (/^(utm_\w+|gclid)$/.test(key)) kept.push(encodeURIComponent(key) + '=' + encodeURIComponent(value));
    });
    gtag('set', {
      page_location: window.location.origin + window.location.pathname + (kept.length ? '?' + kept.join('&') : ''),
    });
    gtag('js', new Date());
    gtag('config', ga4);
  }

  if (ads) {
    var slots = document.querySelectorAll('ins.adsbygoogle:not([data-adsbygoogle-status])');
    for (var i = 0; i < slots.length; i++) {
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch (e) {
        /* 広告が読めなくてもページは動かす */
      }
    }
  }

  document.addEventListener(
    'click',
    function (event) {
      var target = event.target;
      var link = target && target.closest ? target.closest('a[rel~="sponsored"]') : null;
      if (!link) return;
      var host = '';
      try {
        host = new URL(link.href).hostname;
      } catch (e) {
        host = '';
      }
      gtag('event', 'affiliate_click', {
        offer_id: link.getAttribute('data-offer') || host,
        offer_genre: link.getAttribute('data-genre') || 'unknown',
        placement: link.getAttribute('data-placement') || 'unknown',
        link_domain: host,
        link_text: (link.textContent || '').trim().slice(0, 60),
        page_path: window.location.pathname,
        transport_type: 'beacon',
      });
    },
    true,
  );
})();
