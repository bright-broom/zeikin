/*
 * 契約先のサイトに貼る1行のコード。このスクリプトを置いた場所に、計算機の枠（iframe）を作る。
 *   <script async src="https://zeikin.brightbroom.dpdns.org/embed.js" data-calc="番号/計算機"></script>
 * 高さは、枠の中（embed-frame.js）から届く値に合わせる。契約先のページの中身は読まない。
 */
(function () {
  var script = document.currentScript;
  var calc = script && script.getAttribute('data-calc');
  if (!calc || !/^[a-z0-9]+\/[a-z0-9-]+$/.test(calc)) return;
  var parsed = new URL(script.src);
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return;
  var origin = parsed.origin;
  var alive = false;
  var frame = document.createElement('iframe');
  frame.src = origin + '/embed/' + calc + '/';
  frame.title = script.getAttribute('data-title') || '税金の計算機';
  frame.loading = 'lazy';
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox');
  frame.style.cssText = 'display:block;width:100%;height:760px;border:0';
  window.addEventListener('message', function (e) {
    if (e.origin !== origin || e.source !== frame.contentWindow) return;
    var h = e.data && e.data.zeikinHeight;
    if (typeof h !== 'number' || h <= 100 || h >= 10000) return;
    alive = true;
    frame.style.display = 'block';
    frame.style.height = Math.ceil(h) + 'px';
  });
  // 契約や試用が終わると高さが届かない。空の枠を残さずに隠す
  frame.addEventListener('load', function () {
    setTimeout(function () {
      if (!alive) frame.style.display = 'none';
    }, 3000);
  });
  script.parentNode.insertBefore(frame, script);
})();
