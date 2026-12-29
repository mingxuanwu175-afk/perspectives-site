/* Perspectives: published articles on the public pages.
 *
 *   index.html   <div id="ar-home">  featured carousel (Steam store layout), then after nature.com a row of cards with the current issue and the latest list
 *   article.html <div id="ar-list">  every published article, newest first, filter by type and issue
 *   read.html    <div id="ar-read">  one article: details, PDF reader, download
 *
 * Layout follows nature.com (lead story, dated list); the lead slot rotates through the featured articles.
 * Reads the articles table with the public key; row level security only returns
 * published rows. PDFs and covers are public files in the "articles" bucket.
 * Featured articles and their order are set by editors in manage.html.
 */
(function () {
  "use strict";

  // resolved by lang.js: direct Supabase on a static host, /sb on our own domain
  var API = window.PerspectivesEnv.supabaseUrl;
  var KEY = "sb_publishable_zrfDWNTiHJSEdaK4lxlo3Q_3vz08ZR_"; // public by design
  var I18N = window.PerspectivesI18N;
  var LOCALES = { en: "en-GB", zh: "zh-CN", ja: "ja-JP", ko: "ko-KR" };
  // Whole issues online, shown at read.html?flip=N. Issue 2 is our own page-flip
  // edition (selected works, original page references, bilingual text), so it is
  // listed here. Every other issue is read straight from its PDF, which editors
  // upload in manage.html → Issues (issues/issue-<n>.pdf in the public
  // "articles" bucket). Add nothing here to publish a new issue.
  var FLIPBOOKS = {
    2: { url: "flipbook.html?issue=2", cover: "img/issue2-cover.jpg" }
  };
  var ISSUE_DIR = "issues";
  var ISSUE_PDFS = {}; // issue number → public PDF url, filled by loadIssuePdfs()
  function issuePdfUrl(n) {
    return API + "/storage/v1/object/public/articles/" + ISSUE_DIR + "/issue-" + n + ".pdf";
  }
  // Which issues have a PDF cannot be asked of the storage list endpoint: to
  // anyone who is not an editor it answers [] (the rows are filtered by row
  // level security), which is why an uploaded issue used to stay invisible.
  // So the public page asks for the file itself: a HEAD on
  // issues/issue-<n>.pdf is 200 when that issue exists and 400 when it does not.
  var ISSUE_GONE = {};
  function probeIssue(n) {
    n = parseInt(n, 10);
    if (!n) return Promise.resolve(false);
    if (ISSUE_PDFS[n]) return Promise.resolve(true);
    if (ISSUE_GONE[n]) return Promise.resolve(false);
    return fetch(issuePdfUrl(n), { method: "HEAD", cache: "no-store" }).then(function (r) {
      if (r.ok) { ISSUE_PDFS[n] = issuePdfUrl(n); return true; }
      ISSUE_GONE[n] = true;
      return false;
    }, function () { ISSUE_GONE[n] = true; return false; });
  }
  // Every candidate is checked at once, so a page pays one round trip instead
  // of one per issue; the numbers come from the articles the page already has.
  function loadIssuePdfs(nos) {
    var list = [];
    (nos || []).forEach(function (n) {
      n = parseInt(n, 10);
      if (n > 0 && list.indexOf(n) < 0) list.push(n);
    });
    return Promise.all(list.map(probeIssue)).then(function () { return ISSUE_PDFS; });
  }
  // The numbers worth checking: those the articles mention, plus the empty ones
  // below the newest and one past it, so an issue whose PDF was uploaded before
  // its articles were published still gets its button.
  function issueCandidates(articles) {
    var nos = [];
    (articles || []).forEach(function (a) {
      var n = parseInt(a.issue, 10);
      if (n > 0 && nos.indexOf(n) < 0) nos.push(n);
    });
    var max = nos.length ? Math.max.apply(null, nos) : 0;
    for (var n = 1; n <= max + 1; n++) if (nos.indexOf(n) < 0) nos.push(n);
    return nos;
  }
  function hasOnline(n) { return !!(ISSUE_PDFS[n] || FLIPBOOKS[n]); }
  function onlineCover(n) { return (FLIPBOOKS[n] && FLIPBOOKS[n].cover) || ""; }
  // Every issue that can be read online, newest first.
  function onlineNos() {
    return Object.keys(ISSUE_PDFS).map(Number).concat(Object.keys(FLIPBOOKS).map(Number))
      .filter(function (n, i, arr) { return n && arr.indexOf(n) === i && hasOnline(n); })
      .sort(function (x, y) { return y - x; });
  }
  function flipHref(n) { return "read.html?flip=" + n; }

  var FIELDS = "id,title,author_name,kind,issue,standfirst,content,cover_path,pdf_path,page_paths,featured,featured_rank,published_at";
  var Editions = window.PerspectivesEditions;

  var WORDS = {
    en: {
      "ar.search": "Search", "ar.searchHint": "Title, author or words",
      "ar.secWriting": "Writing", "ar.secVisual": "Art & Photography", "ar.issues": "Issues", "ar.nArticles": "{n} pieces", "ar.stripText": "Students write, students read. Send us your writing, art or photos: every submission gets a reply.", "ar.submit": "Submit your work", "ar.joinTeam": "Join the team",
      "ar.flip": "Read the issue", "ar.flipTitle": "Issue {n}: read online", "ar.flipNote": "Turn the pages with the arrows, or swipe on a phone.", "ar.flipOpen": "Open full screen", "ar.contents": "Contents", "ar.currentIssue": "Current issue",
      "ar.flipPdfNote": "One page at a time. Use the arrows, or the left and right arrow keys",
      "ar.featured": "Featured", "ar.prev": "Previous", "ar.next": "Next",
      "ar.articles": "Articles", "ar.latest": "Latest articles", "ar.all": "All articles",
      "ar.type": "Type", "ar.issue": "Issue", "ar.any": "All", "ar.issueN": "Issue {n}",
      "ar.none": "No articles yet.", "ar.noMatch": "No articles match.",
      "ar.error": "The articles could not be loaded. Try again later.", "ar.missing": "This article is not available.",
      "ar.published": "Published {date}", "ar.by": "By {name}",
      "ar.open": "Open PDF", "ar.download": "Download PDF", "ar.pdfHint": "If the PDF does not show here, open it in a new tab.",
      "k.writing": "Writing", "k.art": "Art", "k.photo": "Photography", "k.other": "Other"
    },
    zh: {
      "ar.search": "搜索", "ar.searchHint": "标题、作者或关键词",
      "ar.secWriting": "文字", "ar.secVisual": "绘画与摄影", "ar.issues": "往期", "ar.nArticles": "{n} 篇", "ar.stripText": "学生写，学生读。文章、画、摄影都可以投给我们，每一篇都会回复。", "ar.submit": "投稿", "ar.joinTeam": "加入我们",
      "ar.flip": "翻页阅读", "ar.flipTitle": "第 {n} 期 在线翻页阅读", "ar.flipNote": "点两侧箭头翻页，手机上左右滑动。", "ar.flipOpen": "全屏打开", "ar.contents": "目录", "ar.currentIssue": "本期",
      "ar.flipPdfNote": "一次一页。点箭头翻页，也可以用键盘左右方向键",
      "ar.featured": "精选", "ar.prev": "上一篇", "ar.next": "下一篇",
      "ar.articles": "文章", "ar.latest": "最新文章", "ar.all": "全部文章",
      "ar.type": "类型", "ar.issue": "期号", "ar.any": "全部", "ar.issueN": "第 {n} 期",
      "ar.none": "还没有文章。", "ar.noMatch": "没有符合条件的文章。",
      "ar.error": "文章加载失败，请稍后再试。", "ar.missing": "这篇文章不存在或已下线。",
      "ar.published": "发表于 {date}", "ar.by": "作者：{name}",
      "ar.open": "打开 PDF", "ar.download": "下载 PDF", "ar.pdfHint": "如果这里显示不出 PDF，请在新标签页打开。",
      "k.writing": "文章", "k.art": "绘画", "k.photo": "摄影", "k.other": "其他"
    },
    ja: {
      "ar.search": "検索", "ar.searchHint": "題名・作者・言葉",
      "ar.secWriting": "文章", "ar.secVisual": "絵と写真", "ar.issues": "バックナンバー", "ar.nArticles": "{n}本", "ar.stripText": "学生が書き、学生が読む。文章・絵・写真を送ってください。すべての投稿に返事します。", "ar.submit": "投稿する", "ar.joinTeam": "チームに参加",
      "ar.flip": "ページをめくって読む", "ar.flipTitle": "第{n}号 オンラインで読む", "ar.flipNote": "矢印でページをめくります。スマホではスワイプしてください。", "ar.flipOpen": "全画面で開く", "ar.contents": "目次", "ar.currentIssue": "最新号",
      "ar.flipPdfNote": "1ページずつ表示します。矢印ボタンか左右キーでめくれます",
      "ar.featured": "注目の記事", "ar.prev": "前へ", "ar.next": "次へ",
      "ar.articles": "記事", "ar.latest": "最新の記事", "ar.all": "すべての記事",
      "ar.type": "種類", "ar.issue": "号", "ar.any": "すべて", "ar.issueN": "第{n}号",
      "ar.none": "まだ記事はありません。", "ar.noMatch": "該当する記事はありません。",
      "ar.error": "記事を読み込めませんでした。しばらくしてからもう一度お試しください。", "ar.missing": "この記事は公開されていません。",
      "ar.published": "{date} 公開", "ar.by": "{name}",
      "ar.open": "PDFを開く", "ar.download": "PDFをダウンロード", "ar.pdfHint": "ここにPDFが表示されない場合は、新しいタブで開いてください。",
      "k.writing": "文章", "k.art": "アート", "k.photo": "写真", "k.other": "その他"
    },
    ko: {
      "ar.search": "검색", "ar.searchHint": "제목, 작가 또는 단어",
      "ar.secWriting": "글", "ar.secVisual": "그림과 사진", "ar.issues": "지난 호", "ar.nArticles": "{n}편", "ar.stripText": "학생이 쓰고 학생이 읽습니다. 글, 그림, 사진을 보내 주세요. 모든 투고에 답합니다.", "ar.submit": "투고하기", "ar.joinTeam": "팀 합류",
      "ar.flip": "넘겨 보기", "ar.flipTitle": "제{n}호 온라인으로 읽기", "ar.flipNote": "화살표로 페이지를 넘기세요. 휴대폰에서는 밀어서 넘깁니다.", "ar.flipOpen": "전체 화면으로 열기", "ar.contents": "목차", "ar.currentIssue": "이번 호",
      "ar.flipPdfNote": "한 번에 한 페이지입니다. 화살표 버튼이나 좌우 방향키로 넘기세요",
      "ar.featured": "추천 기사", "ar.prev": "이전", "ar.next": "다음",
      "ar.articles": "기사", "ar.latest": "최신 기사", "ar.all": "전체 기사",
      "ar.type": "종류", "ar.issue": "호", "ar.any": "전체", "ar.issueN": "제{n}호",
      "ar.none": "아직 기사가 없습니다.", "ar.noMatch": "해당하는 기사가 없습니다.",
      "ar.error": "기사를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.", "ar.missing": "이 기사는 공개되어 있지 않습니다.",
      "ar.published": "{date} 게재", "ar.by": "{name}",
      "ar.open": "PDF 열기", "ar.download": "PDF 다운로드", "ar.pdfHint": "여기에 PDF가 보이지 않으면 새 탭에서 여세요.",
      "k.writing": "글", "k.art": "그림", "k.photo": "사진", "k.other": "기타"
    }
  };

  if (I18N && I18N.translations) {
    Object.keys(WORDS).forEach(function (lang) {
      var dict = I18N.translations[lang] || (I18N.translations[lang] = {});
      Object.keys(WORDS[lang]).forEach(function (k) { if (!(k in dict)) dict[k] = WORDS[lang][k]; });
    });
  }
  function lang() { return (I18N && I18N.current) || "en"; }
  function t(key, vars) {
    var all = (I18N && I18N.translations) || WORDS;
    var text = ((all[lang()] || {})[key]) || WORDS.en[key] || key;
    return vars ? text.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; }) : text;
  }
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === "text") n.textContent = v;
      else if (k === "on") Object.keys(v).forEach(function (e) { n.addEventListener(e, v[e]); });
      else n.setAttribute(k, v === true ? "" : v);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }
  function day(iso) {
    return iso ? new Date(iso).toLocaleDateString(LOCALES[lang()] || "en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";
  }
  function file(path, download) {
    if (!path) return "";
    if (Editions && Editions.asset(path)) return Editions.asset(path);
    var u = API + "/storage/v1/object/public/articles/" + path.split("/").map(encodeURIComponent).join("/");
    return download ? u + "?download=" + encodeURIComponent(download) : u;
  }
  function href(a) { return "read.html?id=" + encodeURIComponent(a.id); }
  var liveLibrary;
  function get(query) {
    if (!liveLibrary) liveLibrary = fetch(API + "/rest/v1/articles?select=" + FIELDS + "&status=eq.published", {
      headers: { apikey: KEY, Authorization: "Bearer " + KEY }
    }).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); }).catch(function () { return null; });
    if (!Editions) return liveLibrary;
    return Editions.load().then(function (saved) {
      return liveLibrary.then(function (rows) {
        return Editions.merge(rows || saved, saved, query);
      });
    });
  }

  /* ---------------- shared pieces ---------------- */

  function cover(a, cls) {
    return a.cover_path ? el("img", { class: cls, src: file(a.cover_path), alt: "", loading: "lazy" }) : el("div", { class: cls + " ar-noimg" });
  }
  function typeLine(a) {
    return el("p", { class: "ar-type" }, [
      el("b", { text: t("k." + a.kind) }),
      a.issue ? el("span", { text: t("ar.issueN", { n: a.issue }) }) : null,
      el("span", { text: day(a.published_at) })
    ]);
  }

  // One row of the dated list (nature.com "browse articles").
  function row(a) {
    return el("li", { class: "ar-row" }, [
      el("div", { class: "ar-row-meta" }, [
        el("p", { class: "ar-kind", text: t("k." + a.kind) }),
        a.issue ? el("p", { text: t("ar.issueN", { n: a.issue }) }) : null,
        el("p", { text: day(a.published_at) })
      ]),
      el("div", { class: "ar-row-body" }, [
        el("h3", { class: "ar-title" }, [el("a", { href: href(a), text: a.title })]),
        a.standfirst ? el("p", { class: "ar-stand", text: a.standfirst }) : null,
        a.author_name ? el("p", { class: "ar-author", text: a.author_name }) : null
      ]),
      el("a", { class: "ar-row-img", href: href(a), tabindex: "-1", "aria-hidden": "true" }, [cover(a, "ar-thumb")])
    ]);
  }
  function message(root, key) { root.replaceChildren(el("section", { class: "edition-empty", role: "status" }, [
    el("h1", { text: t(key) }), el("a", { class: "ar-btn", href: "article.html", text: t("ar.all") })])); }

  /* ---------------- homepage (after nature.com) ---------------- */

  // Front page: the featured carousel (Steam store layout, below), then as on
  // nature.com one row of cards
  // (picture, title, summary, author, type | date) ending with the current
  // issue's cover, then a "Latest" list under a heavy rule.
  // Featured carousel, laid out after the Steam store's "Featured &
  // Recommended" box (measured at 1440 px): one frame, big picture on the left
  // (840 of 1200), a 360 info column on the right with the title, a meta line,
  // a 2 x 2 grid of page previews (hovering one shows it in the big picture)
  // and the summary; big arrows outside the frame, small bars under it.
  // Turns every 6 seconds; pauses under the pointer or keyboard focus, while
  // the tab is hidden, and for readers who ask for less motion.
  var slideAt = 0, timer = null;
  function lead(feat) {
    if (timer) { clearInterval(timer); timer = null; }
    if (slideAt >= feat.length) slideAt = 0;
    var slides = feat.map(function (a, i) {
      var big = cover(a, "st-main-img");
      var mainPath = a.edition && a.edition.spread_path || a.cover_path;
      if (big.tagName === "IMG") { big.src = file(mainPath); big.loading = i ? "lazy" : "eager"; }
      var pages = (a.page_paths || []).slice(0, 4);
      var shots = pages.length ? el("ul", { class: "st-shots" }, pages.map(function (p) {
        var u = file(p);
        return el("li", { on: { mouseenter: function () { if (big.tagName === "IMG") big.src = u; } } }, [
          el("img", { src: u, alt: "", loading: "lazy" })
        ]);
      })) : null;
      if (shots) shots.addEventListener("mouseleave", function () { if (big.tagName === "IMG") big.src = file(mainPath); });
      return el("a", { class: "st-slide", href: href(a), "aria-hidden": i === slideAt ? null : "true", tabindex: i === slideAt ? null : "-1" }, [
        el("div", { class: "st-main" }, [big]),
        el("div", { class: "st-info" }, [
          el("h2", { class: "st-name", text: a.title }),
          el("p", { class: "st-meta" }, [
            el("b", { text: t("k." + a.kind) }),
            a.issue ? el("span", { text: t("ar.issueN", { n: a.issue }) }) : null,
            a.author_name ? el("span", { text: a.author_name }) : null
          ]),
          shots,
          a.standfirst ? el("p", { class: "st-reason", text: a.standfirst }) : null,
          el("p", { class: "st-tag", text: day(a.published_at) })
        ])
      ]);
    });
    var bars = feat.map(function (a, i) {
      return el("button", { type: "button", class: "st-bar", "aria-label": (i + 1) + " / " + feat.length + ": " + a.title, on: { click: function () { go(i); } } });
    });
    var many = feat.length > 1;
    var box = el("section", { class: "st-cap", "aria-roledescription": "carousel", "aria-label": t("ar.featured") }, [
      el("h2", { class: "st-head", text: t("ar.featured") }),
      many ? el("button", { type: "button", class: "st-arrow st-arrow--left", "aria-label": t("ar.prev"), on: { click: function () { go(slideAt - 1); } } }) : null,
      el("div", { class: "st-frame" }, slides),
      many ? el("button", { type: "button", class: "st-arrow st-arrow--right", "aria-label": t("ar.next"), on: { click: function () { go(slideAt + 1); } } }) : null,
      many ? el("div", { class: "st-bars" }, bars) : null
    ]);
    function go(i) {
      slideAt = (i + feat.length) % feat.length;
      slides.forEach(function (s, j) {
        var on = j === slideAt;
        s.classList.toggle("is-on", on);
        if (on) { s.removeAttribute("aria-hidden"); s.removeAttribute("tabindex"); }
        else { s.setAttribute("aria-hidden", "true"); s.setAttribute("tabindex", "-1"); }
      });
      bars.forEach(function (d, j) { d.classList.toggle("is-on", j === slideAt); d.setAttribute("aria-current", j === slideAt ? "true" : "false"); });
    }
    go(slideAt);
    var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var paused = false;
    box.addEventListener("mouseenter", function () { paused = true; });
    box.addEventListener("mouseleave", function () { paused = false; });
    box.addEventListener("focusin", function () { paused = true; });
    box.addEventListener("focusout", function () { paused = false; });
    var x0 = null;
    box.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; paused = true; }, { passive: true });
    box.addEventListener("touchend", function (e) {
      if (x0 != null) { var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(slideAt + (dx < 0 ? 1 : -1)); }
      x0 = null; paused = false;
    });
    if (many && !still) {
      timer = setInterval(function () { if (!paused && !document.hidden) go(slideAt + 1); }, 6000);
    }
    return box;
  }

  function card(a) {
    return el("li", { class: "nt-card" }, [
      el("a", { href: href(a), tabindex: "-1", "aria-hidden": "true" }, [cover(a, "nt-card-img")]),
      el("h3", { class: "nt-card-title" }, [el("a", { href: href(a), text: a.title })]),
      a.standfirst ? el("p", { class: "nt-card-stand", text: a.standfirst }) : null,
      el("div", { class: "nt-card-foot" }, [
        a.author_name ? el("p", { class: "nt-card-by", text: a.author_name }) : null,
        typeLine(a)
      ])
    ]);
  }

  // The last card of the row, as on nature.com: the current issue's cover with
  // a Contents button (to the Articles page filtered to that issue).
  function issueCard(no, a) {
    var cov = onlineCover(no);
    return el("li", { class: "nt-card nt-issue" }, [
      el("a", { href: hasOnline(no) ? flipHref(no) : "article.html?issue=" + no, tabindex: "-1", "aria-hidden": "true" }, [
        cov ? el("img", { class: "nt-issue-img", src: cov, alt: "", loading: "lazy" }) : cover(a, "nt-issue-img")
      ]),
      hasOnline(no) ? el("a", { class: "nt-btn", href: flipHref(no), text: t("ar.flip") }) : null,
      el("a", { class: "nt-btn", href: "article.html?issue=" + no, text: t("ar.contents") }),
      el("p", { class: "ar-type" }, [el("b", { text: t("ar.currentIssue") }), el("span", { text: t("ar.issueN", { n: no }) })])
    ]);
  }

  /* ---- the rest of the nature.com front page, filled with our articles ---- */

  function secHead(key, link) {
    return el("h2", { class: "ar-sec" }, [link ? el("a", { href: link, text: t(key) + " ›" }) : t(key)]);
  }
  function metaLine(a) {
    return el("div", { class: "nt-card-foot" }, [
      a.author_name ? el("p", { class: "nt-card-by", text: a.author_name }) : null,
      typeLine(a)
    ]);
  }
  function smallCard(a, withImg) {
    return el("li", { class: "nt-card" }, [
      withImg ? el("a", { href: href(a), tabindex: "-1", "aria-hidden": "true" }, [cover(a, "nt-card-img")]) : null,
      el("h3", { class: "nt-card-title" }, [el("a", { href: href(a), text: a.title })]),
      withImg ? null : (a.standfirst ? el("p", { class: "nt-card-stand", text: a.standfirst }) : null),
      metaLine(a)
    ]);
  }

  // "News & Comment": a dark tile on the left (picture strip, title, summary),
  // six picture cards beside it in a 3 x 2 grid.
  function newsBlock(key, link, items) {
    if (!items.length) return [];
    var big = items[0], rest = items.slice(1, 7);
    return [secHead(key, link), el("div", { class: "nt-news" }, [
      el("a", { class: "nt-news-big", href: href(big) }, [
        cover(big, "nt-news-big-img"),
        el("div", { class: "nt-news-big-text" }, [
          el("h3", { class: "nt-news-big-title" }, [el("span", { text: big.title })]),
          big.standfirst ? el("p", { text: big.standfirst }) : null,
          el("div", { class: "nt-news-big-foot" }, [
            big.author_name ? el("p", { text: big.author_name }) : null,
            el("p", { class: "nt-news-big-type" }, [el("b", { text: t("k." + big.kind) }), el("span", { text: day(big.published_at) })])
          ])
        ])
      ]),
      rest.length ? el("ul", { class: "nt-news-grid" }, rest.map(function (a) { return smallCard(a, true); })) : null
    ])];
  }

  // "Latest Reviews & Analysis": a text lead on the left, its picture large in
  // the middle, a column of text items on the right; picture cards under it.
  function reviewBlock(key, link, items) {
    if (!items.length) return [];
    var first = items[0], side = items.slice(1, 4), under = items.slice(4, 8);
    return [secHead(key, link), el("div", { class: "nt-rev" }, [
      el("div", { class: "nt-rev-lead" }, [
        el("h3", { class: "nt-rev-title" }, [el("a", { href: href(first), text: first.title })]),
        first.standfirst ? el("p", { class: "nt-card-stand", text: first.standfirst }) : null,
        metaLine(first)
      ]),
      el("a", { class: "nt-rev-img", href: href(first), tabindex: "-1", "aria-hidden": "true" }, [cover(first, "nt-rev-pic")]),
      el("ul", { class: "nt-rev-side" }, side.map(function (a) { return smallCard(a, false); }))
    ]), under.length ? el("ul", { class: "nt-cards nt-cards--4" }, under.map(function (a) { return smallCard(a, true); })) : null];
  }

  // "Collections": one entry per issue, words on the left, cover on the right.
  function issuesBlock(all) {
    var nos = all.map(function (a) { return a.issue; }).concat(onlineNos()).filter(function (n, i, arr) { return n && arr.indexOf(n) === i; }).sort(function (x, y) { return y - x; });
    if (!nos.length) return [];
    return [secHead("ar.issues", "article.html"), el("ul", { class: "nt-coll" }, nos.map(function (n) {
      var inIssue = all.filter(function (a) { return a.issue === n; });
      var withPic = inIssue.filter(function (a) { return a.cover_path; });
      var pic = withPic.filter(function (a) { return /封面|cover/i.test(a.title); })[0] || withPic[0];
      return el("li", {}, [
        el("div", {}, [
          el("h3", { class: "nt-card-title" }, [el("a", { href: "article.html?issue=" + n, text: t("ar.issueN", { n: n }) })]),
          el("p", { class: "nt-card-stand", text: inIssue.slice(0, 4).map(function (a) { return a.title; }).join(" · ") }),
          inIssue.length ? el("p", { class: "ar-type" }, [el("b", { text: t("ar.nArticles", { n: inIssue.length }) }), el("span", { text: day(inIssue[0].published_at) })]) : null,
          hasOnline(n) ? el("p", {}, [el("a", { class: "nt-btn", href: flipHref(n), text: t("ar.flip") })]) : null
        ]),
        onlineCover(n) ? el("a", { href: flipHref(n), tabindex: "-1", "aria-hidden": "true" }, [el("img", { class: "nt-coll-img", src: onlineCover(n), alt: "", loading: "lazy" })])
          : pic ? el("a", { href: "article.html?issue=" + n, tabindex: "-1", "aria-hidden": "true" }, [cover(pic, "nt-coll-img")]) : null
      ]);
    }))];
  }

  // The Nature Briefing strip at the foot of the page, here the way in for
  // contributors and new team members.
  function joinStrip() {
    return el("section", { class: "nt-strip" }, [
      el("div", { class: "nt-strip-text" }, [
        el("p", { class: "nt-strip-name", text: "Perspectives" }),
        el("p", { text: t("ar.stripText") })
      ]),
      el("div", { class: "nt-strip-actions" }, [
        el("a", { class: "nt-strip-btn", href: "contribution.html", text: t("ar.submit") }),
        el("a", { class: "nt-strip-link", href: "join_us.html", text: t("ar.joinTeam") + " ›" })
      ])
    ]);
  }

  function home(root) {
    var data = null;
    function paint() {
      var all = data.latest;
      if (!all.length) return message(root, "ar.none");
      var feat = data.featured.length ? data.featured : all.slice(0, 1);
      var inLead = {};
      feat.forEach(function (a) { inLead[a.id] = 1; });
      var others = all.filter(function (a) { return !inLead[a.id]; });

      var issueNo = all.concat(onlineNos().map(function (n) { return { issue: n }; }))
        .reduce(function (m, a) { return Math.max(m, a.issue || 0); }, 0);
      // The issue's own cover art if there is one (a piece titled "...封面" or
      // "... cover"), otherwise the first piece of that issue with a picture,
      // otherwise (an issue known only by its PDF) just the "read online" button.
      var inIssue = all.filter(function (a) { return a.issue === issueNo && a.cover_path; });
      var issueCover = issueNo ? (inIssue.filter(function (a) { return /封面|cover/i.test(a.title); })[0] || inIssue[0] || (hasOnline(issueNo) ? {} : null)) : null;
      var cards = others.filter(function (a) { return a.kind === "writing"; }).slice(0, issueCover ? 3 : 4).map(card);
      if (issueCover) cards.push(issueCard(issueNo, issueCover));

      var parts = [lead(feat)];
      if (cards.length) parts.push(el("ul", { class: "nt-cards" }, cards));
      // Then, as on nature.com: a "News & Comment" block (writing), a "Reviews &
      // Analysis" block (art and photography), the dated latest list, the
      // issues as collections, and the sign-up strip (here: submit / join).
      var used = {};
      feat.concat(others.filter(function (a) { return a.kind === "writing"; }).slice(0, 3)).forEach(function (a) { used[a.id] = true; });
      var writing = all.filter(function (a) { return !used[a.id] && (a.kind === "writing" || a.kind === "other"); });
      var visual = all.filter(function (a) { return a.kind === "art" || a.kind === "photo"; }).filter(function (a) { return !/cover|封面|封底/i.test(a.title); });
      parts = parts.concat(newsBlock("ar.secWriting", "article.html?kind=writing", writing));
      parts = parts.concat(reviewBlock("ar.secVisual", "article.html?kind=art", visual));
      parts = parts.concat(issuesBlock(all));
      parts.push(joinStrip());
      root.replaceChildren.apply(root, parts.filter(Boolean));
    }
    Promise.all([
      get("featured=is.true&order=featured_rank.asc&limit=5"),
      get("order=published_at.desc&limit=60")
    ]).then(function (r) {
      data = { featured: r[0], latest: r[1] };
      return loadIssuePdfs(issueCandidates(r[1].concat(r[0])));
    }).then(function () {
      paint();
      document.addEventListener("languagechange", paint);
    }, function () { message(root, "ar.error"); });
  }

  /* ---------------- all articles ---------------- */

  // "Read the issue online": one button per issue, above the article list on the
  // Articles page, newest issue first. With no issue selected every issue is
  // offered (so Issue 2 and Issue 1 sit at the top of "All" together); with an
  // issue selected only that issue's button, when it can be read online.
  function onlineStrip(only) {
    var nos = onlineNos().filter(function (n) { return !only || String(n) === String(only); });
    if (!nos.length) return null;
    return el("ul", { class: "ar-online" }, nos.map(function (n) {
      return el("li", {}, [el("a", { class: "ar-btn", href: flipHref(n), text: t("ar.issueN", { n: n }) + " · " + t("ar.flip") + " →" })]);
    }));
  }

  function list(root) {
    var qs = new URLSearchParams(location.search);
    var all = null, kind = qs.get("kind") || "", issue = qs.get("issue") || "", q = qs.get("q") || "";
    // Search (the "Search" link in the top bar opens article.html#search):
    // matches title, author and summary, as you type.
    function matches(a) {
      var k = q.trim().toLowerCase();
      if (!k) return true;
      return [a.title, a.author_name, a.standfirst].some(function (v) { return String(v || "").toLowerCase().indexOf(k) >= 0; });
    }
    function select(id, labelKey, options, value, onChange) {
      var s = el("select", { id: id, on: { change: function () { onChange(s.value); } } }, options.map(function (o) {
        return el("option", { value: o[0], text: o[1], selected: o[0] === value });
      }));
      return el("div", { class: "ar-filter" }, [el("label", { for: id, text: t(labelKey) }), s]);
    }
    function paint() {
      var kinds = ["writing", "art", "photo", "other"].filter(function (k) { return all.some(function (a) { return a.kind === k; }); });
      var issues = all.map(function (a) { return a.issue; }).concat(onlineNos()).filter(function (n, i, arr) { return n && arr.indexOf(n) === i; }).sort(function (x, y) { return y - x; });
      var hits = all.filter(function (a) { return (!kind || a.kind === kind) && (!issue || String(a.issue) === issue) && matches(a); });
      var box = el("input", { id: "ar-f-q", type: "search", value: q, placeholder: t("ar.searchHint"), autocomplete: "off" });
      box.addEventListener("input", function () {
        q = box.value;
        var at = box.selectionStart;
        paint();
        var again = document.getElementById("ar-f-q");
        again.focus(); try { again.setSelectionRange(at, at); } catch (e) {}
      });
      // Filter the list: the optional issue button is null when no issue is
      // selected, and replaceChildren(null) would print the text "null".
      root.replaceChildren.apply(root, [
        el("h1", { class: "ar-h1", text: t("ar.articles") }),
        el("div", { class: "ar-filters" }, [
          el("div", { class: "ar-filter ar-filter--q" }, [el("label", { for: "ar-f-q", text: t("ar.search") }), box]),
          select("ar-f-type", "ar.type", [["", t("ar.any") + " (" + all.length + ")"]].concat(kinds.map(function (k) {
            return [k, t("k." + k) + " (" + all.filter(function (a) { return a.kind === k; }).length + ")"];
          })), kind, function (v) { kind = v; paint(); }),
          issues.length ? select("ar-f-issue", "ar.issue", [["", t("ar.any")]].concat(issues.map(function (n) {
            return [String(n), t("ar.issueN", { n: n })];
          })), issue, function (v) { issue = v; paint(); }) : null
        ]),
        onlineStrip(issue),
        hits.length ? el("ul", { class: "ar-list" }, hits.map(row)) : el("p", { class: "ar-msg", text: t(all.length ? "ar.noMatch" : "ar.none") })
      ].filter(Boolean));
    }
    get("order=published_at.desc").then(function (rows) {
      all = rows;
      return loadIssuePdfs(issueCandidates(rows));
    }).then(function () {
      paint();
      // The top bar's "Search" link (article.html?focus=search) lands here with
      // the cursor in the search box, without scrolling the page; on this page
      // the same link just puts the cursor there.
      function focusSearch() { var b = document.getElementById("ar-f-q"); if (b) { window.scrollTo(0, 0); b.focus({ preventScroll: true }); } }
      if (qs.get("focus") === "search" || location.hash === "#search") focusSearch();
      document.addEventListener("click", function (e) {
        var link = e.target.closest && e.target.closest('a[href="article.html?focus=search"]');
        if (link) { e.preventDefault(); focusSearch(); }
      });
      document.addEventListener("languagechange", paint);
    }, function () { message(root, "ar.error"); });
  }

  /* ---------------- one article ---------------- */

  // read.html?flip=N: Issue 2 is our own flipbook page (an iframe); every
  // other issue is the PDF that editors uploaded in manage.html → Issues, drawn
  // one page at a time with pdf.js (the same vendored copy the admin previews
  // use, loaded on demand here). Nothing is hard-coded per issue in this file.
  // ---------------------------------------------------------------------------
  // A PDF shown as a book: the right sheet turns around the spine and the next
  // spread shows through, the way a real book does. Every page is rendered
  // once and kept as a canvas, and the neighbouring spreads are rendered while
  // the reader is still on this one, so a turn does not wait.
  // ---------------------------------------------------------------------------
  function createBook(pdf, opts) {
    opts = opts || {};
    var coverAlone = opts.coverAlone !== false;   // a magazine cover stands alone
    var doc = null, total = 0, view = 0, turning = false, ratio = 0.72, started = false;
    var stage = null, viewBox = null, countEl = null, btnPrev = null, btnNext = null;
    var arrowPrev = null, arrowNext = null;
    var pageL = null, pageR = null, slotL = null, slotR = null, leaf = null;
    var faceF = null, faceB = null, loadNote = null;
    var cache = {}, pending = {}, order = [], pageW = 0, pageH = 0, dpr = 1;
    var CACHE_MAX = 10;

    // The cover stands alone on the right, like a closed book; everything after
    // it is shown in pairs 2|3, 4|5, ... A plain PDF (an article) opens straight
    // into the first pair instead.
    function pagesOf(v) {
      if (!total) return [null, null];
      if (coverAlone) {
        if (v <= 0) return [null, 1];
        var a = 2 + (v - 1) * 2;
        return [a <= total ? a : null, a + 1 <= total ? a + 1 : null];
      }
      var b = 1 + v * 2;
      return [b <= total ? b : null, b + 1 <= total ? b + 1 : null];
    }
    function viewCount() {
      if (!total) return 1;
      return coverAlone ? 1 + Math.ceil((total - 1) / 2) : Math.ceil(total / 2);
    }

    // The frame takes the height that is left on the screen, so a long heading
    // above it cannot push the bottom of the pages out of view.
    function layout() {
      if (!stage) return;
      var fs = document.fullscreenElement === stage;
      var top = fs ? 0 : stage.getBoundingClientRect().top;
      var availH = Math.max(340, Math.min(1000, Math.round(window.innerHeight - top - (fs ? 22 : 100))));
      stage.style.height = availH + "px";
      var availW = Math.max(280, stage.clientWidth - 2);
      var h = availH - 2, w = h * ratio;
      if (w * 2 > availW) { w = availW / 2; h = w / ratio; }
      pageW = Math.max(120, Math.round(w));
      pageH = Math.max(160, Math.round(h));
      dpr = Math.min(2, window.devicePixelRatio || 1);
    }

    function applyLayout() {
      if (!viewBox) return;
      viewBox.style.setProperty("--pw", pageW + "px");
      viewBox.style.setProperty("--ph", pageH + "px");
      [pageL, pageR, faceF, faceB].forEach(function (c) {
        if (!c) return;
        c.width = Math.round(pageW * dpr);
        c.height = Math.round(pageH * dpr);
      });
    }

    function touch(num) {
      var at = order.indexOf(num);
      if (at >= 0) order.splice(at, 1);
      order.push(num);
      while (order.length > CACHE_MAX) {
        var old = order.shift();
        if (old !== num) delete cache[old];
      }
    }

    // Rendered once per page and then kept: turning back costs nothing, and two
    // asks for the same page share one render.
    function renderPage(num) {
      if (!doc || !num) return Promise.resolve(null);
      if (cache[num]) { touch(num); return Promise.resolve(cache[num]); }
      if (pending[num]) return pending[num];
      pending[num] = doc.getPage(num).then(function (p) {
        var base = p.getViewport({ scale: 1 });
        var scale = Math.min(2.2, (pageW * dpr) / base.width);
        var vp = p.getViewport({ scale: scale });
        var cv = document.createElement("canvas");
        cv.width = Math.round(vp.width);
        cv.height = Math.round(vp.height);
        return p.render({ canvasContext: cv.getContext("2d"), viewport: vp }).promise.then(function () { return cv; });
      }).then(function (cv) {
        delete pending[num];
        cache[num] = cv;
        touch(num);
        return cv;
      }, function (err) { delete pending[num]; throw err; });
      return pending[num];
    }

    function blit(canvas, num) {
      if (!canvas) return;
      var ctx = canvas.getContext("2d");
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      var src = num ? cache[num] : null;
      if (!src) return;
      var s = Math.min(canvas.width / src.width, canvas.height / src.height);
      var w = src.width * s, h = src.height * s;
      ctx.drawImage(src, Math.round((canvas.width - w) / 2), Math.round((canvas.height - h) / 2), Math.round(w), Math.round(h));
    }

    // A slot with no page (before the cover, or the last page of an odd book) is
    // left transparent, so the frame's own backdrop shows through.
    function paintSlot(slotEl, canvas, num) {
      blit(canvas, num);
      if (slotEl) slotEl.classList.toggle("is-empty", !num || !cache[num]);
    }

    function preload(v) {
      if (!doc || v < 0 || v >= viewCount() || v === view) return;
      var p = pagesOf(v);
      renderPage(p[0]).catch(function () {});
      renderPage(p[1]).catch(function () {});
    }

    function syncBar() {
      var p = pagesOf(view);
      if (countEl) {
        var nums = [];
        if (p[0]) nums.push(p[0]);
        if (p[1]) nums.push(p[1]);
        countEl.textContent = (nums.length > 1 ? nums[0] + "–" + nums[1] : String(nums[0] || 1)) + " / " + total;
      }
      var first = view <= 0, last = view >= viewCount() - 1;
      if (btnPrev) btnPrev.disabled = turning || first;
      if (btnNext) btnNext.disabled = turning || last;
      if (arrowPrev) arrowPrev.disabled = turning || first;
      if (arrowNext) arrowNext.disabled = turning || last;
    }

    // With only one page showing, that page is centred in the frame instead of
    // hanging off to one side: the cover (before the book opens) and the last
    // page of an odd book.
    function markViewFor(v) {
      if (!viewBox) return;
      var p = pagesOf(v);
      viewBox.classList.toggle("is-cover", !!p[1] && !p[0]);
      viewBox.classList.toggle("is-solo-l", !!p[0] && !p[1]);
    }
    function markView() { markViewFor(view); }

    function settle(to) {
      var tgt = pagesOf(to);
      // The sheet has landed on the far side of the spine: what it shows is now
      // that half of the spread, and the sheet itself is no longer needed.
      if (to > view) paintSlot(slotL, pageL, tgt[0]); else paintSlot(slotR, pageR, tgt[1]);
      if (leaf) { leaf.style.display = "none"; leaf.classList.remove("is-flipping"); }
      view = to;
      markView();
      turning = false;
      syncBar();
      preload(view + 1);
      preload(view - 1);
    }

    function turnTo(to) {
      if (turning || !doc || !leaf || to < 0 || to >= viewCount() || to === view) return;
      var forward = to > view;
      var src = pagesOf(view), tgt = pagesOf(to);
      turning = true;
      syncBar();
      // The sheet carries the page that is about to be turned over; its back is
      // the page waiting on the other side of the spine.
      var frontNum = forward ? src[1] : tgt[1];
      var backNum = forward ? tgt[0] : src[0];
      Promise.all([tgt[0], tgt[1], frontNum, backNum].map(renderPage)).then(function () {
        if (!document.body.contains(stage)) return;
        // What shows underneath while the sheet swings, and where the book sits.
        markViewFor(to);
        if (forward) paintSlot(slotR, pageR, tgt[1]); else paintSlot(slotL, pageL, tgt[0]);
        blit(faceF, frontNum);
        blit(faceB, backNum);
        leaf.style.display = "block";
        leaf.classList.add("is-flipping");
        leaf.style.transition = "none";
        leaf.style.transform = forward ? "rotateY(0deg)" : "rotateY(-180deg)";
        void leaf.offsetWidth;                    // commit the start pose first
        leaf.style.transition = "";
        requestAnimationFrame(function () {
          leaf.style.transform = forward ? "rotateY(-180deg)" : "rotateY(0deg)";
          window.setTimeout(function () { settle(to); }, 640);
        });
      }, function () { turning = false; syncBar(); });
    }

    function refit() {
      if (!doc || !stage) return;
      var wasW = pageW, wasH = pageH;
      layout();
      if (pageW === wasW && pageH === wasH) return;
      cache = {}; order = []; pending = {};
      applyLayout();
      var p = pagesOf(view);
      Promise.all([renderPage(p[0]), renderPage(p[1])]).then(function () {
        paintSlot(slotL, pageL, p[0]);
        paintSlot(slotR, pageR, p[1]);
        preload(view + 1);
        preload(view - 1);
      }, function () {});
    }

    function showSpread() {
      var p = pagesOf(view);
      markView();
      syncBar();
      return Promise.all([renderPage(p[0]), renderPage(p[1])]).then(function () {
        paintSlot(slotL, pageL, p[0]);
        paintSlot(slotR, pageR, p[1]);
        if (loadNote && loadNote.parentNode) loadNote.parentNode.removeChild(loadNote);
        preload(view + 1);
        preload(view - 1);
      }, function () {});
    }

    pageL = el("canvas", { class: "ar-book-page-canvas" });
    pageR = el("canvas", { class: "ar-book-page-canvas" });
    faceF = el("canvas", { class: "ar-book-page-canvas" });
    faceB = el("canvas", { class: "ar-book-page-canvas" });
    leaf = el("div", { class: "ar-book-leaf" }, [
      el("div", { class: "ar-book-face ar-book-face--f" }, [faceF]),
      el("div", { class: "ar-book-face ar-book-face--b" }, [faceB])
    ]);
    leaf.style.display = "none";
    slotL = el("div", { class: "ar-book-page ar-book-page--l" }, [pageL]);
    slotR = el("div", { class: "ar-book-page ar-book-page--r" }, [pageR]);
    viewBox = el("div", { class: "ar-book-view" }, [slotL, slotR, leaf]);
    loadNote = el("p", { class: "ar-book-load", text: "…" });
    stage = el("div", { class: "ar-book-stage" }, [viewBox, loadNote]);
    countEl = el("span", { class: "ar-flip-count", "aria-live": "polite" });
    btnPrev = el("button", { type: "button", class: "ar-book-btn", "aria-label": t("ar.prev"), text: "‹",
      on: { click: function () { turnTo(view - 1); } } });
    btnNext = el("button", { type: "button", class: "ar-book-btn", "aria-label": t("ar.next"), text: "›",
      on: { click: function () { turnTo(view + 1); } } });
    arrowPrev = el("button", { type: "button", class: "ar-book-arrow ar-book-arrow--l", "aria-label": t("ar.prev"), text: "‹",
      on: { click: function () { turnTo(view - 1); } } });
    arrowNext = el("button", { type: "button", class: "ar-book-arrow ar-book-arrow--r", "aria-label": t("ar.next"), text: "›",
      on: { click: function () { turnTo(view + 1); } } });
    var full = el("button", { type: "button", class: "ar-btn ar-btn--ghost ar-book-fs", text: t("ar.flipOpen"),
      on: { click: function () {
        if (document.fullscreenElement) document.exitFullscreen();
        else if (stage.requestFullscreen) {
          var p = stage.requestFullscreen();
          if (p && p.catch) p.catch(function () {});
        }
      } } });
    stage.appendChild(arrowPrev);
    stage.appendChild(arrowNext);
    // one finger drag across the book turns the page, like the real thing
    var from = null;
    stage.addEventListener("pointerdown", function (e) { from = e.clientX; });
    stage.addEventListener("pointerup", function (e) {
      if (from == null) return;
      var dx = e.clientX - from;
      from = null;
      if (Math.abs(dx) < 45) return;
      turnTo(view + (dx < 0 ? 1 : -1));
    });

    var node = el("div", { class: "ar-book-block" }, [
      el("div", { class: "ar-book" }, [stage]),
      el("div", { class: "ar-book-bar" }, [btnPrev, countEl, btnNext, full])
    ]);

    function alive() { return document.body.contains(node); }

    // A language switch re-paints the page around the book, which keeps the
    // pages it has already rendered; only the labels need to follow.
    function relabel() {
      if (full) full.textContent = t("ar.flipOpen");
      if (btnPrev) btnPrev.setAttribute("aria-label", t("ar.prev"));
      if (btnNext) btnNext.setAttribute("aria-label", t("ar.next"));
      if (arrowPrev) arrowPrev.setAttribute("aria-label", t("ar.prev"));
      if (arrowNext) arrowNext.setAttribute("aria-label", t("ar.next"));
    }

    // Called after the node is in the page, so the frame can be measured.
    function start() {
      if (started) { relabel(); refit(); return; }
      started = true;
      layout();
      applyLayout();
      loadPdfJs().then(function (lib) {
        return lib.getDocument(pdf).promise;
      }).then(function (d) {
        doc = d;
        total = d.numPages;
        return doc.getPage(1);
      }).then(function (p) {
        var vp = p.getViewport({ scale: 1 });
        ratio = vp.width / vp.height;
        layout();
        applyLayout();
        return showSpread();
      }).catch(function () {
        if (loadNote) loadNote.textContent = t("ar.missing");
      });
    }

    document.addEventListener("keydown", function (e) {
      if (!alive()) return;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (e.key === "ArrowLeft") turnTo(view - 1);
      if (e.key === "ArrowRight") turnTo(view + 1);
    });
    window.addEventListener("resize", function () { if (alive()) refit(); });
    document.addEventListener("fullscreenchange", function () { if (alive()) refit(); });

    return { node: node, start: start, refit: refit };
  }

  // The issue reader: issue 2 is our own flipbook, every other issue is a PDF.
  function flip(root, n) {
    var book = FLIPBOOKS[n];
    var pdf = ISSUE_PDFS[n] || "";
    var bk = null;

    function crumbs() {
      return el("nav", { class: "ar-crumbs", "aria-label": t("site.breadcrumb") }, [
        el("a", { href: "index.html", text: "Perspectives" }), " › ",
        el("a", { href: "article.html", text: t("ar.articles") }), " › ",
        el("a", { href: "article.html?issue=" + n, text: t("ar.issueN", { n: n }) })
      ]);
    }

    function paint() {
      document.title = t("ar.flipTitle", { n: n }) + " | Perspectives";
      var body, bookUrl = book ? book.url + "&lang=" + lang() : "";
      if (book) {
        body = el("div", { class: "ar-flip" }, [
          el("iframe", { src: bookUrl, title: t("ar.flipTitle", { n: n }), allowfullscreen: "", allow: "fullscreen", loading: "lazy" })
        ]);
      } else {
        if (!bk) bk = createBook(pdf);
        body = bk.node;
      }
      root.replaceChildren(
        crumbs(),
        el("article", { class: "ar-read" }, [
          el("div", { class: "ar-read-head" }, [
            el("h1", { class: "ar-read-title", text: t("ar.flipTitle", { n: n }) }),
            el("p", { class: "ar-read-stand", text: book ? t("ar.collectionNote") : t("ar.flipPdfNote") }),
            book ? el("p", { class: "ar-actions" }, [
              el("a", { class: "ar-btn", href: bookUrl, target: "_blank", rel: "noopener", text: t("ar.flipOpen") }),
              el("a", { class: "ar-btn ar-btn--ghost", href: "article.html?issue=" + n, text: t("ar.translatedContents") })
            ]) : null
          ]),
          body
        ])
      );
      if (!book) bk.start();
    }

    if (!book && !pdf) return message(root, "ar.missing");
    paint();
    document.addEventListener("languagechange", paint);
  }

  // pdf.js is only needed where a PDF is shown; load it there and then (it is
  // ~300 KB), so the list pages do not pay for it.
  function loadPdfJs() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = "vendor/pdf-3.11.174.min.js";
      s.onload = function () {
        var lib = window.pdfjsLib;
        try { lib.GlobalWorkerOptions.workerSrc = "vendor/pdf-3.11.174.worker.min.js"; } catch (e) {}
        resolve(lib);
      };
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  function read(root) {
    var qf = new URLSearchParams(location.search).get("flip");
    if (qf != null) {
      // The list of issues comes from the bucket, so which numbers can be read
      // online is only known after that one request.
      loadIssuePdfs([qf]).then(function () {
        if (hasOnline(qf)) flip(root, qf); else message(root, "ar.missing");
      }, function () { message(root, "ar.missing"); });
      return;
    }
    var id = new URLSearchParams(location.search).get("id") || "";
    if (!/^[0-9a-f-]{36}$/i.test(id)) return message(root, "ar.missing");
    var a = null, bk = null;

    function paint() {
      document.title = a.title + " | Perspectives";
      var pdf = file(a.pdf_path);
      var body = el("div", { class: "edition-body", lang: lang() });
      if (Editions && a.edition) Editions.renderText(body, a.edition, lang());
      var gallery = el("div", { class: "edition-gallery" });
      (a.page_paths || []).forEach(function (path, index) {
        var caption = a.edition && a.edition.pageCaptions && a.edition.pageCaptions[lang()] && a.edition.pageCaptions[lang()][index];
        var label = t("ar.layoutPage", { n: a.edition && a.edition.source.pages[index] || index + 1 });
        gallery.appendChild(el("figure", {}, [el("a", { href: file(path), target: "_blank", rel: "noopener", "aria-label": label }, [
          el("img", { src: file(path), alt: caption || label, loading: "lazy" })]), el("figcaption", { text: caption || label })]));
      });
      var visual = a.kind === "art" || a.kind === "photo";
      if ((a.page_paths || []).length === 1) gallery.classList.add("edition-gallery--single");
      var original = visual ? el("section", { class: "edition-original edition-original--visual" }, [
        el("h2", { text: t("ar.originalLayout") }), el("p", { class: "edition-source-note", text: t("ar.visualNote") }), gallery
      ]) : el("details", { class: "edition-original" }, [
        el("summary", { text: t("ar.originalLayout") }), el("p", { class: "edition-source-note", text: t("ar.originalNote") }), gallery
      ]);
      // A piece added in Manage has no typeset text here, only its PDF: it opens
      // in the same page-turning reader as a whole issue.
      if (pdf && !a.edition) {
        if (!bk) bk = createBook(pdf, { coverAlone: false });
        body = bk.node;
      }
      root.replaceChildren(
        el("nav", { class: "ar-crumbs", "aria-label": t("site.breadcrumb") }, [
          el("a", { href: "index.html", text: "Perspectives" }), " › ",
          el("a", { href: "article.html", text: t("ar.articles") })
        ]),
        el("article", { class: "ar-read" }, [
          el("div", { class: "ar-read-head" }, [
            el("p", { class: "ar-type" }, [
              el("b", { text: t("k." + a.kind) }),
              a.issue ? el("span", { text: t("ar.issueN", { n: a.issue }) }) : null,
              el("span", { text: t("ar.published", { date: day(a.published_at) }) })
            ]),
            el("h1", { class: "ar-read-title", text: a.title }),
            a.author_name ? el("p", { class: "ar-read-by", text: t("ar.by", { name: a.author_name }) }) : null,
            a.standfirst ? el("p", { class: "ar-read-stand", text: a.standfirst }) : null,
            el("p", { class: "ar-actions" }, [
              el("a", { class: "ar-btn", href: pdf, target: "_blank", rel: "noopener", text: t("ar.open") }),
              el("a", { class: "ar-btn ar-btn--ghost", href: file(a.pdf_path, a.title.replace(/[\\/:*?"<>|]+/g, " ") + ".pdf"), download: a.title.replace(/[\\/:*?"<>|]+/g, " ") + ".pdf", text: t("ar.download") })
            ])
          ]),
          visual ? original : body,
          visual ? body : original,
          el("p", { class: "edition-return" }, [el("a", { href: "article.html?issue=" + a.issue, text: t("ar.backIssue", { n: a.issue }) + " →" })])
        ])
      );
      if (bk) bk.start();
    }

    get("id=eq." + id).then(function (r) {
      if (!r.length) return message(root, "ar.missing");
      a = r[0];
      paint();
      document.addEventListener("languagechange", paint);
    }, function () { message(root, "ar.error"); });
  }

  var n;
  if ((n = document.getElementById("ar-home"))) home(n);
  if ((n = document.getElementById("ar-list"))) list(n);
  if ((n = document.getElementById("ar-read"))) read(n);
})();
