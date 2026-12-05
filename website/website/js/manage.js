/* Perspectives admin console (manage.html): articles, people and roles.
 *
 * Editors and admins get here: editors see the Articles tab
 * (js/manage-articles.js); only admins see People and roles. Signs in with Supabase Auth in the browser and reads
 * profiles with the public key; row level security is what actually decides
 * whether the rows come back. Changing a role goes through the set_role RPC,
 * which is admin-only on the database side too.
 *
 * 界面文案跟随站内语言（lang.js）：字典键以 mg. 开头，这里合并进
 * PerspectivesI18N.translations，切换语言时整页重绘。
 */
(function () {
  "use strict";

  var SUPABASE_URL = (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? "https://itnylaavtwmhvzepmxrt.supabase.co" : location.origin + "/sb");
  var SUPABASE_KEY = "sb_publishable_zrfDWNTiHJSEdaK4lxlo3Q_3vz08ZR_"; // public by design
  var sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { storageKey: "sb-itnylaavtwmhvzepmxrt-auth-token" } });

  var I18N = window.PerspectivesI18N;
  var LOCALES = { en: "en-GB", zh: "zh-CN", ja: "ja-JP", ko: "ko-KR" };

  var STRINGS = {
    en: {
      "mg.title": "Manage | Perspectives",
      "mg.tabRecruitment": "Join applications",
      "mg.recUnavailable": "The recruitment tools could not be loaded. Reload the page and try again.",
      "mg.heading": "People and roles",
      "mg.hint": "Everyone starts as a reader. Editors see submissions, change their status and download the files; admins can also change roles.",
      "mg.colEmail": "Email",
      "mg.colUsername": "Username",
      "mg.colJoined": "Joined",
      "mg.colRole": "Role",
      "mg.colActions": "Actions",
      "mg.remove": "Remove",
      "mg.you": "You",
      "mg.removeTitle": "Remove this account?",
      "mg.removeBody": "This permanently deletes {email}'s sign-in account and profile. It cannot be undone.",
      "mg.removeCheck": "I understand this account will be permanently deleted.",
      "mg.removeConfirm": "Remove account",
      "mg.cancel": "Cancel",
      "mg.removing": "Removing…",
      "mg.removed": "Account removed.",
      "mg.removeSelf": "You cannot remove your own account.",
      "mg.err.self": "You cannot remove your own account.",
      "mg.err.lastAdmin": "This is the last admin account. Promote another admin first.",
      "mg.err.forbidden": "Only admins can remove accounts.",
      "mg.err.notFound": "That account no longer exists.",
      "mg.err.removeFailed": "The account could not be removed. Please try again.",
      "mg.err.auth": "Sign in again to remove an account.",
      "mg.err.setup": "Account removal is not set up on this server yet.",
      "mg.err.method": "Use POST.",
      "mg.err.action": "Unknown action.",
      "mg.err.input": "That account id is not valid.",
      "mg.err.generic": "Could not reach the server. Try again.",
      "mg.search": "Search by username or email",
      "mg.matches": "{n} of {total}",
      "mg.noMatch": "No member matches that search.",
      "mg.changed": "Changed",
      "mg.roleFor": "Role for {email}",
      "mg.signOut": "Sign out",
      "mg.loading": "Loading…",
      "mg.error": "Something went wrong: {msg}",
      "mg.role.reader": "Reader",
      "mg.role.writer": "Writer",
      "mg.role.editor": "Editor",
      "mg.role.admin": "Admin"
    },
    zh: {
      "mg.title": "管理 | Perspectives",
      "mg.tabRecruitment": "申请加入成员",
      "mg.recUnavailable": "招募工具未能加载。请刷新页面后重试。",
      "mg.heading": "成员与角色",
      "mg.hint": "每个人默认都是读者。编辑可以查看投稿、修改状态并下载文件；管理员还可以调整角色。",
      "mg.colEmail": "邮箱",
      "mg.colUsername": "用户名",
      "mg.colJoined": "加入时间",
      "mg.colRole": "角色",
      "mg.colActions": "操作",
      "mg.remove": "移除",
      "mg.you": "你",
      "mg.removeTitle": "移除此账号？",
      "mg.removeBody": "这会永久删除 {email} 的登录账号和资料，且无法撤销。",
      "mg.removeCheck": "我明白此账号将被永久删除。",
      "mg.removeConfirm": "移除账号",
      "mg.cancel": "取消",
      "mg.removing": "正在移除…",
      "mg.removed": "账号已移除。",
      "mg.removeSelf": "不能移除你自己的账号。",
      "mg.err.self": "不能移除你自己的账号。",
      "mg.err.lastAdmin": "这是最后一个管理员账号，请先提升另一位管理员。",
      "mg.err.forbidden": "只有管理员可以移除账号。",
      "mg.err.notFound": "该账号已不存在。",
      "mg.err.removeFailed": "账号未能移除，请重试。",
      "mg.err.auth": "登录状态已失效，请重新登录后再试。",
      "mg.err.setup": "服务器尚未配置账号移除功能。",
      "mg.err.method": "请使用 POST 请求。",
      "mg.err.action": "未知操作。",
      "mg.err.input": "账号 ID 无效。",
      "mg.err.generic": "无法连接服务器，请重试。",
      "mg.search": "搜索用户名或邮箱",
      "mg.matches": "{n} / 共 {total} 人",
      "mg.noMatch": "没有匹配的成员。",
      "mg.changed": "已更新",
      "mg.roleFor": "{email} 的角色",
      "mg.signOut": "退出登录",
      "mg.loading": "加载中…",
      "mg.error": "出错了：{msg}",
      "mg.role.reader": "读者",
      "mg.role.writer": "作者",
      "mg.role.editor": "编辑",
      "mg.role.admin": "管理员"
    },
    ja: {
      "mg.title": "管理 | Perspectives",
      "mg.tabRecruitment": "参加応募",
      "mg.recUnavailable": "募集ツールを読み込めませんでした。ページを再読み込みしてください。",
      "mg.heading": "メンバーと役割",
      "mg.hint": "全員が最初は読者です。編集者は投稿の閲覧・ステータス変更・ファイルのダウンロードができ、管理者は役割も変更できます。",
      "mg.colEmail": "メールアドレス",
      "mg.colUsername": "ユーザー名",
      "mg.colJoined": "参加日",
      "mg.colRole": "役割",
      "mg.colActions": "操作",
      "mg.remove": "削除",
      "mg.you": "あなた",
      "mg.removeTitle": "このアカウントを削除しますか？",
      "mg.removeBody": "{email} のログインアカウントとプロフィールを完全に削除します。元に戻せません。",
      "mg.removeCheck": "このアカウントが完全に削除されることを理解しました。",
      "mg.removeConfirm": "アカウントを削除",
      "mg.cancel": "キャンセル",
      "mg.removing": "削除中…",
      "mg.removed": "アカウントを削除しました。",
      "mg.removeSelf": "自分のアカウントは削除できません。",
      "mg.err.self": "自分のアカウントは削除できません。",
      "mg.err.lastAdmin": "最後の管理者アカウントです。先に別の管理者を設定してください。",
      "mg.err.forbidden": "アカウントを削除できるのは管理者だけです。",
      "mg.err.notFound": "そのアカウントは存在しません。",
      "mg.err.removeFailed": "アカウントを削除できませんでした。もう一度お試しください。",
      "mg.err.auth": "ログインの有効期限が切れました。再度ログインしてください。",
      "mg.err.setup": "このサーバーではアカウント削除がまだ設定されていません。",
      "mg.err.method": "POST を使用してください。",
      "mg.err.action": "不明な操作です。",
      "mg.err.input": "アカウント ID が正しくありません。",
      "mg.err.generic": "サーバーに接続できません。もう一度お試しください。",
      "mg.search": "ユーザー名またはメールで検索",
      "mg.matches": "{n} / {total} 人",
      "mg.noMatch": "該当するメンバーはいません。",
      "mg.changed": "変更しました",
      "mg.roleFor": "{email} の役割",
      "mg.signOut": "ログアウト",
      "mg.loading": "読み込み中…",
      "mg.error": "エラーが発生しました：{msg}",
      "mg.role.reader": "読者",
      "mg.role.writer": "投稿者",
      "mg.role.editor": "編集者",
      "mg.role.admin": "管理者"
    },
    ko: {
      "mg.title": "관리 | Perspectives",
      "mg.tabRecruitment": "참여 지원",
      "mg.recUnavailable": "채용 도구를 불러오지 못했습니다. 페이지를 새로고침한 뒤 다시 시도해 주세요.",
      "mg.heading": "멤버와 역할",
      "mg.hint": "모든 사용자는 독자로 시작합니다. 편집자는 투고를 보고 상태를 바꾸며 파일을 내려받을 수 있고, 관리자는 역할도 바꿀 수 있습니다.",
      "mg.colEmail": "이메일",
      "mg.colUsername": "사용자 이름",
      "mg.colJoined": "가입일",
      "mg.colRole": "역할",
      "mg.colActions": "작업",
      "mg.remove": "삭제",
      "mg.you": "나",
      "mg.removeTitle": "이 계정을 삭제할까요?",
      "mg.removeBody": "{email}의 로그인 계정과 프로필을 영구적으로 삭제합니다. 되돌릴 수 없습니다.",
      "mg.removeCheck": "이 계정이 영구적으로 삭제됨을 이해합니다.",
      "mg.removeConfirm": "계정 삭제",
      "mg.cancel": "취소",
      "mg.removing": "삭제 중…",
      "mg.removed": "계정을 삭제했습니다.",
      "mg.removeSelf": "자신의 계정은 삭제할 수 없습니다.",
      "mg.err.self": "자신의 계정은 삭제할 수 없습니다.",
      "mg.err.lastAdmin": "마지막 관리자 계정입니다. 먼저 다른 관리자를 지정하세요.",
      "mg.err.forbidden": "관리자만 계정을 삭제할 수 있습니다.",
      "mg.err.notFound": "해당 계정이 더 이상 존재하지 않습니다.",
      "mg.err.removeFailed": "계정을 삭제하지 못했습니다. 다시 시도해 주세요.",
      "mg.err.auth": "로그인이 만료되었습니다. 다시 로그인해 주세요.",
      "mg.err.setup": "이 서버에는 계정 삭제 기능이 아직 설정되지 않았습니다.",
      "mg.err.method": "POST를 사용하세요.",
      "mg.err.action": "알 수 없는 작업입니다.",
      "mg.err.input": "계정 ID가 올바르지 않습니다.",
      "mg.err.generic": "서버에 연결하지 못했습니다. 다시 시도해 주세요.",
      "mg.search": "사용자 이름 또는 이메일 검색",
      "mg.matches": "{n} / 전체 {total}명",
      "mg.noMatch": "일치하는 멤버가 없습니다.",
      "mg.changed": "변경됨",
      "mg.roleFor": "{email}의 역할",
      "mg.signOut": "로그아웃",
      "mg.loading": "불러오는 중…",
      "mg.error": "문제가 발생했습니다: {msg}",
      "mg.role.reader": "독자",
      "mg.role.writer": "작성자",
      "mg.role.editor": "편집자",
      "mg.role.admin": "관리자"
    }
  };

  (function mergeStrings() {
    if (!I18N || !I18N.translations) return;
    Object.keys(STRINGS).forEach(function (lang) {
      var dict = I18N.translations[lang] || (I18N.translations[lang] = {});
      Object.keys(STRINGS[lang]).forEach(function (key) {
        if (!Object.prototype.hasOwnProperty.call(dict, key)) dict[key] = STRINGS[lang][key];
      });
    });
  })();

  function lang() { return (I18N && I18N.current) || "en"; }

  function t(key, vars) {
    var all = (I18N && I18N.translations) || {};
    var dict = all[lang()] || {};
    var fallback = all.en || STRINGS.en;
    var text = Object.prototype.hasOwnProperty.call(dict, key) ? dict[key]
      : (Object.prototype.hasOwnProperty.call(fallback, key) ? fallback[key] : (STRINGS.en[key] || key));
    if (vars) {
      text = String(text).replace(/\{(\w+)\}/g, function (m, name) {
        return vars[name] != null ? vars[name] : m;
      });
    }
    return text;
  }

  var ROLE_CODES = ["reader", "writer", "editor", "admin"];

  function roleName(code) { return t("mg.role." + code); }

  var app = document.getElementById("app");
  var meEl = document.getElementById("me");
  var state = { user: null, role: null, people: null, query: "", tab: "articles" };

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "on") Object.keys(attrs.on).forEach(function (ev) { n.addEventListener(ev, attrs.on[ev]); });
      else if (attrs[k] !== false && attrs[k] != null) n.setAttribute(k, attrs[k] === true ? "" : attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }

  function when(iso) {
    var d = new Date(iso);
    var locale = LOCALES[lang()] || "en-GB";
    return d.toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" }) + " " +
      d.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
  }

  function errorBox(msg) {
    return el("p", { class: "r-error", role: "alert", text: msg });
  }

  function fold(value) {
    var s = String(value || "");
    if (s.normalize) s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return s.toLowerCase();
  }

  /* ---------------- header line (email · role, sign out) ---------------- */

  function header() {
    meEl.replaceChildren(
      el("span", { text: (state.user.email || "") + " · " + roleName(state.role) }),
      el("button", { type: "button", class: "r-link", text: t("mg.signOut"), on: { click: function () {
        sb.auth.signOut().then(function () {
          if (window.PerspectivesAuthNav) window.PerspectivesAuthNav.refresh();
          window.location.replace("index.html");
        });
      } } })
    );
  }

  /* ---------------- people and roles ---------------- */

  var peopleNotice = "";

  function removeAccount(p) {
    var errEl = el("p", { class: "r-error", role: "alert" });
    var box = el("input", { type: "checkbox", id: "r-remove-ok" });
    var cancel = el("button", { type: "button", class: "r-btn r-btn--ghost", text: t("mg.cancel") });
    var confirm = el("button", { type: "button", class: "r-btn r-btn--danger", text: t("mg.removeConfirm"), disabled: true });
    var dialog = el("dialog", { class: "r-dialog", "aria-labelledby": "r-remove-title" }, [
      el("div", { class: "r-dialog__body" }, [
        el("h2", { id: "r-remove-title", text: t("mg.removeTitle") }),
        el("p", { text: t("mg.removeBody", { email: p.email || p.id }) }),
        el("label", { class: "r-dialog__check", for: "r-remove-ok" }, [
          box,
          el("span", { text: t("mg.removeCheck") })
        ]),
        errEl
      ]),
      el("div", { class: "r-dialog__actions" }, [cancel, confirm])
    ]);

    box.addEventListener("change", function () { confirm.disabled = !box.checked; });
    cancel.addEventListener("click", function () { dialog.close(); });
    confirm.addEventListener("click", function () {
      if (!box.checked) return;
      confirm.disabled = true;
      cancel.disabled = true;
      confirm.textContent = t("mg.removing");
      errEl.textContent = "";
      getToken().then(function (token) {
        return fetch("/api/admin-user", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
          body: JSON.stringify({ action: "delete", user_id: p.id })
        });
      }).then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          if (!res.ok) throw data;
          state.people = (state.people || []).filter(function (x) { return x.id !== p.id; });
          peopleNotice = "mg.removed";
          dialog.close();
          render();
        });
      }).catch(function (err) {
        errEl.textContent = err && err.key ? t(err.key) : t("mg.err.generic");
        confirm.disabled = false;
        cancel.disabled = false;
        confirm.textContent = t("mg.removeConfirm");
      });
    });
    dialog.addEventListener("close", function () { dialog.remove(); });
    document.body.appendChild(dialog);
    dialog.showModal();
    box.focus();
  }

  function memberRow(p) {
    var sel = el("select", { "aria-label": t("mg.roleFor", { email: p.email || p.id }) }, ROLE_CODES.map(function (code) {
      return el("option", { value: code, selected: code === p.role, text: roleName(code) });
    }));
    var note = el("span", { class: "r-muted" });
    sel.addEventListener("change", function () {
      sel.disabled = true;
      sb.rpc("set_role", { target: p.id, new_role: sel.value }).then(function (r) {
        sel.disabled = false;
        if (r.error) { note.textContent = r.error.message; sel.value = p.role; }
        else { p.role = sel.value; note.textContent = t("mg.changed"); }
      });
    });
    return el("tr", {}, [
      el("td", { text: p.email || "—" }),
      el("td", { text: p.username || "—" }),
      el("td", { class: "r-nowrap", text: when(p.created_at) }),
      el("td", {}, [sel, " ", note]),
      el("td", {}, [
        p.id === state.user.id
          ? el("span", { class: "r-muted", text: t("mg.you"), title: t("mg.removeSelf") })
          : el("button", { type: "button", class: "r-link r-danger", text: t("mg.remove"), on: { click: function () {
              removeAccount(p);
            } } })
      ])
    ]);
  }

  function rolesView() {
    var people = state.people || [];
    var tbody = el("tbody");
    var count = el("span", { class: "r-muted", "aria-live": "polite" });
    var search = el("input", {
      type: "search", id: "m-member-search", class: "r-search",
      placeholder: t("mg.search"), "aria-label": t("mg.search"),
      autocomplete: "off", spellcheck: "false"
    });
    search.value = state.query;

    function paint() {
      state.query = search.value;
      if (!people.length) {
        tbody.replaceChildren(el("tr", {}, [el("td", { colspan: "5", class: "r-muted", text: "—" })]));
        count.textContent = "";
        return;
      }
      var q = fold(state.query.trim());
      var hits = !q ? people : people.filter(function (p) {
        return fold(p.username).indexOf(q) >= 0 || fold(p.email).indexOf(q) >= 0;
      });
      tbody.replaceChildren.apply(tbody, hits.length
        ? hits.map(memberRow)
        : [el("tr", {}, [el("td", { colspan: "5", class: "r-muted", text: t("mg.noMatch") })])]);
      count.textContent = q ? t("mg.matches", { n: hits.length, total: people.length }) : "";
    }

    search.addEventListener("input", paint);

    var table = el("table", { class: "r-table" }, [
      el("thead", {}, [el("tr", {}, [t("mg.colEmail"), t("mg.colUsername"), t("mg.colJoined"), t("mg.colRole"), t("mg.colActions")].map(function (h) {
        return el("th", { text: h });
      }))]),
      tbody
    ]);

    paint();
    var head = [
      el("h1", { text: t("mg.heading") }),
      el("p", { class: "r-muted", text: t("mg.hint") })
    ];
    if (peopleNotice) {
      head.push(el("p", { class: "r-note", role: "status", text: t(peopleNotice) }));
      peopleNotice = "";
    }
    return el("section", { class: "r-members" }, head.concat([
      el("div", { class: "r-members-tools" }, [search, count]),
      el("div", { class: "r-tablewrap" }, [table])
    ]));
  }

  // Tabs: Articles; People (admins only); Join applications (editors and admins).
  var ART = window.PerspectivesArticlesAdmin;
  var artNode = document.createElement("div");
  var artMounted = false;
  var REC = window.PerspectivesRecruitmentAdmin;
  var recNode = document.createElement("div");
  var recMounted = false;
  // Issues: the whole-issue PDFs that the public "read the issue" buttons open.
  var ISS = window.PerspectivesIssuesAdmin;
  var issNode = document.createElement("div");
  var issMounted = false;

  function getToken() {
    return sb.auth.getSession().then(function (res) {
      return res && res.data && res.data.session ? res.data.session.access_token : "";
    });
  }

  function tabsBar() {
    var tabs = [["articles", "mg.tabArticles"], ["issues", "mi.tab"]];
    if (state.role === "admin") tabs.push(["people", "mg.tabPeople"]);
    tabs.push(["recruitment", "mg.tabRecruitment"]);
    return el("div", { class: "r-tabs" }, tabs.map(function (tb) {
      return el("button", { type: "button", class: "r-tab" + (state.tab === tb[0] ? " is-on" : ""), text: t(tb[1]), on: { click: function () {
        state.tab = tb[0]; render();
      } } });
    }));
  }

  function render() {
    header();
    if (state.tab === "issues") {
      app.replaceChildren(tabsBar(), issNode);
      if (!ISS) return;
      if (!issMounted) { issMounted = true; ISS.mount(issNode, { sb: sb, t: t, el: el, when: when }); }
      else ISS.repaint();
      return;
    }
    if (state.tab === "people" && state.role === "admin") {
      app.replaceChildren(tabsBar(), rolesView());
      return;
    }
    if (state.tab === "recruitment") {
      app.replaceChildren(tabsBar(), recNode);
      if (!REC) {
        recNode.replaceChildren(el("p", { class: "r-error", role: "alert", text: t("mg.recUnavailable") }));
        return;
      }
      if (!recMounted) {
        recMounted = true;
        REC.mount(recNode, { t: t, el: el, when: when, lang: lang, token: getToken });
      } else {
        REC.repaint();
      }
      return;
    }
    app.replaceChildren(tabsBar(), artNode);
    if (!ART) return;
    if (!artMounted) { artMounted = true; ART.mount(artNode, { sb: sb, t: t, el: el, when: when, url: SUPABASE_URL, from: new URLSearchParams(location.search).get("from") }); }
    else ART.repaint();
  }

  function fail(err) {
    meEl.replaceChildren();
    app.replaceChildren(errorBox(t("mg.error", { msg: err && err.message ? err.message : String(err) })));
  }

  function boot() {
    sb.auth.getUser().then(function (res) {
      var user = res.data && res.data.user;
      if (!user) {
        // Manage is an admin tool; send signed-out visitors through the account
        // page so they come back here after signing in.
        window.location.replace("account.html?next=manage.html");
        return;
      }
      state.user = user;
      if (window.PerspectivesAuthNav) window.PerspectivesAuthNav.refresh();
      return sb.from("profiles").select("role").eq("id", user.id).maybeSingle().then(function (p) {
        if (p.error) { fail(p.error); return; }
        state.role = p.data ? p.data.role : "reader";
        if (state.role !== "admin" && state.role !== "editor") { window.location.replace("index.html"); return; }
        try {
          localStorage.setItem("perspectives:nav-role", JSON.stringify({ id: user.id, role: state.role }));
        } catch (e) { /* storage blocked */ }
        if (state.role !== "admin") { state.people = []; render(); return; }
        return sb.from("profiles").select("id,email,username,role,created_at").order("created_at").then(function (res) {
          if (res.error) { fail(res.error); return; }
          state.people = res.data || [];
          render();
        });
      });
    }).catch(fail);
  }

  /* 语言切换：整页重绘，搜索框中已输入的内容保留 */
  document.addEventListener("languagechange", function () {
    if (state.user) render();
  });

  if (I18N && I18N.setLanguage) I18N.setLanguage(I18N.current || "en");

  boot();
})();
