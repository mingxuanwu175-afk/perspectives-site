// "Show our email address". The page does not contain the address: the browser does a small piece of work
// (about a second) and the server then gives it. See api/mail.js.
(function () {
  var SAY = {
    en: ["Show our email address", "Checking…", "That did not work. Click to try again."],
    zh: ["点击显示邮箱", "正在验证……", "没成功，点这里再试一次"],
    ja: ["メールアドレスを表示", "確認しています…", "うまくいきませんでした。もう一度お試しください"],
    ko: ["이메일 주소 보기", "확인하는 중…", "실패했습니다. 다시 눌러 주세요"]
  };
  var all = document.querySelectorAll("[data-mail]"), state = 0;
  function show() { var s = SAY[(document.documentElement.lang || "en").slice(0, 2)] || SAY.en; all.forEach(function (b) { b.textContent = s[state]; b.disabled = state === 1; }); }
  async function work(q) {
    var enc = new TextEncoder(), head = q.t + "." + q.salt + ".";
    for (var from = 0; ; from += 256) {
      var part = await Promise.all(Array.from({ length: 256 }, function (_, i) { return crypto.subtle.digest("SHA-256", enc.encode(head + (from + i))); }));
      for (var i = 0; i < 256; i += 1) if (new DataView(part[i]).getUint32(0) >>> (32 - q.bits) === 0) return from + i;
    }
  }
  async function ask() {
    if (state === 1) return;
    state = 1; show();
    try {
      var q = await (await fetch("/api/mail", { cache: "no-store" })).json();
      var r = await fetch("/api/mail", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ t: q.t, salt: q.salt, sig: q.sig, x: await work(q) }) });
      if (!r.ok) throw new Error(r.status);
      var mail = (await r.json()).mail; watch.disconnect();
      all.forEach(function (b) { var a = document.createElement("a"); a.href = "mailto:" + mail; a.textContent = mail; if (b.dataset.look) a.className = b.dataset.look; b.replaceWith(a); });
    } catch (e) { state = 2; show(); }
  }
  var watch = new MutationObserver(show); watch.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  all.forEach(function (b) { b.addEventListener("click", ask); }); show();
})();
