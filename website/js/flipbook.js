(function () {
  "use strict";
  var words = {
    en: ["Previous", "Next", "Page", "Go", "Full screen", "Open this page", "Loading…", "The issue could not load. Please reload.", "Use the arrows or swipe to turn the page."],
    zh: ["上一页", "下一页", "页码", "跳转", "全屏", "放大当前页", "正在加载…", "刊物暂时加载失败，请刷新重试。", "点箭头或左右滑动翻页。"],
    ja: ["前へ", "次へ", "ページ", "移動", "全画面", "このページを拡大", "読み込み中…", "読み込めませんでした。再読み込みしてください。", "矢印またはスワイプでページをめくります。"],
    ko: ["이전", "다음", "페이지", "이동", "전체 화면", "현재 페이지 확대", "불러오는 중…", "불러오지 못했습니다. 새로고침해 주세요.", "화살표나 스와이프로 페이지를 넘기세요."],
  };
  var language = window.PerspectivesI18N && window.PerspectivesI18N.current || "en";
  var w = words[language] || words.en;
  document.documentElement.lang = language;
  ["previous", "next", "page-label", "go", "fullscreen", "large", "message"].forEach(function (id, i) {
    document.getElementById(id).textContent = w[i];
  });
  var query = new URLSearchParams(location.search);
  var issue = query.get("issue") || "2";
  // Issue 1 originally links to its contents and individual works.
  if (issue === "1") { location.replace("article.html?issue=1&lang=" + language); return; }
  var message = document.getElementById("message");
  if (!/^\d{1,3}$/.test(issue)) { message.textContent = w[7]; return; }
  var base = "content/collections/issue" + issue + "/";
  var pageInput = document.getElementById("page");
  var previous = document.getElementById("previous");
  var next = document.getElementById("next");
  var book = document.getElementById("book");
  var flip, pages, manifest;

  function nearby(index) {
    for (var i = Math.max(0, index - 3); i < Math.min(pages.length, index + 6); i++) {
      var img = pages[i].querySelector("img");
      if (!img.getAttribute("src")) img.src = manifest.pages[i];
    }
    pageInput.value = index + 1;
    book.dataset.single = flip.getOrientation() === "landscape"
      ? (index === 0 ? "first" : index === pages.length - 1 ? "last" : "") : "";
    previous.disabled = index === 0;
    next.disabled = index >= pages.length - (flip.getOrientation() === "landscape" ? 2 : 1);
    var large = document.getElementById("large");
    large.href = manifest.pages[index];
    large.hidden = false;
    history.replaceState(null, "", "?issue=" + issue + "&lang=" + language + "&page=" + (index + 1));
  }
  function move(direction) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (direction > 0) flip.turnToNextPage(); else flip.turnToPrevPage();
    } else if (direction > 0) flip.flipNext(); else flip.flipPrev();
  }

  fetch(base + "manifest.json", { cache: "no-cache" }).then(function (r) {
    if (!r.ok) throw new Error("manifest");
    return r.json();
  }).then(function (data) {
    manifest = data;
    if (!Array.isArray(data.pages) || !data.pages.length || !window.St) throw new Error("pages");
    document.title = language === "zh" ? "Perspectives · 第" + issue + "期作品选集" : "Perspectives · Issue " + issue + " website collection";
    document.getElementById("reader-title").textContent = document.title;
    pageInput.max = data.pages.length;
    document.getElementById("total").textContent = "/ " + data.pages.length;
    var download = document.getElementById("download");
    download.href = base + data.pdf;
    download.textContent = language === "zh" ? "下载选集" : "Download collection";
    download.setAttribute("download", "Perspectives_Issue" + issue + "_website_collection.pdf");
    document.querySelector(".toolbar").setAttribute("aria-label", language === "zh" ? "阅读控制" : "Reading controls");
    book.setAttribute("aria-label", language === "zh" ? "原刊作品选集页面" : "Original-layout collection pages");
    download.hidden = false;
    pages = data.pages.map(function (_, index) {
      var page = document.createElement("div");
      page.className = "book-page";
      var img = document.createElement("img");
      img.alt = (language === "zh" ? "原刊第" + data.originalPages[index] + "页" : "Original issue, page " + data.originalPages[index]);
      img.decoding = "async";
      img.addEventListener("error", function () { message.textContent = w[7]; });
      page.appendChild(img);
      book.appendChild(page);
      return page;
    });
    flip = new St.PageFlip(book, {
      width: 420, height: 594, size: "stretch", minWidth: 240, maxWidth: 620,
      minHeight: 340, maxHeight: Math.max(340, Math.min(876, window.innerHeight - 160)), showCover: true, usePortrait: true,
      maxShadowOpacity: .25, flippingTime: 450, mobileScrollSupport: false,
      autoSize: true,
    });
    flip.on("init", function () {
      var start = Math.max(0, Math.min(pages.length - 1, (Number(query.get("page")) || 1) - 1));
      flip.turnToPage(start);
      nearby(flip.getCurrentPageIndex());
      message.textContent = w[8];
    });
    flip.on("flip", function (event) { nearby(event.data); });
    flip.on("changeOrientation", function () { nearby(flip.getCurrentPageIndex()); });
    flip.loadFromHTML(pages);
    previous.addEventListener("click", function () { move(-1); });
    next.addEventListener("click", function () { move(1); });
    document.getElementById("jump").addEventListener("submit", function (event) {
      event.preventDefault();
      flip.turnToPage(Math.max(0, Math.min(pages.length - 1, Number(pageInput.value) - 1)));
    });
    book.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault(); move(event.key === "ArrowRight" ? 1 : -1);
      }
    });
  }).catch(function () { message.textContent = w[7]; });
  document.getElementById("fullscreen").addEventListener("click", function () {
    var reader = document.getElementById("reader");
    if (document.fullscreenElement) document.exitFullscreen();
    else if (reader.requestFullscreen) reader.requestFullscreen().catch(function () { window.open(location.href, "_blank", "noopener"); });
    else window.open(location.href, "_blank", "noopener");
  });
})();
