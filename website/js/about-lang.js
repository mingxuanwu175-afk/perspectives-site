(function () {
  "use strict";

  var global = window;
  var root = document.documentElement;
  var page = root.getAttribute("data-page-lang");
  if (page !== "en" && page !== "zh") return;

  // 每个双语页面把自己的目标文件名写在 <html data-lang-zh="…" data-lang-en="…"> 上。
  // 没写的页面（about.html / about-zh.html）回落到原来那一对，行为保持不变。
  var zhFile = root.getAttribute("data-lang-zh") || "about-zh.html";
  var enFile = root.getAttribute("data-lang-en") || "about.html";

  function go(file) {
    var here = global.location.pathname.split("/").pop();
    if (here === file) return;
    global.location.replace(file + global.location.search + global.location.hash);
  }

  // Switching to Chinese from the English edition opens the Chinese page, and
  // switching to any other language from the Chinese edition returns to it.
  document.addEventListener("languagechange", function (event) {
    var lang = event && event.detail && event.detail.lang;
    if (!lang) return;
    if (page === "en" && lang === "zh") go(zhFile);
    else if (page === "zh" && lang !== "zh") go(enFile);
  });

  // A returning visitor whose saved language is Chinese should land on the
  // Chinese edition even when the English page was opened directly.
  if (page === "en" && root.lang === "zh") go(zhFile);
  else if (page === "zh" && root.lang !== "zh") go(enFile);
})(window);
