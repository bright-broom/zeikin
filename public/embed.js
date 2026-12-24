/*
 * 契約先のサイトに貼る1行のコード。このスクリプトを置いた場所に、計算機の枠（iframe）を作る。
 *   <script async src="https://zeikin.brightbroom.dpdns.org/embed.js" data-calc="番号/計算機"></script>
 * 高さは、枠の中（embed-frame.js）から届く値に合わせる。契約先のページの中身は読まない。
 */
(function () {
  var script = document.currentScript;
  var calc = script && script.getAttribute('data-calc');
  if (!calc || !/^[a-z0-9]+\/[a-z0-9-]+$/.test(calc)) return;
  var origin = new URL(script.src).origin;
  var frame = document.createElement('iframe');
  frame.src = origin + '/embed/' + calc + '/';
  frame.title = script.getAttribute('data-title') || '税金の計算機';
  frame.loading = 'lazy';
  frame.style.cssText = 'display:block;width:100%;height:760px;border:0';
  window.addEventListener('message', function (e) {
    if (e.origin !== origin || e.source !== frame.contentWindow) return;
    var h = e.data && e.data.zeikinHeight;
    if (typeof h === 'number' && h > 100 && h < 10000) frame.style.height = Math.ceil(h) + 'px';
  });
  script.parentNode.insertBefore(frame, script);
})();
