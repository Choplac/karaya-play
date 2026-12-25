// Registers sw.js and shows one small line at the top of the page. Made by tools/offline.mjs.
(function () {
  if (!('serviceWorker' in navigator)) return;
  var zh = (navigator.language || '').toLowerCase().indexOf('zh') === 0;
  var line = null, timer = 0;
  function show(text, ms, tap) {
    if (!line) {
      line = document.createElement('div');
      line.style.cssText = 'position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:99999;padding:6px 14px;' +
        'border-radius:14px;background:rgba(20,22,34,.92);color:#8fe3a8;font:14px/1.3 sans-serif;white-space:nowrap;' +
        'border:1px solid #3a4a5a;max-width:94vw;overflow:hidden;text-overflow:ellipsis';
      document.body.appendChild(line);
    }
    line.textContent = text;
    line.style.display = 'block';
    line.style.cursor = tap ? 'pointer' : 'default';
    line.style.pointerEvents = tap ? 'auto' : 'none';
    line.onclick = tap || null;
    clearTimeout(timer);
    if (ms) timer = setTimeout(function () { line.style.display = 'none'; }, ms);
  }
  var hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('message', function (e) {
    var d = e.data;
    if (!d || d.karaya !== 'status') return;
    var off = navigator.onLine === false;
    show(zh ? (off ? '离线模式 · ' : '✓ 已存到本机，没有网络也能玩 · ') + '第 ' + d.build + ' 版'
            : (off ? 'Offline · ' : '✓ Saved for offline · ') + 'build ' + d.build, 5000);
  });
  navigator.serviceWorker.addEventListener('controllerchange', function () {
    // A newer build finished storing itself while an older one is on screen.
    if (hadController) show(zh ? '新版本已存好 · 点这里刷新' : 'New build stored · tap to reload', 0, function () { location.reload(); });
    hadController = true;
  });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
    // Ask for a newer build on every visit with internet; offline this fails quietly and the stored build plays.
    if (navigator.onLine !== false) reg.update().catch(function () {});
    return navigator.serviceWorker.ready;
  }).then(function (reg) {
    if (reg.active) reg.active.postMessage('status');
  }).catch(function () {
    show(zh ? '没能存到本机，离线玩不了' : 'Could not save for offline', 8000);
  });
})();
