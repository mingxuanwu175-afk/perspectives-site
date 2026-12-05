/* Perspectives: change_password.html. Set a new password for the account.
 *
 * Signed in (the account page links here): supabase.auth.updateUser changes the
 * password at once, then we go back to account.html?pw=1 for the confirmation.
 *
 * Signed out (the sign-in page's "forgot password" links here): we email a
 * reset link (Supabase resetPasswordForEmail). The link proves the person owns
 * the mailbox and brings them back here signed in, where they set the new
 * password. (An earlier version set the password for any typed email with no
 * proof, which let anyone take over any account, admins included.)
 */
(function () {
  "use strict";

  var sb = window.supabase.createClient(
    (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? "https://itnylaavtwmhvzepmxrt.supabase.co" : location.origin + "/sb"),
    "sb_publishable_zrfDWNTiHJSEdaK4lxlo3Q_3vz08ZR_", // public by design
    { auth: { storageKey: "sb-itnylaavtwmhvzepmxrt-auth-token" } }
  );
  var MIN = 8;

  var WORDS = {
    en: {
      "cp.sendLink": "Email me a reset link", "cp.linkHint": "Enter the email you registered with. We will send you a link; open it to choose a new password.", "cp.linkSent": "Sent. Open the link in the email to choose a new password (check spam too).",
      "page.changePassword": "Change password | Perspectives",
      "cp.title": "Change password",
      "cp.hint": "Enter the email you registered with and choose a new password.",
      "cp.hintSet": "Choose a new password for this account.",
      "cp.email": "Registered email address",
      "cp.newPassword": "New password (8+ characters)",
      "cp.confirmPassword": "Confirm new password",
      "cp.submit": "Save new password",
      "cp.err.email": "Please give the email address you registered with.",
      "cp.err.short": "The password needs at least 8 characters.",
      "cp.err.match": "Passwords do not match.",
      "cp.err.noaccount": "No account uses that email address.",
      "cp.err.same": "The new password must be different from the old one.",
      "cp.err.rate": "Too many attempts just now. Wait a few minutes and try again.",
      "cp.err.other": "Something went wrong. Please try again."
    },
    zh: {
      "cp.sendLink": "发送重置链接", "cp.linkHint": "填写注册邮箱，我们会发一个链接，打开后设置新密码。", "cp.linkSent": "已发送。打开邮件里的链接设置新密码（也看看垃圾邮件）。",
      "page.changePassword": "修改密码 | Perspectives",
      "cp.title": "修改密码",
      "cp.hint": "填写注册邮箱并设置新密码。",
      "cp.hintSet": "为当前账号设置新密码。",
      "cp.email": "注册邮箱地址",
      "cp.newPassword": "新密码（至少 8 位）",
      "cp.confirmPassword": "再次输入密码",
      "cp.submit": "确认修改",
      "cp.err.email": "请填写注册时使用的邮箱地址。",
      "cp.err.short": "密码至少要 8 位。",
      "cp.err.match": "两次输入密码必须相同",
      "cp.err.noaccount": "该邮箱尚未注册。",
      "cp.err.same": "新密码不能与旧密码相同。",
      "cp.err.rate": "尝试次数太多，请过几分钟再试。",
      "cp.err.other": "出了点问题，请再试一次。"
    },
    ja: {
      "cp.sendLink": "リセット用リンクを送る", "cp.linkHint": "登録したメールアドレスを入力してください。リンクを送るので、開いて新しいパスワードを設定します。", "cp.linkSent": "送信しました。メールのリンクを開いてください（迷惑メールも確認）。",
      "page.changePassword": "パスワード変更 | Perspectives",
      "cp.title": "パスワードを変更",
      "cp.hint": "登録したメールアドレスを入力し、新しいパスワードを設定します。",
      "cp.hintSet": "このアカウントの新しいパスワードを設定します。",
      "cp.email": "登録メールアドレス",
      "cp.newPassword": "新しいパスワード（8文字以上）",
      "cp.confirmPassword": "新しいパスワード（確認）",
      "cp.submit": "変更を保存",
      "cp.err.email": "登録したメールアドレスを入力してください。",
      "cp.err.short": "パスワードは8文字以上にしてください。",
      "cp.err.match": "パスワードが一致しません。",
      "cp.err.noaccount": "このメールアドレスのアカウントはありません。",
      "cp.err.same": "新しいパスワードは現在のものと違うものにしてください。",
      "cp.err.rate": "試行回数が多すぎます。数分後にもう一度お試しください。",
      "cp.err.other": "問題が起きました。もう一度お試しください。"
    },
    ko: {
      "cp.sendLink": "재설정 링크 보내기", "cp.linkHint": "가입한 이메일을 입력하세요. 링크를 보내 드리면 열어서 새 비밀번호를 정합니다.", "cp.linkSent": "보냈습니다. 메일의 링크를 열어 새 비밀번호를 정하세요(스팸함도 확인).",
      "page.changePassword": "비밀번호 변경 | Perspectives",
      "cp.title": "비밀번호 변경",
      "cp.hint": "가입한 이메일 주소를 입력하고 새 비밀번호를 설정합니다.",
      "cp.hintSet": "이 계정의 새 비밀번호를 설정합니다.",
      "cp.email": "가입한 이메일 주소",
      "cp.newPassword": "새 비밀번호 (8자 이상)",
      "cp.confirmPassword": "새 비밀번호 확인",
      "cp.submit": "변경 저장",
      "cp.err.email": "가입할 때 사용한 이메일 주소를 입력해 주세요.",
      "cp.err.short": "비밀번호는 8자 이상이어야 합니다.",
      "cp.err.match": "비밀번호가 일치하지 않습니다.",
      "cp.err.noaccount": "이 이메일 주소의 계정이 없습니다.",
      "cp.err.same": "새 비밀번호는 기존 비밀번호와 달라야 합니다.",
      "cp.err.rate": "시도 횟수가 너무 많습니다. 몇 분 후에 다시 시도해 주세요.",
      "cp.err.other": "문제가 생겼습니다. 다시 시도해 주세요."
    }
  };

  var I18N = window.PerspectivesI18N;
  if (I18N) Object.keys(WORDS).forEach(function (l) {
    var d = I18N.translations[l] || (I18N.translations[l] = {});
    Object.keys(WORDS[l]).forEach(function (k) { d[k] = WORDS[l][k]; });
  });
  function t(k) {
    var l = I18N ? I18N.current : "en";
    var d = (I18N && I18N.translations[l]) || {};
    return d[k] || WORDS.en[k] || k;
  }
  function apply() { if (I18N) I18N.setLanguage(I18N.current); }

  var root = document.getElementById("change-password");
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v === false || v == null) return;
      if (k === "text") n.textContent = v;
      else if (k === "i18n") { n.setAttribute("data-i18n", v); n.textContent = t(v); }
      else if (k === "on") Object.keys(v).forEach(function (ev) { n.addEventListener(ev, v[ev]); });
      else n.setAttribute(k, v === true ? "" : v);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  function put() {
    panel.replaceChildren.apply(panel, Array.prototype.filter.call(arguments, Boolean));
    if (panel.parentNode !== root) root.appendChild(panel);
    apply();
  }
  function say(node, key) { node.setAttribute("data-i18n", key); node.textContent = t(key); }
  function field(id, key, attrs) {
    return el("div", { class: "c-field" }, [el("label", { for: id, i18n: key }), el("input", Object.assign({ id: id }, attrs))]);
  }
  function val(id) { var n = document.getElementById(id); return n ? n.value.trim() : ""; }
  function busy(form, on) { Array.prototype.forEach.call(form.querySelectorAll("button, input"), function (n) { n.disabled = on; }); }

  function errKey(err) {
    var m = String(err && err.message || err);
    if (/different from the old/i.test(m)) return "cp.err.same";
    if (/at least|characters/i.test(m)) return "cp.err.short";
    if (/rate limit|security purposes/i.test(m)) return "cp.err.rate";
    console.warn(m);
    return "cp.err.other";
  }

  var panel = el("div", { class: "a-panel" });
  var session = null;
  var finishing = false;

  function setPasswordView() {
    var msg = el("p", { class: "c-error", role: "alert" });
    var email = field("cp-email", "cp.email", {
      type: "email", autocomplete: "email", value: (session.user && session.user.email) || "", readonly: true
    });
    var form = el("form", { class: "c-form", novalidate: true }, [
      email,
      field("cp-pass", "cp.newPassword", { type: "password", autocomplete: "new-password", minlength: "8", required: true }),
      field("cp-pass2", "cp.confirmPassword", { type: "password", autocomplete: "new-password", minlength: "8", required: true }),
      msg,
      el("button", { type: "submit", class: "c-send", i18n: "cp.submit" })
    ]);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var p = document.getElementById("cp-pass").value;
      if (p.length < MIN) return say(msg, "cp.err.short");
      if (document.getElementById("cp-pass2").value !== p) return say(msg, "cp.err.match");
      busy(form, true);
      sb.auth.updateUser({ password: p }).then(function (r) {
        busy(form, false);
        if (r.error) return say(msg, errKey(r.error));
        finishing = true;
        location.replace("account.html?pw=1");
      });
    });
    put(el("h2", { i18n: "cp.title" }), el("p", { class: "c-hint", i18n: "cp.hintSet" }), form);
  }

  function requestView() {
    var msg = el("p", { class: "c-error", role: "alert" });
    var prefill = new URLSearchParams(location.search).get("email") || "";
    var form = el("form", { class: "c-form", novalidate: true }, [
      field("cp-email", "cp.email", { type: "email", autocomplete: "email", required: true, value: prefill }),
      msg,
      el("button", { type: "submit", class: "c-send", i18n: "cp.sendLink" })
    ]);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var email = val("cp-email");
      if (!email) return say(msg, "cp.err.email");
      busy(form, true);
      sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname }).then(function (r) {
        busy(form, false);
        say(msg, r.error ? (/rate|too many|seconds/i.test(r.error.message) ? "cp.err.rate" : "cp.err.other") : "cp.linkSent");
      });
    });
    put(el("h2", { i18n: "cp.title" }), el("p", { class: "c-hint", i18n: "cp.linkHint" }), form);
  }

  function render() {
    if (finishing) return;
    if (session) setPasswordView(); else requestView();
  }

  sb.auth.onAuthStateChange(function (event, s) {
    if (event === "SIGNED_OUT") { session = null; render(); return; }
    if (s) { session = s; render(); }
  });
  sb.auth.getSession().then(function (r) {
    if (r.data && r.data.session) session = r.data.session;
    // Drop the recovery tokens from the address bar once Supabase has read them.
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    render();
  });
})();
