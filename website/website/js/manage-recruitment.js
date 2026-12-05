/* Perspectives admin console, "Join applications" tab (manage.html).
 *
 * Two sub-views:
 *   Positions    the roles offered by the public Join Us form. Edits are kept
 *                in memory until "Save changes"; the API returns the
 *                normalised list, which replaces what is on screen.
 *   Applications everything submitted through that form: search, status
 *                filter, and an in-place detail view with a status control.
 *
 * Data comes from js/recruitment-client.js (window.PerspectivesRecruitment),
 * which uses /api/recruitment in production and localStorage on file:// and
 * localhost. admin.* calls need an editor/admin Supabase token on production;
 * the client falls back without one locally.
 *
 * manage.js calls PerspectivesRecruitmentAdmin.mount(node, ctx) the first time
 * the tab is opened and repaint() afterwards (tab revisited, language change).
 * State therefore lives at module level: the search text, the filter, the open
 * application and unsaved position edits all survive a repaint.
 *
 * 界面文案跟随站内语言（lang.js）：字典键以 mgr. 开头，这里合并进
 * PerspectivesI18N.translations，ctx.t() 负责取当前语言。
 */
(function () {
  "use strict";

  var I18N = window.PerspectivesI18N;
  var API = window.PerspectivesRecruitment;

  var MAX_POSITIONS = 24;
  var STATUSES = (API && API.statuses) || ["new", "reviewed", "shortlisted", "declined"];
  // Reuse the pill colours already defined in css/review.css.
  var PILL = { new: "received", reviewed: "uploading", shortlisted: "accepted", declined: "declined" };

  var STRINGS = {
    en: {
      "mgr.heading": "Join applications",
      "mgr.hint": "The roles here are the options in the Join Us form. Applications submitted there arrive in this tab; only editors and admins can read them.",
      "mgr.sub.positions": "Positions",
      "mgr.sub.applications": "Applications",
      "mgr.viewSwitch": "Recruitment views",

      "mgr.local": "Local preview: data is saved in this browser only.",
      "mgr.loading": "Loading…",
      "mgr.retry": "Try again",
      "mgr.refresh": "Refresh",
      "mgr.refreshing": "Refreshing…",
      "mgr.unknown": "Unknown",
      "mgr.yes": "Yes",
      "mgr.no": "No",
      "mgr.err.auth": "Your sign-in has expired or you do not have permission. Sign in again and reopen the manage page.",
      "mgr.err.setup": "The recruitment service is not set up yet. Try again later.",
      "mgr.err.generic": "Something went wrong: {msg}",
      "mgr.err.noClient": "The recruitment data module did not load. Reload the page.",
      "mgr.locale.en": "English", "mgr.locale.zh": "Chinese", "mgr.locale.ja": "Japanese", "mgr.locale.ko": "Korean",

      "mgr.pos.hint": "These roles are the options on the Join Us form. A closed role stays in the list but is no longer offered.",
      "mgr.pos.add": "Add position",
      "mgr.pos.save": "Save changes",
      "mgr.pos.saving": "Saving…",
      "mgr.pos.saved": "Saved.",
      "mgr.pos.dirtyNote": "You have unsaved changes. The Join Us form keeps the old list until you save.",
      "mgr.pos.unsavedSwitch": "Positions have unsaved changes; switching views keeps them.",
      "mgr.pos.unsavedGo": "Keep editing",
      "mgr.pos.col.order": "No.",
      "mgr.pos.col.en": "Name (English)",
      "mgr.pos.col.zh": "Name (Chinese)",
      "mgr.pos.col.open": "Open",
      "mgr.pos.col.actions": "Actions",
      "mgr.pos.open": "Open",
      "mgr.pos.closed": "Closed",
      "mgr.pos.up": "Move up",
      "mgr.pos.down": "Move down",
      "mgr.pos.delete": "Delete",
      "mgr.pos.enFor": "English name for position {n}",
      "mgr.pos.zhFor": "Chinese name for position {n}",
      "mgr.pos.openFor": "Open position {n}",
      "mgr.pos.upFor": "Move “{name}” up",
      "mgr.pos.downFor": "Move “{name}” down",
      "mgr.pos.deleteFor": "Delete “{name}”",
      "mgr.pos.deleteAsk": "Delete the position “{title}”? Once saved, the Join Us form will no longer offer it.",
      "mgr.pos.none": "No positions yet. Use “Add position” to create one.",
      "mgr.pos.emptyRowNote": "Rows without a name are removed when you save.",
      "mgr.pos.needOne": "Give at least one position a name.",
      "mgr.pos.max": "You can have at most 24 positions.",

      "mgr.apps.search": "Search name, email, position or answers",
      "mgr.apps.searchLabel": "Search",
      "mgr.apps.statusLabel": "Filter by status",
      "mgr.apps.all": "All",
      "mgr.apps.count": "{total} applications",
      "mgr.apps.countOne": "1 application",
      "mgr.apps.countFiltered": "{n} of {total} shown",
      "mgr.apps.empty": "No applications yet.",
      "mgr.apps.noMatch": "No application matches those filters.",
      "mgr.col.received": "Received",
      "mgr.col.name": "Name",
      "mgr.col.position": "Position",
      "mgr.col.email": "Email",
      "mgr.col.status": "Status",
      "mgr.col.action": "Action",
      "mgr.apps.view": "View",
      "mgr.apps.viewFor": "View the application from {name}",
      "mgr.apps.back": "← All applications",
      "mgr.field.contact": "Contact",
      "mgr.field.consent": "Privacy consent",
      "mgr.field.locale": "Form language",
      "mgr.apps.intro": "Introduction",
      "mgr.apps.reason": "Why they want to join",
      "mgr.apps.noText": "(not answered)",
      "mgr.apps.statusHint": "Set status",
      "mgr.apps.statusSaved": "Status updated.",
      "mgr.apps.savingStatus": "Updating…",
      "mgr.st.new": "New",
      "mgr.st.reviewed": "Reviewed",
      "mgr.st.shortlisted": "Shortlisted",
      "mgr.st.declined": "Declined"
    },
    zh: {
      "mgr.heading": "申请加入成员",
      "mgr.hint": "这里设置的岗位就是“加入我们”表单里的选项。通过表单提交的申请会汇总到这个标签页，只有编辑和管理员可以查看。",
      "mgr.sub.positions": "招新岗位",
      "mgr.sub.applications": "申请表",
      "mgr.viewSwitch": "招新视图",

      "mgr.local": "本地预览：数据只保存在当前浏览器。",
      "mgr.loading": "加载中…",
      "mgr.retry": "重试",
      "mgr.refresh": "刷新",
      "mgr.refreshing": "刷新中…",
      "mgr.unknown": "未知",
      "mgr.yes": "是",
      "mgr.no": "否",
      "mgr.err.auth": "登录已过期或没有权限。请重新登录后再打开管理页。",
      "mgr.err.setup": "招新服务尚未配置好，请稍后再试。",
      "mgr.err.generic": "出错了：{msg}",
      "mgr.err.noClient": "招新数据组件没有加载，请刷新页面。",
      "mgr.locale.en": "英语", "mgr.locale.zh": "中文", "mgr.locale.ja": "日语", "mgr.locale.ko": "韩语",

      "mgr.pos.hint": "这些岗位会出现在“加入我们”表单里。关闭的岗位仍留在列表中，但表单里不再显示。",
      "mgr.pos.add": "添加岗位",
      "mgr.pos.save": "保存修改",
      "mgr.pos.saving": "保存中…",
      "mgr.pos.saved": "已保存。",
      "mgr.pos.dirtyNote": "有未保存的修改。保存后，“加入我们”表单才会更新。",
      "mgr.pos.unsavedSwitch": "招新岗位还有未保存的修改，切换视图不会丢失。",
      "mgr.pos.unsavedGo": "继续编辑",
      "mgr.pos.col.order": "序号",
      "mgr.pos.col.en": "英文名称",
      "mgr.pos.col.zh": "中文名称",
      "mgr.pos.col.open": "开放",
      "mgr.pos.col.actions": "操作",
      "mgr.pos.open": "开放",
      "mgr.pos.closed": "已关闭",
      "mgr.pos.up": "上移",
      "mgr.pos.down": "下移",
      "mgr.pos.delete": "删除",
      "mgr.pos.enFor": "第 {n} 个岗位的英文名称",
      "mgr.pos.zhFor": "第 {n} 个岗位的中文名称",
      "mgr.pos.openFor": "第 {n} 个岗位是否开放",
      "mgr.pos.upFor": "上移“{name}”",
      "mgr.pos.downFor": "下移“{name}”",
      "mgr.pos.deleteFor": "删除“{name}”",
      "mgr.pos.deleteAsk": "删除岗位“{title}”？保存后“加入我们”表单将不再显示它。",
      "mgr.pos.none": "还没有岗位。点“添加岗位”新建一个。",
      "mgr.pos.emptyRowNote": "没有名称的行会在保存时被移除。",
      "mgr.pos.needOne": "至少给一个岗位填写名称。",
      "mgr.pos.max": "最多只能有 24 个岗位。",

      "mgr.apps.search": "搜索姓名、邮箱、岗位或申请内容",
      "mgr.apps.searchLabel": "搜索",
      "mgr.apps.statusLabel": "按状态筛选",
      "mgr.apps.all": "全部",
      "mgr.apps.count": "共 {total} 份申请",
      "mgr.apps.countOne": "共 1 份申请",
      "mgr.apps.countFiltered": "显示 {n} / 共 {total} 份",
      "mgr.apps.empty": "还没有收到申请。",
      "mgr.apps.noMatch": "没有符合条件的申请。",
      "mgr.col.received": "收到时间",
      "mgr.col.name": "姓名",
      "mgr.col.position": "申请岗位",
      "mgr.col.email": "邮箱",
      "mgr.col.status": "状态",
      "mgr.col.action": "操作",
      "mgr.apps.view": "查看",
      "mgr.apps.viewFor": "查看 {name} 的申请",
      "mgr.apps.back": "← 返回申请列表",
      "mgr.field.contact": "联系方式",
      "mgr.field.consent": "隐私同意",
      "mgr.field.locale": "表单语言",
      "mgr.apps.intro": "自我介绍",
      "mgr.apps.reason": "为什么想加入",
      "mgr.apps.noText": "（未填写）",
      "mgr.apps.statusHint": "设置状态",
      "mgr.apps.statusSaved": "状态已更新。",
      "mgr.apps.savingStatus": "更新中…",
      "mgr.st.new": "新申请",
      "mgr.st.reviewed": "已查看",
      "mgr.st.shortlisted": "进入候选",
      "mgr.st.declined": "未通过"
    },
    ja: {
      "mgr.heading": "参加募集",
      "mgr.hint": "ここで設定した職種が「参加する」フォームの選択肢になります。応募はこのタブに届き、編集者と管理者だけが閲覧できます。",
      "mgr.sub.positions": "募集職種",
      "mgr.sub.applications": "応募一覧",
      "mgr.viewSwitch": "募集画面の切り替え",

      "mgr.local": "ローカルプレビュー：データはこのブラウザにのみ保存されます。",
      "mgr.loading": "読み込み中…",
      "mgr.retry": "再試行",
      "mgr.refresh": "更新",
      "mgr.refreshing": "更新中…",
      "mgr.unknown": "不明",
      "mgr.yes": "はい",
      "mgr.no": "いいえ",
      "mgr.err.auth": "ログインの有効期限が切れたか、権限がありません。もう一度ログインして管理ページを開いてください。",
      "mgr.err.setup": "参加募集のサービスが設定されていません。しばらくしてからお試しください。",
      "mgr.err.generic": "エラーが発生しました：{msg}",
      "mgr.err.noClient": "参加募集のデータ機能が読み込まれていません。ページを再読み込みしてください。",
      "mgr.locale.en": "英語", "mgr.locale.zh": "中国語", "mgr.locale.ja": "日本語", "mgr.locale.ko": "韓国語",

      "mgr.pos.hint": "この職種が「参加する」フォームの選択肢になります。締め切った職種は一覧に残りますが、フォームには表示されません。",
      "mgr.pos.add": "職種を追加",
      "mgr.pos.save": "変更を保存",
      "mgr.pos.saving": "保存中…",
      "mgr.pos.saved": "保存しました。",
      "mgr.pos.dirtyNote": "未保存の変更があります。保存するまで「参加する」フォームは更新されません。",
      "mgr.pos.unsavedSwitch": "募集職種に未保存の変更があります。画面を切り替えても保持されます。",
      "mgr.pos.unsavedGo": "編集を続ける",
      "mgr.pos.col.order": "番号",
      "mgr.pos.col.en": "名称（英語）",
      "mgr.pos.col.zh": "名称（中国語）",
      "mgr.pos.col.open": "受付",
      "mgr.pos.col.actions": "操作",
      "mgr.pos.open": "受付中",
      "mgr.pos.closed": "受付終了",
      "mgr.pos.up": "上へ",
      "mgr.pos.down": "下へ",
      "mgr.pos.delete": "削除",
      "mgr.pos.enFor": "職種{n}の名称（英語）",
      "mgr.pos.zhFor": "職種{n}の名称（中国語）",
      "mgr.pos.openFor": "職種{n}の受付状態",
      "mgr.pos.upFor": "「{name}」を上へ移動",
      "mgr.pos.downFor": "「{name}」を下へ移動",
      "mgr.pos.deleteFor": "「{name}」を削除",
      "mgr.pos.deleteAsk": "職種「{title}」を削除しますか？保存すると「参加する」フォームに表示されなくなります。",
      "mgr.pos.none": "職種がまだありません。「職種を追加」から作成してください。",
      "mgr.pos.emptyRowNote": "名称が空の行は保存時に削除されます。",
      "mgr.pos.needOne": "少なくとも1つの職種に名称を入力してください。",
      "mgr.pos.max": "職種は最大24件までです。",

      "mgr.apps.search": "氏名・メール・職種・応募内容で検索",
      "mgr.apps.searchLabel": "検索",
      "mgr.apps.statusLabel": "状態で絞り込み",
      "mgr.apps.all": "すべて",
      "mgr.apps.count": "応募 {total} 件",
      "mgr.apps.countOne": "応募 1 件",
      "mgr.apps.countFiltered": "{total} 件中 {n} 件を表示",
      "mgr.apps.empty": "まだ応募はありません。",
      "mgr.apps.noMatch": "条件に合う応募はありません。",
      "mgr.col.received": "受信日時",
      "mgr.col.name": "氏名",
      "mgr.col.position": "応募職種",
      "mgr.col.email": "メール",
      "mgr.col.status": "状態",
      "mgr.col.action": "操作",
      "mgr.apps.view": "開く",
      "mgr.apps.viewFor": "「{name}」の応募を開く",
      "mgr.apps.back": "← 応募一覧に戻る",
      "mgr.field.contact": "連絡先",
      "mgr.field.consent": "プライバシーへの同意",
      "mgr.field.locale": "フォームの言語",
      "mgr.apps.intro": "自己紹介",
      "mgr.apps.reason": "参加したい理由",
      "mgr.apps.noText": "（未入力）",
      "mgr.apps.statusHint": "状態を設定",
      "mgr.apps.statusSaved": "状態を更新しました。",
      "mgr.apps.savingStatus": "更新中…",
      "mgr.st.new": "新規応募",
      "mgr.st.reviewed": "確認済み",
      "mgr.st.shortlisted": "候補",
      "mgr.st.declined": "不採用"
    },
    ko: {
      "mgr.heading": "참여 모집",
      "mgr.hint": "여기에서 설정한 직무가 '참여하기' 양식의 선택지가 됩니다. 지원서는 이 탭으로 들어오며 편집자와 관리자만 볼 수 있습니다.",
      "mgr.sub.positions": "모집 직무",
      "mgr.sub.applications": "지원서",
      "mgr.viewSwitch": "모집 화면 전환",

      "mgr.local": "로컬 미리보기: 데이터는 이 브라우저에만 저장됩니다.",
      "mgr.loading": "불러오는 중…",
      "mgr.retry": "다시 시도",
      "mgr.refresh": "새로 고침",
      "mgr.refreshing": "새로 고치는 중…",
      "mgr.unknown": "알 수 없음",
      "mgr.yes": "예",
      "mgr.no": "아니요",
      "mgr.err.auth": "로그인이 만료되었거나 권한이 없습니다. 다시 로그인한 뒤 관리 페이지를 열어 주세요.",
      "mgr.err.setup": "참여 모집 서비스를 사용할 수 없습니다. 잠시 후 다시 시도해 주세요.",
      "mgr.err.generic": "문제가 발생했습니다: {msg}",
      "mgr.err.noClient": "참여 모집 데이터 모듈을 불러오지 못했습니다. 페이지를 새로 고쳐 주세요.",
      "mgr.locale.en": "영어", "mgr.locale.zh": "중국어", "mgr.locale.ja": "일본어", "mgr.locale.ko": "한국어",

      "mgr.pos.hint": "이 직무가 '참여하기' 양식의 선택지가 됩니다. 마감한 직무는 목록에 남지만 양식에는 표시되지 않습니다.",
      "mgr.pos.add": "직무 추가",
      "mgr.pos.save": "변경 저장",
      "mgr.pos.saving": "저장 중…",
      "mgr.pos.saved": "저장했습니다.",
      "mgr.pos.dirtyNote": "저장하지 않은 변경이 있습니다. 저장해야 '참여하기' 양식에 반영됩니다.",
      "mgr.pos.unsavedSwitch": "모집 직무에 저장하지 않은 변경이 있습니다. 화면을 바꿔도 유지됩니다.",
      "mgr.pos.unsavedGo": "계속 편집",
      "mgr.pos.col.order": "번호",
      "mgr.pos.col.en": "이름(영어)",
      "mgr.pos.col.zh": "이름(중국어)",
      "mgr.pos.col.open": "모집",
      "mgr.pos.col.actions": "작업",
      "mgr.pos.open": "모집 중",
      "mgr.pos.closed": "마감",
      "mgr.pos.up": "위로",
      "mgr.pos.down": "아래로",
      "mgr.pos.delete": "삭제",
      "mgr.pos.enFor": "{n}번 직무의 영어 이름",
      "mgr.pos.zhFor": "{n}번 직무의 중국어 이름",
      "mgr.pos.openFor": "{n}번 직무 모집 여부",
      "mgr.pos.upFor": "'{name}' 위로 이동",
      "mgr.pos.downFor": "'{name}' 아래로 이동",
      "mgr.pos.deleteFor": "'{name}' 삭제",
      "mgr.pos.deleteAsk": "'{title}' 직무를 삭제할까요? 저장하면 '참여하기' 양식에 더 이상 표시되지 않습니다.",
      "mgr.pos.none": "아직 직무가 없습니다. '직무 추가'로 새로 만드세요.",
      "mgr.pos.emptyRowNote": "이름이 비어 있는 행은 저장할 때 삭제됩니다.",
      "mgr.pos.needOne": "직무를 하나 이상 이름과 함께 입력하세요.",
      "mgr.pos.max": "직무는 최대 24개까지 만들 수 있습니다.",

      "mgr.apps.search": "이름, 이메일, 직무, 지원 내용 검색",
      "mgr.apps.searchLabel": "검색",
      "mgr.apps.statusLabel": "상태 필터",
      "mgr.apps.all": "전체",
      "mgr.apps.count": "지원서 {total}건",
      "mgr.apps.countOne": "지원서 1건",
      "mgr.apps.countFiltered": "{total}건 중 {n}건 표시",
      "mgr.apps.empty": "아직 지원서가 없습니다.",
      "mgr.apps.noMatch": "조건에 맞는 지원서가 없습니다.",
      "mgr.col.received": "접수 일시",
      "mgr.col.name": "이름",
      "mgr.col.position": "지원 직무",
      "mgr.col.email": "이메일",
      "mgr.col.status": "상태",
      "mgr.col.action": "작업",
      "mgr.apps.view": "보기",
      "mgr.apps.viewFor": "{name}님의 지원서 보기",
      "mgr.apps.back": "← 지원서 목록으로",
      "mgr.field.contact": "연락처",
      "mgr.field.consent": "개인정보 동의",
      "mgr.field.locale": "양식 언어",
      "mgr.apps.intro": "자기소개",
      "mgr.apps.reason": "참여하고 싶은 이유",
      "mgr.apps.noText": "(작성하지 않음)",
      "mgr.apps.statusHint": "상태 설정",
      "mgr.apps.statusSaved": "상태를 업데이트했습니다.",
      "mgr.apps.savingStatus": "업데이트 중…",
      "mgr.st.new": "새 지원",
      "mgr.st.reviewed": "확인함",
      "mgr.st.shortlisted": "후보",
      "mgr.st.declined": "불합격"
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

  /* ---------------- state ---------------- */

  var ctx = null;
  var root = null;
  var ui = {};

  var st = {
    view: "applications",

    apps: null,
    appsLoaded: false,
    appsLoading: false,
    appsError: "",
    appSeq: 0,
    query: "",
    status: "all",

    openId: null,
    detailBusy: false,
    detailError: "",
    detailFlash: "",

    positions: null,
    posLoaded: false,
    posLoading: false,
    posError: "",
    posDirty: false,
    posSaving: false,
    posFlash: "",

    focusSel: ""
  };

  function t(key, vars) { return ctx.t(key, vars); }
  function el(tag, attrs, kids) { return ctx.el(tag, attrs, kids); }
  function langOf() { return ctx.lang ? ctx.lang() : "en"; }

  function whenOf(iso) {
    if (!iso) return "—";
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "—";
    return ctx.when(iso);
  }

  function fold(value) {
    var s = String(value == null ? "" : value);
    if (s.normalize) s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return s.toLowerCase();
  }

  function excerpt(text, max) {
    var s = String(text || "").replace(/\s+/g, " ").trim();
    if (s.length <= max) return s;
    var cut = s.slice(0, max);
    var space = cut.lastIndexOf(" ");
    if (space > max * 0.6) cut = cut.slice(0, space);
    return cut + "…";
  }

  function newId() {
    return "role-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6);
  }

  function cleanList(list) {
    var used = {};
    return (Array.isArray(list) ? list : []).map(function (p) {
      p = p || {};
      var id = String(p.id || "");
      if (!/^[a-z0-9_-]{1,40}$/.test(id) || used[id]) id = newId();
      while (used[id]) id = newId();
      used[id] = true;
      return {
        id: id,
        title: String(p.title == null ? "" : p.title),
        title_zh: String(p.title_zh == null ? "" : p.title_zh),
        open: p.open !== false
      };
    });
  }

  function statusLabel(status) {
    var key = "mgr.st." + status;
    var text = t(key);
    return text === key ? (status || t("mgr.unknown")) : text;
  }

  function statusPill(status) {
    return el("span", {
      class: "r-pill r-pill--" + (PILL[status] || "uploading"),
      text: statusLabel(status)
    });
  }

  function localeName(code) {
    if (!code) return "—";
    var key = "mgr.locale." + code;
    var name = t(key);
    return name === key ? code : name + " (" + code + ")";
  }

  function errorText(err) {
    if (!err) return "";
    var status = err.status || 0;
    if (status === 401 || status === 403 || err.key === "join.err.auth") return t("mgr.err.auth");
    if (status === 503 || err.key === "join.err.setup") return t("mgr.err.setup");
    var msg = err.message || err.error_description || String(err);
    return t("mgr.err.generic", { msg: msg });
  }

  function withToken() {
    return Promise.resolve().then(function () {
      return ctx.token ? ctx.token() : "";
    }).then(function (token) {
      return token || "";
    });
  }

  /* ---------------- focus across repaints ---------------- */

  function takeFocus() {
    var wanted = st.focusSel || "";
    st.focusSel = "";
    if (wanted) return wanted;
    var active = document.activeElement;
    if (!active || active === root || !root.contains(active)) return "";
    if (active.id) return "#" + active.id;
    var marker = active.getAttribute && active.getAttribute("data-focus");
    return marker ? '[data-focus="' + marker + '"]' : "";
  }

  function focusIn(selector) {
    if (!selector) return;
    var node = null;
    try { node = root.querySelector(selector); } catch (e) { node = null; }
    if (node && typeof node.focus === "function") node.focus();
  }

  function paint() {
    if (!root) return;
    var selector = takeFocus();
    ui = {};
    root.replaceChildren(shell());
    focusIn(selector);
  }

  /* ---------------- sort / filter helpers ---------------- */

  function sortApps(list) {
    return list.slice().sort(function (a, b) {
      return String(b.created_at || "").localeCompare(String(a.created_at || ""));
    });
  }

  function findApp(id) {
    var list = st.apps || [];
    for (var i = 0; i < list.length; i += 1) {
      if (list[i] && list[i].id === id) return list[i];
    }
    return null;
  }

  function replaceApp(row) {
    if (!st.apps) { st.apps = [row]; return; }
    for (var i = 0; i < st.apps.length; i += 1) {
      if (st.apps[i] && st.apps[i].id === row.id) { st.apps[i] = row; return; }
    }
    st.apps.unshift(row);
  }

  function filteredApps() {
    var q = fold(String(st.query || "").trim());
    return (st.apps || []).filter(function (a) {
      if (!a) return false;
      if (st.status !== "all" && a.status !== st.status) return false;
      if (!q) return true;
      var place = a.position || {};
      var hay = fold([a.name, a.email, place.title, place.title_zh, a.intro, a.reason].join("\n"));
      return hay.indexOf(q) >= 0;
    });
  }

  function positionName(a) {
    var p = a.position || null;
    if (!p && a.position_id) {
      var list = st.positions || [];
      for (var i = 0; i < list.length; i += 1) {
        if (list[i].id === a.position_id) { p = list[i]; break; }
      }
      if (!p && API && API.defaults) {
        for (var j = 0; j < API.defaults.length; j += 1) {
          if (API.defaults[j].id === a.position_id) { p = API.defaults[j]; break; }
        }
      }
    }
    if (!p) return "—";
    if (API && API.titleFor) return API.titleFor(p, langOf()) || "—";
    return (langOf() === "zh" && p.title_zh) || p.title || p.title_zh || "—";
  }

  function localNote() {
    if (!API || !API.isLocal || !API.isLocal()) return null;
    return el("p", { class: "mgr-dev", text: t("mgr.local") });
  }

  /* ---------------- shell ---------------- */

  function segButton(view, label) {
    return el("button", {
      type: "button",
      id: "mgr-tab-" + view,
      class: "mgr-seg-btn" + (st.view === view ? " is-on" : ""),
      "aria-pressed": st.view === view ? "true" : "false",
      text: label,
      on: { click: function () { switchView(view); } }
    });
  }

  function shell() {
    return el("section", { class: "mgr", "aria-label": t("mgr.heading") }, [
      el("div", { class: "r-head" }, [el("h1", { text: t("mgr.heading") })]),
      el("p", { class: "r-muted mgr-hint", text: t("mgr.hint") }),
      el("div", { class: "mgr-seg", role: "group", "aria-label": t("mgr.viewSwitch") }, [
        segButton("positions", t("mgr.sub.positions")),
        segButton("applications", t("mgr.sub.applications"))
      ]),
      st.view === "positions" ? positionsView() : applicationsView()
    ]);
  }

  function switchView(view) {
    if (st.view === view) return;
    st.view = view;
    st.focusSel = "#mgr-tab-" + view;
    paint();
    if (view === "positions") ensurePositions();
    else ensureApps();
  }

  /* ---------------- positions ---------------- */

  function ensurePositions() {
    if (!st.posLoaded && !st.posLoading) loadPositions();
  }

  function loadPositions() {
    if (st.posLoading) return;
    if (!API) {
      st.posError = t("mgr.err.noClient");
      paint();
      return;
    }
    st.posLoading = true;
    st.posError = "";
    paint();
    API.positions().then(function (list) {
      st.positions = cleanList(list);
      st.posLoaded = true;
      st.posLoading = false;
      st.posError = "";
      paint();
    }, function (err) {
      st.posLoading = false;
      st.posError = errorText(err);
      paint();
    });
  }

  function markDirty() {
    st.posDirty = true;
    st.posError = "";
    st.posFlash = "";
    if (ui.save) ui.save.disabled = false;
    if (ui.flash) ui.flash.textContent = "";
    if (ui.error) ui.error.textContent = "";
  }

  function addPosition() {
    if (!st.positions || st.posSaving) return;
    if (st.positions.length >= MAX_POSITIONS) {
      st.posError = t("mgr.pos.max");
      st.focusSel = "#mgr-pos-error";
      paint();
      return;
    }
    var p = { id: newId(), title: "", title_zh: "", open: true };
    st.positions.push(p);
    markDirty();
    st.focusSel = "#mgr-pos-en-" + p.id;
    paint();
  }

  function movePosition(p, delta) {
    if (!st.positions || st.posSaving) return;
    var from = st.positions.indexOf(p);
    var to = from + delta;
    if (from < 0 || to < 0 || to >= st.positions.length) return;
    st.positions[from] = st.positions[to];
    st.positions[to] = p;
    markDirty();
    if (delta < 0) st.focusSel = to > 0 ? "#mgr-pos-up-" + p.id : "#mgr-pos-down-" + p.id;
    else st.focusSel = to < st.positions.length - 1 ? "#mgr-pos-down-" + p.id : "#mgr-pos-up-" + p.id;
    paint();
  }

  function removePosition(p) {
    if (!st.positions || st.posSaving) return;
    var from = st.positions.indexOf(p);
    if (from < 0) return;
    var title = p.title || p.title_zh || "";
    if (title && !window.confirm(t("mgr.pos.deleteAsk", { title: title }))) return;
    st.positions.splice(from, 1);
    markDirty();
    st.focusSel = "#mgr-pos-add";
    paint();
  }

  function savePositions() {
    if (!API || !st.positions || st.posSaving) return;
    var named = 0;
    var payload = st.positions.map(function (p) {
      var row = {
        id: p.id,
        title: String(p.title || "").trim(),
        title_zh: String(p.title_zh || "").trim(),
        open: p.open !== false
      };
      if (row.title || row.title_zh) named += 1;
      return row;
    });
    if (!named) {
      st.posError = t("mgr.pos.needOne");
      st.focusSel = st.positions.length ? "#mgr-pos-en-" + st.positions[0].id : "#mgr-pos-add";
      paint();
      return;
    }
    st.posSaving = true;
    st.posError = "";
    st.posFlash = "";
    paint();
    withToken().then(function (token) {
      return API.admin.savePositions(token, payload);
    }).then(function (saved) {
      st.posSaving = false;
      st.positions = cleanList(Array.isArray(saved) ? saved : payload);
      st.posLoaded = true;
      st.posDirty = false;
      st.posFlash = t("mgr.pos.saved");
      st.focusSel = "#mgr-pos-add";
      paint();
    }, function (err) {
      st.posSaving = false;
      st.posError = errorText(err);
      st.focusSel = "#mgr-pos-save";
      paint();
    });
  }

  function positionRow(p, index) {
    var name = p.title || p.title_zh || ("#" + (index + 1));
    var en = el("input", {
      type: "text",
      id: "mgr-pos-en-" + p.id,
      maxlength: "80",
      autocomplete: "off",
      spellcheck: "false",
      "aria-label": t("mgr.pos.enFor", { n: index + 1 })
    });
    en.value = p.title || "";
    en.disabled = st.posSaving;
    en.addEventListener("input", function () {
      p.title = en.value;
      markDirty();
    });

    var zh = el("input", {
      type: "text",
      id: "mgr-pos-zh-" + p.id,
      maxlength: "80",
      autocomplete: "off",
      spellcheck: "false",
      "aria-label": t("mgr.pos.zhFor", { n: index + 1 })
    });
    zh.value = p.title_zh || "";
    zh.disabled = st.posSaving;
    zh.addEventListener("input", function () {
      p.title_zh = zh.value;
      markDirty();
    });

    var box = el("input", {
      type: "checkbox",
      id: "mgr-pos-open-" + p.id,
      "aria-label": t("mgr.pos.openFor", { n: index + 1 })
    });
    box.checked = p.open !== false;
    box.disabled = st.posSaving;
    var openText = el("span", { text: box.checked ? t("mgr.pos.open") : t("mgr.pos.closed") });
    box.addEventListener("change", function () {
      p.open = box.checked;
      openText.textContent = box.checked ? t("mgr.pos.open") : t("mgr.pos.closed");
      markDirty();
    });

    var up = el("button", {
      type: "button",
      id: "mgr-pos-up-" + p.id,
      class: "r-btn r-btn--ghost r-btn--small",
      text: "↑",
      title: t("mgr.pos.up"),
      "aria-label": t("mgr.pos.upFor", { name: name }),
      disabled: st.posSaving || index === 0,
      on: { click: function () { movePosition(p, -1); } }
    });

    var down = el("button", {
      type: "button",
      id: "mgr-pos-down-" + p.id,
      class: "r-btn r-btn--ghost r-btn--small",
      text: "↓",
      title: t("mgr.pos.down"),
      "aria-label": t("mgr.pos.downFor", { name: name }),
      disabled: st.posSaving || index === st.positions.length - 1,
      on: { click: function () { movePosition(p, 1); } }
    });

    var remove = el("button", {
      type: "button",
      id: "mgr-pos-del-" + p.id,
      class: "r-btn r-btn--ghost r-btn--small mgr-del",
      text: t("mgr.pos.delete"),
      "aria-label": t("mgr.pos.deleteFor", { name: name }),
      disabled: st.posSaving,
      on: { click: function () { removePosition(p); } }
    });

    return el("tr", {}, [
      el("td", { class: "mgr-num", text: String(index + 1) }),
      el("td", {}, [en]),
      el("td", {}, [zh]),
      el("td", {}, [el("label", { class: "mgr-open", for: "mgr-pos-open-" + p.id }, [box, openText])]),
      el("td", {}, [el("div", { class: "mgr-pos-actions" }, [up, down, remove])])
    ]);
  }

  function positionsTable() {
    var body = el("tbody", {}, st.positions.map(positionRow));
    return el("div", { class: "r-tablewrap" }, [
      el("table", { class: "r-table mgr-postable" }, [
        el("thead", {}, [el("tr", {}, [
          t("mgr.pos.col.order"), t("mgr.pos.col.en"), t("mgr.pos.col.zh"),
          t("mgr.pos.col.open"), t("mgr.pos.col.actions")
        ].map(function (header) { return el("th", { scope: "col", text: header }); }))]),
        body
      ])
    ]);
  }

  function positionsView() {
    var view = el("div", { class: "mgr-view mgr-positions" }, [
      el("p", { class: "r-muted", text: t("mgr.pos.hint") })
    ]);

    if (st.posDirty) {
      view.appendChild(el("p", { class: "mgr-note", text: t("mgr.pos.dirtyNote") }));
    }

    var canEdit = st.posLoaded && !st.posSaving;
    var add = el("button", {
      type: "button",
      id: "mgr-pos-add",
      class: "r-btn r-btn--ghost",
      text: t("mgr.pos.add"),
      disabled: !canEdit || (st.positions && st.positions.length >= MAX_POSITIONS),
      title: st.positions && st.positions.length >= MAX_POSITIONS ? t("mgr.pos.max") : null,
      on: { click: addPosition }
    });

    var save = el("button", {
      type: "button",
      id: "mgr-pos-save",
      class: "r-btn",
      text: st.posSaving ? t("mgr.pos.saving") : t("mgr.pos.save"),
      disabled: !st.posDirty || !st.posLoaded || st.posSaving,
      "aria-disabled": st.posSaving ? "true" : "false",
      on: { click: function () { if (!st.posSaving) savePositions(); } }
    });

    var flash = el("span", {
      id: "mgr-pos-flash",
      class: "mgr-flash",
      role: "status",
      "aria-live": "polite",
      text: st.posFlash
    });

    view.appendChild(el("div", { class: "mgr-bar" }, [add, save, flash]));

    var errorNode = null;
    if (st.posError) {
      errorNode = el("p", {
        id: "mgr-pos-error",
        class: "r-error",
        role: "alert",
        tabindex: "-1",
        text: st.posError
      });
      view.appendChild(errorNode);
    }

    ui = { save: save, flash: flash, error: errorNode };

    if (st.posLoading && !st.posLoaded) {
      view.appendChild(el("p", { class: "r-muted", role: "status", text: t("mgr.loading") }));
    } else if (!st.posLoaded) {
      if (st.posError) {
        view.appendChild(el("div", { class: "mgr-retry" }, [
          el("button", {
            type: "button",
            class: "r-btn r-btn--ghost",
            text: t("mgr.retry"),
            on: { click: loadPositions }
          })
        ]));
      }
    } else if (!st.positions || !st.positions.length) {
      view.appendChild(el("p", { class: "r-muted", text: t("mgr.pos.none") }));
    } else {
      view.appendChild(positionsTable());
      if ((st.positions || []).some(function (p) {
        return !String(p.title || "").trim() && !String(p.title_zh || "").trim();
      })) {
        view.appendChild(el("p", { class: "r-muted mgr-foot", text: t("mgr.pos.emptyRowNote") }));
      }
    }

    return view;
  }

  /* ---------------- applications ---------------- */

  function ensureApps() {
    if (!st.appsLoaded && !st.appsLoading) loadApps();
  }

  function loadApps() {
    if (st.appsLoading) return;
    if (!API) {
      st.appsError = t("mgr.err.noClient");
      st.appsLoaded = true;
      paint();
      return;
    }
    st.appSeq += 1;
    var seq = st.appSeq;
    st.appsLoading = true;
    st.appsError = "";
    paint();
    withToken().then(function (token) {
      return API.admin.applications(token);
    }).then(function (list) {
      if (seq !== st.appSeq) return;
      st.apps = sortApps(Array.isArray(list) ? list : []);
      st.appsLoaded = true;
      st.appsLoading = false;
      st.appsError = "";
      if (st.openId && !findApp(st.openId)) st.openId = null;
      paint();
    }, function (err) {
      if (seq !== st.appSeq) return;
      st.appsLoading = false;
      st.appsError = errorText(err);
      paint();
    });
  }

  function openApp(id) {
    st.openId = id;
    st.detailError = "";
    st.detailFlash = "";
    st.focusSel = "#mgr-app-back";
    paint();
  }

  function closeApp() {
    var id = st.openId;
    st.openId = null;
    st.detailError = "";
    st.detailFlash = "";
    if (id) st.focusSel = "#mgr-view-" + id;
    paint();
  }

  function setAppStatus(app, status) {
    if (!API || st.detailBusy || app.status === status) return;
    st.detailBusy = true;
    st.detailError = "";
    st.detailFlash = "";
    paint();
    withToken().then(function (token) {
      return API.admin.setStatus(token, app.id, status);
    }).then(function (saved) {
      st.detailBusy = false;
      if (saved && saved.id) replaceApp(saved);
      else app.status = status;
      if (st.openId === app.id) {
        st.detailFlash = t("mgr.apps.statusSaved");
        st.focusSel = '[data-focus="status-' + status + '"]';
      }
      paint();
    }, function (err) {
      st.detailBusy = false;
      if (st.openId === app.id) {
        st.detailError = errorText(err);
        st.focusSel = '[data-focus="status-' + app.status + '"]';
      }
      paint();
    });
  }

  function appRow(a) {
    var name = a.name || t("mgr.unknown");
    var snippet = excerpt(a.intro || a.reason || "", 80);
    var view = el("button", {
      type: "button",
      id: "mgr-view-" + a.id,
      class: "r-btn r-btn--ghost r-btn--small",
      text: t("mgr.apps.view"),
      "aria-label": t("mgr.apps.viewFor", { name: name }),
      on: {
        click: function (event) {
          if (event && event.stopPropagation) event.stopPropagation();
          openApp(a.id);
        }
      }
    });
    return el("tr", {
      on: {
        click: function (event) {
          var tag = event.target && event.target.tagName;
          if (tag === "A" || tag === "BUTTON" || tag === "INPUT") return;
          openApp(a.id);
        }
      }
    }, [
      el("td", { class: "r-nowrap", text: whenOf(a.created_at) }),
      el("td", {}, [
        el("div", { class: "mgr-name", text: name }),
        snippet ? el("div", { class: "mgr-excerpt", text: snippet }) : null
      ]),
      el("td", { class: "mgr-poscell", text: positionName(a) }),
      el("td", { class: "mgr-mail", text: a.email || "—" }),
      el("td", {}, [statusPill(a.status)]),
      el("td", {}, [view])
    ]);
  }

  function appTable(rows) {
    return el("div", { class: "r-tablewrap" }, [
      el("table", { class: "r-table mgr-table" }, [
        el("thead", {}, [el("tr", {}, [
          t("mgr.col.received"), t("mgr.col.name"), t("mgr.col.position"),
          t("mgr.col.email"), t("mgr.col.status"), t("mgr.col.action")
        ].map(function (header) { return el("th", { scope: "col", text: header }); }))]),
        el("tbody", {}, rows.map(appRow))
      ])
    ]);
  }

  function resultsNode() {
    if (!st.appsLoaded) {
      if (st.appsLoading) return el("p", { class: "r-muted", role: "status", text: t("mgr.loading") });
      return null;
    }
    if (!st.apps || !st.apps.length) return el("p", { class: "r-muted", text: t("mgr.apps.empty") });
    var rows = filteredApps();
    if (!rows.length) return el("p", { class: "r-muted", text: t("mgr.apps.noMatch") });
    return appTable(rows);
  }

  function countText() {
    if (!st.appsLoaded) {
      return st.appsLoading ? t("mgr.refreshing") : "";
    }
    var total = (st.apps || []).length;
    if (String(st.query || "").trim() || st.status !== "all") {
      return t("mgr.apps.countFiltered", { n: filteredApps().length, total: total });
    }
    return total === 1 ? t("mgr.apps.countOne") : t("mgr.apps.count", { total: total });
  }

  function applicationsView() {
    if (st.openId) {
      var open = findApp(st.openId);
      if (open) return detailView(open);
      st.openId = null;
    }

    var view = el("div", { class: "mgr-view mgr-apps" });

    if (st.posDirty) {
      view.appendChild(el("p", { class: "mgr-note" }, [
        t("mgr.pos.unsavedSwitch") + " ",
        el("button", {
          type: "button",
          class: "r-link",
          text: t("mgr.pos.unsavedGo"),
          on: { click: function () { switchView("positions"); } }
        })
      ]));
    }

    var local = localNote();
    if (local) view.appendChild(local);

    if (st.appsError) {
      var box = el("div", { class: "mgr-errorbox" }, [
        el("p", { class: "r-error", role: "alert", text: st.appsError })
      ]);
      if (API) {
        box.appendChild(el("div", { class: "mgr-retry" }, [
          el("button", {
            type: "button",
            class: "r-btn r-btn--ghost r-btn--small",
            text: t("mgr.retry"),
            on: { click: function () { loadApps(); } }
          })
        ]));
      }
      view.appendChild(box);
    }

    var search = el("input", {
      type: "search",
      id: "mgr-app-search",
      class: "r-search",
      placeholder: t("mgr.apps.search"),
      autocomplete: "off",
      spellcheck: "false"
    });
    search.value = st.query;

    var refresh = el("button", {
      type: "button",
      id: "mgr-app-refresh",
      class: "r-btn r-btn--ghost",
      "aria-disabled": st.appsLoading ? "true" : "false",
      text: st.appsLoading ? t("mgr.refreshing") : t("mgr.refresh"),
      on: { click: function () { if (!st.appsLoading) loadApps(); } }
    });

    view.appendChild(el("div", { class: "mgr-tools" }, [
      el("div", { class: "mgr-field mgr-field--search" }, [
        el("label", { class: "mgr-label", for: "mgr-app-search", text: t("mgr.apps.searchLabel") }),
        search
      ]),
      refresh
    ]));

    var totals = { all: (st.apps || []).length };
    STATUSES.forEach(function (code) {
      totals[code] = (st.apps || []).filter(function (a) { return a && a.status === code; }).length;
    });
    var chips = ["all"].concat(STATUSES).map(function (code) {
      return el("button", {
        type: "button",
        id: "mgr-chip-" + code,
        class: "mgr-chip" + (st.status === code ? " is-on" : ""),
        "aria-pressed": st.status === code ? "true" : "false",
        on: {
          click: function () {
            st.status = code;
            paint();
          }
        }
      }, [
        code === "all" ? t("mgr.apps.all") : statusLabel(code),
        " ",
        el("b", { text: String(totals[code] || 0) })
      ]);
    });

    view.appendChild(el("div", { class: "mgr-filters" }, [
      el("span", { class: "mgr-label", id: "mgr-status-label", text: t("mgr.apps.statusLabel") }),
      el("div", { class: "mgr-chips", role: "group", "aria-labelledby": "mgr-status-label" }, chips)
    ]));

    var count = el("p", { class: "mgr-count", role: "status", "aria-live": "polite", text: countText() });
    view.appendChild(count);

    var results = el("div", { class: "mgr-results" });
    function refreshResults() {
      var node = resultsNode();
      if (node) results.replaceChildren(node);
      else results.replaceChildren();
      count.textContent = countText();
    }
    refreshResults();
    search.addEventListener("input", function () {
      st.query = search.value;
      refreshResults();
    });

    view.appendChild(results);
    return view;
  }

  function detailField(dl, labelKey, value) {
    dl.appendChild(el("dt", { text: t(labelKey) }));
    dl.appendChild(el("dd", {}, typeof value === "string" ? [value] : [value]));
  }

  function detailView(a) {
    var name = a.name || t("mgr.unknown");
    var view = el("div", { class: "mgr-view mgr-detail-view" });

    view.appendChild(el("button", {
      type: "button",
      id: "mgr-app-back",
      class: "r-link",
      text: t("mgr.apps.back"),
      on: { click: closeApp }
    }));

    var fields = el("dl", { class: "mgr-fields" });
    detailField(fields, "mgr.col.name", name);
    detailField(fields, "mgr.col.email", a.email
      ? el("a", { href: "mailto:" + a.email, text: a.email })
      : "—");
    detailField(fields, "mgr.field.contact", a.contact || "—");
    detailField(fields, "mgr.col.position", positionName(a));
    detailField(fields, "mgr.col.received", whenOf(a.created_at));
    detailField(fields, "mgr.field.locale", localeName(a.locale));
    detailField(fields, "mgr.field.consent", a.consent === true ? t("mgr.yes") : (a.consent === false ? t("mgr.no") : "—"));

    var statusButtons = STATUSES.map(function (code) {
      var on = a.status === code;
      return el("button", {
        type: "button",
        class: "mgr-status-btn" + (on ? " is-on" : ""),
        "aria-pressed": on ? "true" : "false",
        "data-focus": "status-" + code,
        disabled: st.detailBusy,
        text: statusLabel(code),
        on: { click: function () { setAppStatus(a, code); } }
      });
    });

    var statusRow = el("div", { class: "mgr-statusrow" }, [
      el("span", { class: "mgr-label", id: "mgr-status-hint", text: t("mgr.apps.statusHint") }),
      el("div", { class: "mgr-status-btns", role: "group", "aria-labelledby": "mgr-status-hint" }, statusButtons)
    ]);

    var flashText = st.detailFlash || (st.detailBusy ? t("mgr.apps.savingStatus") : "");

    var detail = el("div", { class: "mgr-detail" }, [
      el("div", { class: "mgr-detail-head" }, [
        el("h2", { id: "mgr-app-title", text: name }),
        statusPill(a.status)
      ]),
      fields,
      el("h3", { text: t("mgr.apps.intro") }),
      el("p", { class: "mgr-text" + (a.intro ? "" : " r-muted"), text: a.intro || t("mgr.apps.noText") }),
      el("h3", { text: t("mgr.apps.reason") }),
      el("p", { class: "mgr-text" + (a.reason ? "" : " r-muted"), text: a.reason || t("mgr.apps.noText") }),
      statusRow,
      el("p", { class: "mgr-flash", role: "status", "aria-live": "polite", text: flashText }),
      st.detailError ? el("p", { class: "r-error", role: "alert", text: st.detailError }) : null
    ]);

    view.appendChild(detail);
    return view;
  }

  /* ---------------- interface ---------------- */

  function mount(node, c) {
    ctx = c;
    root = node;
    if (st.view === "positions") ensurePositions();
    else ensureApps();
    paint();
  }

  window.PerspectivesRecruitmentAdmin = {
    mount: mount,
    repaint: function () { if (root && ctx) paint(); }
  };
})();
