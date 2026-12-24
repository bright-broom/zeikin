/* 契約先のサイトに置いた枠の中で動く。中身の高さだけを外に知らせる（入力した金額は送らない） */
(function () {
  var root = document.querySelector('.embed');
  if (!root) return;
  // 試用の最終日（日本時間）を過ぎたら中身を消す。高さが届かないので、外側（embed.js）が枠ごと隠す
  var until = root.getAttribute('data-until');
  if (until && new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10) > until) {
    root.remove();
    return;
  }
  if (window.parent === window) return;
  var targetOrigin = '*';
  try {
    if (document.referrer) {
      var ref = new URL(document.referrer);
      if (ref.protocol === 'https:' || ref.protocol === 'http:') targetOrigin = ref.origin;
    }
  } catch (e) {
    targetOrigin = '*';
  }
  var last = 0;
  var send = function () {
    var h = root.getBoundingClientRect().height;
    if (Math.abs(h - last) < 1) return;
    last = h;
    window.parent.postMessage({ zeikinHeight: h }, targetOrigin);
  };
  new ResizeObserver(send).observe(root);
  send();
})();
