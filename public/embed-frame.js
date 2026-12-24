/* 契約先のサイトに置いた枠の中で動く。中身の高さだけを外に知らせる（入力した金額は送らない） */
(function () {
  if (window.parent === window) return;
  var last = 0;
  var send = function () {
    var h = document.querySelector('.embed').getBoundingClientRect().height;
    if (Math.abs(h - last) < 1) return;
    last = h;
    window.parent.postMessage({ zeikinHeight: h }, '*');
  };
  new ResizeObserver(send).observe(document.querySelector('.embed'));
  send();
})();
