/*
 * 計測と広告の初期化（CSP で inline script を禁止しているため、自前ドメインの外部ファイルにしている）。
 *   data-ga4 : GA4 の測定 ID。gtag('config') を呼ばないと gtag.js を読んでも計測されない
 *   data-ads : "1" のとき、ページ内の AdSense 明示スロット（ins.adsbygoogle）を埋める
 * PR リンク（rel に sponsored を含む a）のクリックを affiliate_click、画面に入ったことを affiliate_view、
 * 計算機を使ったことを calculator_use として GA4 に送る（クリック率 ＝ affiliate_click ÷ affiliate_view）。
 * AI の回答から来た人は ai_referral（ai_source に ChatGPT などの名前）として送る。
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

    // AI の回答から来た人。参照元の名前か、ChatGPT などが付ける utm_source で見分ける。質問の内容は分からない
    var AI = {
      'chatgpt.com': 'chatgpt', 'chat.openai.com': 'chatgpt', openai: 'chatgpt',
      'perplexity.ai': 'perplexity', perplexity: 'perplexity',
      'claude.ai': 'claude', 'gemini.google.com': 'gemini', 'copilot.microsoft.com': 'copilot', 'copilot.com': 'copilot',
      'felo.ai': 'felo', 'genspark.ai': 'genspark', 'grok.com': 'grok', 'chat.mistral.ai': 'mistral', 'chat.deepseek.com': 'deepseek',
    };
    var from = '';
    try {
      from = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : '';
    } catch (e) {
      from = '';
    }
    var tagged = (new URLSearchParams(window.location.search).get('utm_source') || '').toLowerCase().replace(/^www\./, '');
    var ai = (AI.hasOwnProperty(from) && AI[from]) || (AI.hasOwnProperty(tagged) && AI[tagged]);
    if (ai) gtag('event', 'ai_referral', { ai_source: ai, page_path: window.location.pathname });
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

  function details(link) {
    var host = '';
    try {
      host = new URL(link.href).hostname;
    } catch (e) {
      host = '';
    }
    // 楽天のリンクは a タグに属性を足せないため、外側の要素に付いている
    var tagged = (link.closest && link.closest('[data-offer]')) || link;
    return {
      offer_id: tagged.getAttribute('data-offer') || host,
      offer_genre: tagged.getAttribute('data-genre') || 'unknown',
      placement: tagged.getAttribute('data-placement') || 'unknown',
      page_path: window.location.pathname,
    };
  }

  // クリック率の分母。PR リンクが画面に半分以上入ったら、同じ枠の同じ案件につき 1回だけ数える
  if (ga4 && 'IntersectionObserver' in window) {
    var seen = {};
    var watched = typeof WeakSet === 'function' ? new WeakSet() : null;
    var viewer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          viewer.unobserve(entry.target);
          var d = details(entry.target);
          var id = d.placement + ':' + d.offer_id;
          if (seen[id]) return;
          seen[id] = true;
          gtag('event', 'affiliate_view', d);
        });
      },
      { threshold: 0.5 },
    );
    var watch = function () {
      Array.prototype.forEach.call(document.querySelectorAll('a[rel~="sponsored"]'), function (link) {
        if (!watched || watched.has(link)) return;
        watched.add(link);
        viewer.observe(link);
      });
    };
    watch();
    // 計算機が描き直した枠も数えられるよう、中身が変わったら見直す
    var timer = 0;
    var root = document.getElementById('root');
    if (root && 'MutationObserver' in window) {
      new MutationObserver(function () {
        clearTimeout(timer);
        timer = setTimeout(watch, 500);
      }).observe(root, { childList: true, subtree: true });
    }
  }

  // 計算機を使ったかどうか。ページごとに 1回だけ、どの部分を使ったかを送る。入れた金額や条件は送らない
  if (ga4) {
    var used = {};
    var onUse = function (event) {
      var target = event.target;
      if (!target || !target.closest || target.closest('a')) return;
      var area = target.closest('.conditions, .panel, .curve');
      if (!area) return;
      var title = area.getAttribute('aria-labelledby');
      var name = title ? title.replace('-title', '') : 'conditions';
      if (used[name]) return;
      used[name] = true;
      gtag('event', 'calculator_use', { area: name, page_path: window.location.pathname });
    };
    document.addEventListener('input', onUse, true);
    document.addEventListener('pointerdown', onUse, true);
  }

  document.addEventListener(
    'click',
    function (event) {
      var target = event.target;
      var link = target && target.closest ? target.closest('a[rel~="sponsored"]') : null;
      if (!link) return;
      var d = details(link);
      d.link_domain = link.hostname || '';
      d.link_text = (link.textContent || '').trim().slice(0, 60);
      d.transport_type = 'beacon';
      gtag('event', 'affiliate_click', d);
    },
    true,
  );
})();
