/* Manage → Issues: the whole-issue PDFs that the public site offers as
   "read the issue" (article.html) and shows at read.html?flip=N.

   There is no table for this: the file name is the record. An issue lives at
   issues/issue-<number>.pdf in the public "articles" storage bucket, and the
   public page lists that folder for itself (js/articles.js), so uploading here
   is all it takes to publish an issue — nothing else on the site is edited.

   Issue 2 is not here: it is the heyzine page-flip book listed in FLIPBOOKS in
   js/articles.js. Uploading issue-2.pdf would do nothing visible. */
(function () {
  "use strict";

  var I18N = window.PerspectivesI18N;
  var DIR = "issues";
  var ctx = null, root = null, rows = [], msg = "", busy = false;

  var STRINGS = {
    en: {
      "mi.tab": "Issues",
      "mi.hint": "Each PDF here is one complete issue. The public site picks it up by itself: its “read the issue” button appears on the Articles page, and read.html?flip=N shows the pages.",
      "mi.addTitle": "Add or replace an issue",
      "mi.addHint": "Upload the print PDF. Same number again = replace that file.",
      "mi.number": "Issue number",
      "mi.numberHint": "Leave blank for the next issue.",
      "mi.choose": "Choose a PDF…",
      "mi.upload": "Upload",
      "mi.uploading": "Uploading…",
      "mi.empty": "No issues here yet. Upload the first PDF above.",
      "mi.no": "Issue", "mi.issueN": "Issue {n}",
      "mi.file": "File",
      "mi.size": "Size",
      "mi.updated": "Updated",
      "mi.actions": "Actions",
      "mi.open": "Open PDF",
      "mi.replace": "Replace",
      "mi.delete": "Delete",
      "mi.deleteAsk": "Delete the PDF for issue {n}? Its “read the issue” button disappears from the site.",
      "mi.uploaded": "Issue {n} uploaded.",
      "mi.deleted": "Issue {n} deleted.",
      "mi.badFile": "Choose a PDF file.",
      "mi.note": "Issue 2 is the heyzine flip-book, not a PDF: its link is in js/articles.js (FLIPBOOKS), so it cannot be replaced here.",
      "mi.needNumber": "The issue number must be a whole number above 0.",
      "mi.failed": "That did not work: {msg}"
    },
    zh: {
      "mi.tab": "期号",
      "mi.hint": "这里的每个 PDF 就是一整期。网站会自己识别：文章页出现该期的“在线翻页阅读”按钮，read.html?flip=N 打开内页。",
      "mi.addTitle": "添加或替换一期",
      "mi.addHint": "上传印刷用的 PDF。同一期号再传一次就是替换。",
      "mi.number": "期号",
      "mi.numberHint": "留空表示新增下一期。",
      "mi.choose": "选择 PDF…",
      "mi.upload": "上传",
      "mi.uploading": "上传中…",
      "mi.empty": "还没有任何期。先在上面上传第一个 PDF。",
      "mi.no": "期号", "mi.issueN": "第 {n} 期",
      "mi.file": "文件",
      "mi.size": "大小",
      "mi.updated": "更新时间",
      "mi.actions": "操作",
      "mi.open": "打开 PDF",
      "mi.replace": "替换",
      "mi.delete": "删除",
      "mi.deleteAsk": "删除第 {n} 期的 PDF？网站上该期的“在线翻页阅读”按钮会一起消失。",
      "mi.uploaded": "第 {n} 期已上传。",
      "mi.deleted": "第 {n} 期已删除。",
      "mi.badFile": "请选择 PDF 文件。",
      "mi.note": "第 2 期是 heyzine 翻页书，不是 PDF：链接写在 js/articles.js 的 FLIPBOOKS 里，不能在这里替换。",
      "mi.needNumber": "期号必须是大于 0 的整数。",
      "mi.failed": "操作失败：{msg}"
    },
    ja: {
      "mi.tab": "号",
      "mi.hint": "ここにある PDF がそれぞれ 1 号分です。公開ページは自動で拾います：記事ページに「オンラインで読む」ボタンが出て、read.html?flip=N でページを表示します。",
      "mi.addTitle": "号を追加・差し替え",
      "mi.addHint": "印刷用の PDF をアップロードしてください。同じ号番号なら差し替えになります。",
      "mi.number": "号番号",
      "mi.numberHint": "空欄なら次の号になります。",
      "mi.choose": "PDF を選択…",
      "mi.upload": "アップロード",
      "mi.uploading": "アップロード中…",
      "mi.empty": "まだ号がありません。上の欄から最初の PDF をアップロードしてください。",
      "mi.no": "号", "mi.issueN": "第{n}号",
      "mi.file": "ファイル",
      "mi.size": "サイズ",
      "mi.updated": "更新日時",
      "mi.actions": "操作",
      "mi.open": "PDF を開く",
      "mi.replace": "差し替え",
      "mi.delete": "削除",
      "mi.deleteAsk": "第{n}号の PDF を削除しますか？サイトの「オンラインで読む」ボタンも消えます。",
      "mi.uploaded": "第{n}号をアップロードしました。",
      "mi.deleted": "第{n}号を削除しました。",
      "mi.badFile": "PDF ファイルを選択してください。",
      "mi.note": "第2号は heyzine のページめくりで、PDF ではありません。リンクは js/articles.js の FLIPBOOKS にあります。",
      "mi.needNumber": "号番号は 1 以上の整数で入力してください。",
      "mi.failed": "失敗しました：{msg}"
    },
    ko: {
      "mi.tab": "호",
      "mi.hint": "여기 있는 PDF가 각각 한 호입니다. 공개 사이트가 알아서 가져갑니다: 기사 페이지에 '온라인으로 읽기' 버튼이 생기고, read.html?flip=N 에서 페이지를 보여 줍니다.",
      "mi.addTitle": "호 추가 또는 교체",
      "mi.addHint": "인쇄용 PDF를 올리세요. 같은 호 번호로 다시 올리면 교체됩니다.",
      "mi.number": "호 번호",
      "mi.numberHint": "비워 두면 다음 호가 됩니다.",
      "mi.choose": "PDF 선택…",
      "mi.upload": "업로드",
      "mi.uploading": "업로드 중…",
      "mi.empty": "아직 호가 없습니다. 위에서 첫 PDF를 올려 주세요.",
      "mi.no": "호", "mi.issueN": "제{n}호",
      "mi.file": "파일",
      "mi.size": "크기",
      "mi.updated": "수정 시각",
      "mi.actions": "작업",
      "mi.open": "PDF 열기",
      "mi.replace": "교체",
      "mi.delete": "삭제",
      "mi.deleteAsk": "제{n}호 PDF를 삭제할까요? 사이트의 '온라인으로 읽기' 버튼도 사라집니다.",
      "mi.uploaded": "제{n}호를 올렸습니다.",
      "mi.deleted": "제{n}호를 삭제했습니다.",
      "mi.badFile": "PDF 파일을 선택하세요.",
      "mi.note": "제2호는 heyzine 페이지 넘김 책이며 PDF가 아닙니다. 링크는 js/articles.js 의 FLIPBOOKS 에 있습니다.",
      "mi.needNumber": "호 번호는 0보다 큰 정수여야 합니다.",
      "mi.failed": "실패했습니다: {msg}"
    }
  };

  function merge() {
    if (!I18N || !I18N.translations) return;
    Object.keys(STRINGS).forEach(function (lang) {
      var dict = I18N.translations[lang] || (I18N.translations[lang] = {});
      Object.keys(STRINGS[lang]).forEach(function (k) {
        if (!Object.prototype.hasOwnProperty.call(dict, k)) dict[k] = STRINGS[lang][k];
      });
    });
  }
  merge();

  function t(k, v) { return ctx.t(k, v); }
  function el(tag, attrs, kids) { return ctx.el(tag, attrs, kids); }
  function errText(e) { return (e && (e.message || e.error_description || e.error)) || String(e); }
  function bucket() { return ctx.sb.storage.from("articles"); }
  function pathFor(n) { return DIR + "/issue-" + n + ".pdf"; }
  function publicUrl(p) { return bucket().getPublicUrl(p).data.publicUrl; }
  function mb(bytes) {
    if (!bytes) return "—";
    return (bytes / 1048576 >= 1 ? (bytes / 1048576).toFixed(1) : (bytes / 1024).toFixed(0)) + (bytes / 1048576 >= 1 ? " MB" : " KB");
  }

  function nextNo() {
    var top = rows.reduce(function (m, r) { return Math.max(m, r.no); }, 0);
    return top + 1;
  }

  function load() {
    return bucket().list(DIR, { limit: 100, offset: 0 }).then(function (r) {
      if (r.error) throw r.error;
      rows = (r.data || []).map(function (o) {
        var m = /^issue-([0-9]+)\.pdf$/i.exec(o.name || "");
        if (!m) return null;
        var n = parseInt(m[1], 10);
        return { no: n, path: pathFor(n), size: o.metadata && o.metadata.size, updated: o.updated_at || o.created_at };
      }).filter(Boolean).sort(function (a, b) { return b.no - a.no; });
    });
  }

  function upload(no, file) {
    if (busy) return;
    busy = true;
    msg = t("mi.uploading");
    paint();
    bucket().upload(pathFor(no), file, { cacheControl: "3600", upsert: true, contentType: "application/pdf" })
      .then(function (r) {
        if (r.error) throw r.error;
        return load();
      })
      .then(function () {
        busy = false;
        msg = t("mi.uploaded", { n: no });
        paint();
      }, function (e) {
        busy = false;
        msg = t("mi.failed", { msg: errText(e) });
        paint();
      });
  }

  function remove(no) {
    if (!window.confirm(t("mi.deleteAsk", { n: no }))) return;
    busy = true;
    msg = "";
    paint();
    bucket().remove([pathFor(no)]).then(function (r) {
      if (r.error) throw r.error;
      return load();
    }).then(function () {
      busy = false;
      msg = t("mi.deleted", { n: no });
      paint();
    }, function (e) {
      busy = false;
      msg = t("mi.failed", { msg: errText(e) });
      paint();
    });
  }

  function form() {
    var num = el("input", { type: "number", id: "mi-no", min: "1", step: "1", class: "mi-num", inputmode: "numeric",
      placeholder: String(nextNo()), "aria-label": t("mi.number") });
    var file = el("input", { type: "file", id: "mi-file", accept: "application/pdf,.pdf", "aria-label": t("mi.choose") });
    var go = el("button", { type: "button", class: "r-btn", text: t("mi.upload"), disabled: busy });
    var status = el("p", { class: "r-note", role: "status", text: msg });

    go.addEventListener("click", function () {
      var pick = file.files && file.files[0];
      if (!pick) { status.textContent = t("mi.badFile"); status.className = "r-error"; return; }
      var n = num.value ? parseInt(num.value, 10) : nextNo();
      if (!n || n < 1) { status.textContent = t("mi.needNumber"); status.className = "r-error"; return; }
      upload(n, pick);
    });
    // Enter in the number field should not submit anything else on the page.
    num.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); go.click(); } });

    return el("div", { class: "mi-add" }, [
      el("h2", { text: t("mi.addTitle") }),
      el("p", { class: "r-note", text: t("mi.addHint") }),
      el("div", { class: "mi-add-row" }, [
        el("div", { class: "mi-field" }, [el("label", { for: "mi-no", text: t("mi.number") }), num]),
        el("div", { class: "mi-field" }, [el("label", { for: "mi-file", text: t("mi.choose") }), file]),
        go
      ]),
      el("p", { class: "r-note", text: t("mi.numberHint") }),
      status
    ]);
  }

  function table() {
    if (!rows.length) return el("p", { class: "r-muted", text: t("mi.empty") });
    return el("div", { class: "r-tablewrap" }, [
      el("table", { class: "r-table mi-table" }, [
        el("thead", {}, [el("tr", {}, [
          el("th", { text: t("mi.no") }),
          el("th", { text: t("mi.file") }),
          el("th", { text: t("mi.size") }),
          el("th", { text: t("mi.updated") }),
          el("th", { text: t("mi.actions") })
        ])]),
        el("tbody", {}, rows.map(function (r) {
          var url = publicUrl(r.path);
          return el("tr", {}, [
            el("td", {}, [el("b", { text: t("mi.issueN", { n: r.no }) })]),
            el("td", { class: "mi-name", text: DIR + "/issue-" + r.no + ".pdf" }),
            el("td", { class: "r-nowrap", text: mb(r.size) }),
            el("td", { class: "r-nowrap", text: ctx.when(r.updated) }),
            el("td", { class: "mi-acts" }, [
              el("a", { class: "r-btn r-btn--small r-btn--ghost", href: url, target: "_blank", rel: "noopener", text: t("mi.open") }),
              " ",
              el("button", { type: "button", class: "r-link", text: t("mi.delete"), disabled: busy, on: { click: function () { remove(r.no); } } })
            ])
          ]);
        }))
      ])
    ]);
  }

  function paint() {
    if (!root) return;
    root.replaceChildren(el("section", { class: "mi" }, [
      el("div", { class: "r-head" }, [el("h1", { text: t("mi.tab") })]),
      el("p", { class: "r-muted", text: t("mi.hint") }),
      form(),
      el("hr", { class: "mi-rule" }),
      table(),
      el("p", { class: "r-note mi-foot", text: t("mi.note") })
    ]));
  }

  window.PerspectivesIssuesAdmin = {
    mount: function (node, c) {
      ctx = c; root = node;
      merge();
      root.replaceChildren(el("p", { class: "r-muted", text: "…" }));
      load().then(paint, function (e) {
        root.replaceChildren(el("p", { class: "r-error", text: t("mi.failed", { msg: errText(e) }) }));
      });
    },
    repaint: function () { paint(); }
  };
})();
