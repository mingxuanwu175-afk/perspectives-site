  // ---------------------------------------------------------------------------
  // A PDF shown as a book: the right sheet turns around the spine and the next
  // spread shows through, the way heyzine shows issue 2. Every page is rendered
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
      var availH = Math.max(380, Math.min(1000, Math.round(window.innerHeight - top - (fs ? 22 : 108))));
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

    // With only one page showing, the book sits in the middle of the frame
    // instead of hanging off to the right.
    function markView() {
      if (viewBox) viewBox.classList.toggle("is-cover", coverAlone && view === 0);
    }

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
        // What shows underneath while the sheet swings.
        if (to === 0 || view === 0) { if (viewBox) viewBox.classList.toggle("is-cover", to === 0); }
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

    // Called after the node is in the page, so the frame can be measured.
    function start() {
      if (started) { refit(); return; }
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

  // The issue reader: issue 2 is the heyzine book, every other issue is a PDF.
  function flip(root, n) {
    var book = FLIPBOOKS[n];
    var pdf = ISSUE_PDFS[n] || "";
    var bk = null;

    function crumbs() {
      return el("nav", { class: "ar-crumbs", "aria-label": "Breadcrumb" }, [
        el("a", { href: "index.html", text: "Perspectives" }), " › ",
        el("a", { href: "article.html", text: t("ar.articles") }), " › ",
        el("a", { href: "article.html?issue=" + n, text: t("ar.issueN", { n: n }) })
      ]);
    }

    function paint() {
      document.title = t("ar.flipTitle", { n: n }) + " | Perspectives";
      var body;
      if (book) {
        body = el("div", { class: "ar-flip" }, [
          el("iframe", { src: book.url, title: t("ar.flipTitle", { n: n }), allowfullscreen: "", allow: "fullscreen", loading: "lazy" })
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
            el("p", { class: "ar-read-stand", text: book ? t("ar.flipNote") : t("ar.flipPdfNote") })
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
      var body;
      if (pdf) {
        // The article is the PDF itself, so it opens in the same book as an issue.
        if (!bk) bk = createBook(pdf, { coverAlone: false });
        body = bk.node;
      } else {
        body = el("div", { class: "ar-read-plain" }, [cover(a, "ar-read-cover")]);
      }
      root.replaceChildren(
        el("nav", { class: "ar-crumbs", "aria-label": "Breadcrumb" }, [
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
            a.standfirst ? el("p", { class: "ar-read-stand", text: a.standfirst }) : null
          ]),
          body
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
