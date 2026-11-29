/* ==========================================================================
   Join Us — page behaviour
   Positions and applications come from js/recruitment-client.js. All copy
   lives under join.* and is merged into window.PerspectivesI18N, following
   the pattern used by js/contribute.js. Language changes update the existing
   DOM in place so nothing the applicant typed is lost.
   ========================================================================== */
(function () {
  "use strict";

  var WORDS = {
    en: {
      "join.kicker": "Join the magazine",
      "join.title": "Join Us",
      "join.lead": "Perspectives is written, edited, and designed by students. If you have been reading us and thinking about the magazine we could be, come and help make it.",
      "join.note1Title": "Who we are looking for",
      "join.note1Body": "Students who read closely, argue kindly, and want to make something worth keeping: writers, editors, designers, photographers, and people who are simply curious.",
      "join.note2Title": "How to write your application",
      "join.note2Body": "Two administrators read every application in full. We care less about a perfect CV than about what you noticed, what you want to write about, and how you say it.",
      "join.formTitle": "Apply to join",
      "join.formLead": "A few short answers. We read every one ourselves.",
      "join.name": "What should we call you?",
      "join.nameHint": "A name or a pen name — whatever you would like us to use.",
      "join.namePh": "Your name, or what you like to be called",
      "join.email": "Email",
      "join.emailHint": "We write back here.",
      "join.contact": "Other contact",
      "join.optional": "optional",
      "join.unit": "words",
      "join.channelPick": "Choose a platform (optional)",
      "join.ch.wechat": "WeChat",
      "join.ch.xiaohongshu": "Xiaohongshu",
      "join.ch.instagram": "Instagram",
      "join.ch.whatsapp": "WhatsApp",
      "join.dial": "Country code",
      "join.ph.wechat": "Phone number (with country code) or WeChat ID",
      "join.ph.xiaohongshu": "Xiaohongshu ID",
      "join.ph.instagram": "Username",
      "join.ph.whatsapp": "Phone number",
      "join.err.contact": "Fill in your contact detail, or choose a platform above.",
      "join.position": "Position",
      "join.positionHint": "The open roles are set by the editors and change through the year.",
      "join.positionPh": "Choose a position",
      "join.positionLoading": "Loading positions…",
      "join.intro": "About you",
      "join.introHint": "Up to 1000 words.",
      "join.introPh": "What do you read, make, or care about? A few sentences is enough.",
      "join.reason": "Why this position",
      "join.reasonHint": "Up to 1000 words.",
      "join.reasonPh": "Why this role?",
      "join.consentA": "I confirm the information above is true, accept the ",
      "join.consentLink": "privacy policy",
      "join.consentB": ", and allow Perspectives to read what I have written.",
      "join.submit": "Send application",
      "join.sending": "Sending…",
      "join.sendNote": "Your details are read by the administrators only.",
      "join.err.name": "Please tell us what to call you.",
      "join.err.email": "Please enter a valid email address.",
      "join.err.position": "That position is no longer open. Please choose another one.",
      "join.err.positionRequired": "Please choose a position.",
      "join.err.intro": "Please write a short introduction.",
      "join.err.introLong": "Please keep the introduction within 1000 words.",
      "join.err.reason": "Please tell us why you would like to join.",
      "join.err.reasonLong": "Please keep the reason within 1000 words.",
      "join.err.consent": "Please tick the box to confirm.",
      "join.err.rate": "Too many applications from this connection. Please try again in ten minutes.",
      "join.err.setup": "The application service is not set up yet. Please write to the editors directly for now.",
      "join.err.network": "Could not reach the server. Check your connection and try again.",
      "join.err.generic": "Something went wrong sending your application. Please try again.",
      "join.emptyTitle": "No positions are open right now",
      "join.emptyBody": "Recruitment pauses between issues. In the meantime, you are very welcome to send us writing, art, or photography.",
      "join.emptyLink": "Go to submissions",
      "join.retry": "Try again",
      "join.loadError": "We could not load the open positions. Check your connection and try again.",
      "join.successKicker": "Thank you",
      "join.successTitle": "Application received",
      "join.successBody": "An editor will read this properly, and we will write back to the email you gave us. In the meantime, thank you for taking the time.",
      "join.successHome": "Back to home",
      "join.successAgain": "Fill in another",
      "join.pageTitle": "Join Us | Perspectives",
      "join.meta": "Join Perspectives, a student-run magazine: see the open roles, how to write your application, and send a short one."
    },

    zh: {
      "join.kicker": "加入杂志编辑部",
      "join.title": "加入我们",
      "join.lead": "Perspectives 由学生写作、编辑、设计。如果你一直在读我们，也在想象这本杂志还能成为什么样子，欢迎来一起做。",
      "join.note1Title": "我们在找谁",
      "join.note1Body": "认真阅读、温和争论、想做出一点留得下来的东西的同学：写作者、编辑、设计师、摄影者，以及只是好奇的人。",
      "join.note2Title": "申请怎么写",
      "join.note2Body": "每份申请由两位管理员完整读完。比起漂亮的履历，我们更在意你注意到了什么、想写什么，以及你怎么说。",
      "join.formTitle": "申请加入",
      "join.formLead": "几个简短的问题。每一份申请都由我们自己读。",
      "join.name": "称呼方式",
      "join.nameHint": "真名、笔名都可以，写你希望我们用的那个。",
      "join.namePh": "我们该怎么称呼你？",
      "join.email": "邮箱",
      "join.emailHint": "我们会回复到这个邮箱。",
      "join.contact": "其他联系方式",
      "join.optional": "选填",
      "join.unit": "字",
      "join.channelPick": "请选择平台（选填）",
      "join.ch.wechat": "微信",
      "join.ch.xiaohongshu": "小红书",
      "join.ch.instagram": "Instagram",
      "join.ch.whatsapp": "WhatsApp",
      "join.dial": "国家电话区号",
      "join.ph.wechat": "请填入手机号（需加国家区号）或微信号",
      "join.ph.xiaohongshu": "请填入小红书 ID",
      "join.ph.instagram": "请填入用户名",
      "join.ph.whatsapp": "请填入电话号码",
      "join.err.contact": "请填入联系方式，或把上面的平台留空。",
      "join.position": "申请岗位",
      "join.positionHint": "招新岗位由编辑部设置，学年中会随时更新。",
      "join.positionPh": "请选择岗位",
      "join.positionLoading": "正在加载岗位……",
      "join.intro": "自我介绍",
      "join.introHint": "最多 1000 字。",
      "join.introPh": "你平时读什么、写什么、在意什么？几句话就够。",
      "join.reason": "申请理由",
      "join.reasonHint": "最多 1000 字。",
      "join.reasonPh": "为什么想申请这个岗位？",
      "join.consentA": "本人承诺以上信息属实，接受",
      "join.consentLink": "隐私政策",
      "join.consentB": "，允许Perspectives阅读我填写的信息。",
      "join.submit": "提交申请",
      "join.sending": "发送中……",
      "join.sendNote": "你的信息只有管理员会看到。",
      "join.err.name": "请填写你的称呼。",
      "join.err.email": "请填写有效的邮箱地址。",
      "join.err.position": "这个岗位已经关闭了，请换一个。",
      "join.err.positionRequired": "请选择申请岗位。",
      "join.err.intro": "请写几句自我介绍。",
      "join.err.introLong": "自我介绍请控制在 1000 字以内。",
      "join.err.reason": "请写一下申请理由。",
      "join.err.reasonLong": "申请理由请控制在 1000 字以内。",
      "join.err.consent": "请勾选确认。",
      "join.err.rate": "这个网络提交得太频繁了，请十分钟后再试。",
      "join.err.setup": "申请服务还没有配置好，请先直接给编辑部写信。",
      "join.err.network": "连不上服务器，请检查网络后再试。",
      "join.err.generic": "提交时出了点问题，请再试一次。",
      "join.emptyTitle": "当前暂无开放岗位",
      "join.emptyBody": "两期杂志之间会暂停招新。这段时间里，也欢迎你给我们投稿——文字、画作、摄影都可以。",
      "join.emptyLink": "去投稿",
      "join.retry": "再试一次",
      "join.loadError": "没能加载招新岗位，请检查网络后再试。",
      "join.successKicker": "谢谢",
      "join.successTitle": "申请已收到",
      "join.successBody": "编辑会认真读完这份申请，并通过你留下的邮箱回复。谢谢你花时间写这些。",
      "join.successHome": "回到首页",
      "join.successAgain": "再填一份",
      "join.pageTitle": "加入我们 | Perspectives",
      "join.meta": "加入 Perspectives 学生杂志：查看开放岗位、了解申请怎么写，并填写一份简短的申请。"
    },

    ja: {
      "join.kicker": "マガジンに参加する",
      "join.title": "参加について",
      "join.lead": "Perspectives は学生が書き、編集し、デザインしている雑誌です。読み続けてくださっている方で、この雑誌がこれから何になれるか考えたことがあるなら、ぜひ一緒に作りませんか。",
      "join.note1Title": "募集している人",
      "join.note1Body": "よく読み、やさしく議論し、残るものを作りたい学生。書き手、編集者、デザイナー、写真家、そしてただ好奇心のある人。",
      "join.note2Title": "応募の書き方",
      "join.note2Body": "すべての応募を管理者二人が最後まで読みます。完璧な経歴より、何に気づいたか、何を書きたいか、どう言葉にするかを見ています。",
      "join.formTitle": "参加を申し込む",
      "join.formLead": "短い質問がいくつか。すべて編集者が自分たちで読みます。",
      "join.name": "お名前（呼び方）",
      "join.nameHint": "本名でもペンネームでも、使ってほしい呼び方を書いてください。",
      "join.namePh": "お名前、または呼んでほしい名前",
      "join.email": "メールアドレス",
      "join.emailHint": "お返事はこちらに送ります。",
      "join.contact": "その他の連絡先",
      "join.optional": "任意",
      "join.unit": "文字",
      "join.channelPick": "プラットフォームを選ぶ（任意）",
      "join.ch.wechat": "WeChat",
      "join.ch.xiaohongshu": "小紅書",
      "join.ch.instagram": "Instagram",
      "join.ch.whatsapp": "WhatsApp",
      "join.dial": "国番号",
      "join.ph.wechat": "電話番号（国番号付き）または WeChat ID",
      "join.ph.xiaohongshu": "小紅書 ID",
      "join.ph.instagram": "ユーザー名",
      "join.ph.whatsapp": "電話番号",
      "join.err.contact": "連絡先を入力するか、上のプラットフォームを空にしてください。",
      "join.position": "応募する役割",
      "join.positionHint": "募集中の役割は編集部が設定し、年度中に更新されます。",
      "join.positionPh": "役割を選ぶ",
      "join.positionLoading": "募集中の役割を読み込み中…",
      "join.intro": "自己紹介",
      "join.introHint": "1000文字まで。",
      "join.introPh": "普段読んでいるもの、作っているもの、関心があること。数行でかまいません。",
      "join.reason": "志望理由",
      "join.reasonHint": "1000文字まで。",
      "join.reasonPh": "なぜこの役割なのか。",
      "join.consentA": "上記の情報は事実であり、",
      "join.consentLink": "プライバシーポリシー",
      "join.consentB": "に同意し、Perspectives が記入内容を読むことを許可します。",
      "join.submit": "応募を送る",
      "join.sending": "送信中…",
      "join.sendNote": "記入内容を読むのは管理者だけです。",
      "join.err.name": "お名前（呼び方）を入力してください。",
      "join.err.email": "有効なメールアドレスを入力してください。",
      "join.err.position": "この役割は募集を終了しました。別の役割を選んでください。",
      "join.err.positionRequired": "応募する役割を選んでください。",
      "join.err.intro": "簡単な自己紹介を書いてください。",
      "join.err.introLong": "自己紹介は1000文字以内にしてください。",
      "join.err.reason": "参加したい理由を書いてください。",
      "join.err.reasonLong": "志望理由は1000文字以内にしてください。",
      "join.err.consent": "確認のチェックを入れてください。",
      "join.err.rate": "この回線からの応募が多すぎます。10分後にもう一度お試しください。",
      "join.err.setup": "応募サービスがまだ準備できていません。しばらくは編集部へ直接メールでご連絡ください。",
      "join.err.network": "サーバーに接続できませんでした。通信状況を確認して、もう一度お試しください。",
      "join.err.generic": "応募の送信中に問題が起きました。もう一度お試しください。",
      "join.emptyTitle": "現在、募集中の役割はありません",
      "join.emptyBody": "号と号の間は募集を休止しています。その間も、文章や絵、写真の投稿はいつでも歓迎します。",
      "join.emptyLink": "投稿へ",
      "join.retry": "もう一度試す",
      "join.loadError": "募集中の役割を読み込めませんでした。通信状況を確認して、もう一度お試しください。",
      "join.successKicker": "ありがとうございます",
      "join.successTitle": "応募を受け取りました",
      "join.successBody": "編集者が最後まで読み、ご記入のメールアドレスにお返事します。時間を割いて書いてくださり、ありがとうございました。",
      "join.successHome": "ホームへ戻る",
      "join.successAgain": "もう一度記入する",
      "join.pageTitle": "参加について | Perspectives",
      "join.meta": "Perspectives 学生マガジンへの参加について。募集中の役割、応募の書き方、短い応募フォームをご案内します。"
    },

    ko: {
      "join.kicker": "매거진에 합류하기",
      "join.title": "참여하기",
      "join.lead": "Perspectives는 학생들이 쓰고, 편집하고, 디자인하는 잡지입니다. 우리를 계속 읽어 왔고 이 잡지가 무엇이 될 수 있을지 생각해 본 적이 있다면, 함께 만들어 주세요.",
      "join.note1Title": "이런 분을 찾습니다",
      "join.note1Body": "꼼꼼히 읽고, 다정하게 논쟁하고, 남길 만한 것을 만들고 싶은 학생. 글쓴이, 편집자, 디자이너, 사진가, 그리고 그저 궁금한 사람.",
      "join.note2Title": "지원서 쓰는 법",
      "join.note2Body": "모든 지원서를 관리자 두 명이 끝까지 읽습니다. 완벽한 이력서보다 무엇을 알아차렸는지, 무엇을 쓰고 싶은지, 어떻게 말하는지를 봅니다.",
      "join.formTitle": "참여 지원",
      "join.formLead": "짧은 질문 몇 가지. 모든 지원서를 편집자가 직접 읽습니다.",
      "join.name": "어떻게 불러드릴까요?",
      "join.nameHint": "본명이든 필명이든, 불러 드리고 싶은 이름으로 적어 주세요.",
      "join.namePh": "이름 또는 불리고 싶은 이름",
      "join.email": "이메일",
      "join.emailHint": "답장은 이 주소로 보냅니다.",
      "join.contact": "다른 연락처",
      "join.optional": "선택",
      "join.unit": "자",
      "join.channelPick": "플랫폼 선택 (선택)",
      "join.ch.wechat": "WeChat",
      "join.ch.xiaohongshu": "샤오훙수",
      "join.ch.instagram": "Instagram",
      "join.ch.whatsapp": "WhatsApp",
      "join.dial": "국가 번호",
      "join.ph.wechat": "전화번호(국가 번호 포함) 또는 WeChat ID",
      "join.ph.xiaohongshu": "샤오훙수 ID",
      "join.ph.instagram": "사용자 이름",
      "join.ph.whatsapp": "전화번호",
      "join.err.contact": "연락처를 입력하거나 위의 플랫폼을 비워 두세요.",
      "join.position": "지원 분야",
      "join.positionHint": "모집 분야는 편집부가 정하며 학기 중에 바뀔 수 있습니다.",
      "join.positionPh": "분야 선택",
      "join.positionLoading": "모집 분야를 불러오는 중…",
      "join.intro": "자기소개",
      "join.introHint": "최대 1000자.",
      "join.introPh": "평소 무엇을 읽고 만들고 관심을 두는지 적어 주세요. 몇 문장이면 충분합니다.",
      "join.reason": "지원 동기",
      "join.reasonHint": "최대 1000자.",
      "join.reasonPh": "왜 이 분야에 지원하는지.",
      "join.consentA": "위 정보가 사실임을 확인하며, ",
      "join.consentLink": "개인정보 처리방침",
      "join.consentB": "에 동의하고 Perspectives가 제가 작성한 내용을 읽도록 허용합니다.",
      "join.submit": "지원서 보내기",
      "join.sending": "보내는 중…",
      "join.sendNote": "작성한 내용은 관리자만 읽습니다.",
      "join.err.name": "불러드릴 이름을 입력해 주세요.",
      "join.err.email": "올바른 이메일 주소를 입력해 주세요.",
      "join.err.position": "이 분야는 모집이 마감되었습니다. 다른 분야를 선택해 주세요.",
      "join.err.positionRequired": "지원할 분야를 선택해 주세요.",
      "join.err.intro": "간단한 자기소개를 작성해 주세요.",
      "join.err.introLong": "자기소개는 1000자 이내로 작성해 주세요.",
      "join.err.reason": "참여하고 싶은 이유를 작성해 주세요.",
      "join.err.reasonLong": "지원 동기는 1000자 이내로 작성해 주세요.",
      "join.err.consent": "확인란에 체크해 주세요.",
      "join.err.rate": "이 연결에서 지원이 너무 많습니다. 10분 후에 다시 시도해 주세요.",
      "join.err.setup": "지원 서비스가 아직 준비되지 않았습니다. 우선 편집부에 직접 메일로 연락해 주세요.",
      "join.err.network": "서버에 연결하지 못했습니다. 연결을 확인한 뒤 다시 시도해 주세요.",
      "join.err.generic": "지원서를 보내는 중 문제가 생겼습니다. 다시 시도해 주세요.",
      "join.emptyTitle": "현재 모집 중인 분야가 없습니다",
      "join.emptyBody": "호와 호 사이에는 모집을 쉬어 갑니다. 그동안에도 글, 그림, 사진 투고는 언제든 환영합니다.",
      "join.emptyLink": "투고하러 가기",
      "join.retry": "다시 시도",
      "join.loadError": "모집 분야를 불러오지 못했습니다. 연결을 확인한 뒤 다시 시도해 주세요.",
      "join.successKicker": "감사합니다",
      "join.successTitle": "지원서를 받았습니다",
      "join.successBody": "편집자가 끝까지 읽고, 남겨 주신 이메일로 답장드리겠습니다. 시간을 내어 작성해 주셔서 감사합니다.",
      "join.successHome": "홈으로",
      "join.successAgain": "하나 더 작성하기",
      "join.pageTitle": "참여하기 | Perspectives",
      "join.meta": "Perspectives 학생 잡지 참여 안내. 모집 분야, 지원서 쓰는 법, 짧은 지원 양식을 확인하세요."
    }
  };

  var I18N = window.PerspectivesI18N;
  var REC = window.PerspectivesRecruitment;

  if (I18N && I18N.translations) {
    Object.keys(WORDS).forEach(function (lang) {
      var dict = I18N.translations[lang] || (I18N.translations[lang] = {});
      Object.keys(WORDS[lang]).forEach(function (key) {
        dict[key] = WORDS[lang][key];
      });
    });
  }

  function currentLang() {
    return (I18N && I18N.current) || "en";
  }

  function dictFor(lang) {
    return (I18N && I18N.translations && I18N.translations[lang]) || WORDS[lang] || WORDS.en;
  }

  function copyFor(key) {
    var dict = dictFor(currentLang());
    if (dict && typeof dict[key] === "string") return dict[key];
    if (WORDS.en[key]) return WORDS.en[key];
    return "";
  }

  function t(key) {
    return copyFor(key) || key;
  }

  function hasCopy(key) {
    return !!key && !!copyFor(key);
  }

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var MAX_LEN = 1000;

  // 其他联系方式：先选平台，再填对应账号；WhatsApp 是电话，所以带国家区号。
  // 与 js/contribute.js 的字段保持一致（改那边时记得同步这里）。
  var CHANNELS = [
    { key: "wechat", label: "WeChat", dial: false, type: "text" },
    { key: "xiaohongshu", label: "Xiaohongshu", dial: false, type: "text" },
    { key: "instagram", label: "Instagram", dial: false, type: "text" },
    { key: "whatsapp", label: "WhatsApp", dial: true, type: "tel" }
  ];

  var DIAL = [
    ["+86", "China"], ["+852", "Hong Kong"], ["+853", "Macao"], ["+886", "Taiwan"],
    ["+81", "Japan"], ["+82", "Korea"], ["+65", "Singapore"], ["+60", "Malaysia"],
    ["+62", "Indonesia"], ["+63", "Philippines"], ["+66", "Thailand"], ["+84", "Vietnam"],
    ["+855", "Cambodia"], ["+856", "Laos"], ["+95", "Myanmar"], ["+91", "India"],
    ["+92", "Pakistan"], ["+94", "Sri Lanka"], ["+880", "Bangladesh"], ["+976", "Mongolia"],
    ["+1", "US / Canada"], ["+44", "UK"], ["+61", "Australia"], ["+64", "New Zealand"],
    ["+33", "France"], ["+49", "Germany"], ["+39", "Italy"], ["+34", "Spain"],
    ["+31", "Netherlands"], ["+32", "Belgium"], ["+41", "Switzerland"], ["+43", "Austria"],
    ["+46", "Sweden"], ["+47", "Norway"], ["+45", "Denmark"], ["+358", "Finland"],
    ["+353", "Ireland"], ["+351", "Portugal"], ["+30", "Greece"], ["+48", "Poland"],
    ["+420", "Czechia"], ["+36", "Hungary"], ["+40", "Romania"], ["+7", "Russia"],
    ["+380", "Ukraine"], ["+90", "Türkiye"], ["+972", "Israel"], ["+971", "UAE"],
    ["+966", "Saudi Arabia"], ["+20", "Egypt"], ["+27", "South Africa"], ["+234", "Nigeria"],
    ["+254", "Kenya"], ["+55", "Brazil"], ["+52", "Mexico"], ["+54", "Argentina"],
    ["+56", "Chile"], ["+57", "Colombia"], ["+51", "Peru"]
  ];

  function channelAt(key) {
    for (var i = 0; i < CHANNELS.length; i += 1) if (CHANNELS[i].key === key) return CHANNELS[i];
    return null;
  }

  function byId(id) {
    return document.getElementById(id);
  }

  var form = byId("joinForm");
  if (!form) return;

  var els = {
    name: byId("join-name"),
    email: byId("join-email"),
    contact: byId("join-contact"),
    contactChannel: byId("join-channel"),
    contactRow: byId("join-contact-row"),
    contactDial: byId("join-dial"),
    contactErr: byId("join-contact-err"),
    position: byId("join-position"),
    intro: byId("join-intro"),
    reason: byId("join-reason"),
    consent: byId("join-consent"),
    nameErr: byId("join-name-err"),
    emailErr: byId("join-email-err"),
    positionErr: byId("join-position-err"),
    introErr: byId("join-intro-err"),
    reasonErr: byId("join-reason-err"),
    consentErr: byId("join-consent-err"),
    introCount: byId("joinIntroCount"),
    reasonCount: byId("joinReasonCount"),
    alert: byId("joinAlert"),
    submit: byId("joinSubmit"),
    head: byId("joinPanelHead"),
    empty: byId("joinEmpty"),
    emptyTitle: byId("joinEmptyTitle"),
    emptyBody: byId("joinEmptyBody"),
    emptyLinkRow: byId("joinEmptyLinkRow"),
    retry: byId("joinRetry"),
    success: byId("joinSuccess"),
    again: byId("joinAgain"),
    meta: byId("joinMeta")
  };

  var state = {
    positions: [],
    loaded: false,
    loading: false,
    sending: false,
    emptyError: false,
    alertKey: ""
  };

  var lastChannel = null;

  function clearContactError() {
    if (!els.contactErr) return;
    els.contactErr.textContent = "";
    els.contact.removeAttribute("aria-invalid");
  }

  function syncChannel() {
    var c = channelAt(els.contactChannel.value);
    if (els.contactChannel.value !== lastChannel) {
      els.contact.value = "";
      lastChannel = els.contactChannel.value;
    }
    els.contactRow.hidden = !c;
    els.contactDial.hidden = !(c && c.dial);
    if (!c) {
      els.contact.removeAttribute("data-join-ph");
      els.contact.removeAttribute("placeholder");
      els.contact.setAttribute("type", "text");
      return;
    }
    els.contact.setAttribute("data-join-ph", "join.ph." + c.key);
    els.contact.setAttribute("placeholder", t("join.ph." + c.key));
    els.contact.setAttribute("type", c.type);
  }

  function contactValue() {
    var c = channelAt(els.contactChannel.value);
    var raw = els.contact.value.trim();
    if (!c || !raw) return "";
    return c.label + ": " + (c.dial ? els.contactDial.value + " " : "") + raw;
  }

  function validateContact() {
    var c = channelAt(els.contactChannel.value);
    if (c && !els.contact.value.trim()) {
      els.contactErr.textContent = t("join.err.contact");
      els.contact.setAttribute("aria-invalid", "true");
      if (typeof els.contact.focus === "function") els.contact.focus();
      return false;
    }
    clearContactError();
    return true;
  }

  function initContact() {
    for (var i = 0; i < DIAL.length; i += 1) {
      var option = document.createElement("option");
      option.value = DIAL[i][0];
      option.textContent = DIAL[i][0] + " " + DIAL[i][1];
      els.contactDial.appendChild(option);
    }
    els.contactDial.setAttribute("aria-label", t("join.dial"));
    els.contactChannel.addEventListener("change", function () {
      syncChannel();
      clearContactError();
      if (els.contactChannel.value) els.contact.focus();
    });
    els.contact.addEventListener("input", function () {
      if (els.contactErr.textContent) clearContactError();
    });
    syncChannel();
  }

  initContact();

  var fields = [
    {
      input: els.name,
      err: els.nameErr,
      emptyKey: "join.err.name",
      valid: function (value) { return value.trim().length > 0; }
    },
    {
      input: els.email,
      err: els.emailErr,
      emptyKey: "join.err.email",
      valid: function (value) { return EMAIL_RE.test(value.trim()); }
    },
    {
      input: els.position,
      err: els.positionErr,
      emptyKey: "join.err.positionRequired",
      valid: function (value) { return value !== ""; }
    },
    {
      input: els.intro,
      err: els.introErr,
      emptyKey: "join.err.intro",
      longKey: "join.err.introLong",
      valid: function (value) { return value.trim().length > 0; }
    },
    {
      input: els.reason,
      err: els.reasonErr,
      emptyKey: "join.err.reason",
      longKey: "join.err.reasonLong",
      valid: function (value) { return value.trim().length > 0; }
    },
    {
      input: els.consent,
      err: els.consentErr,
      emptyKey: "join.err.consent",
      valid: function (value) { return value === true; }
    }
  ];

  function codePointLength(value) {
    return Array.from(value || "").length;
  }

  // 英文按词计数（1000 words），中日韩按字计数（1000 字）。
  function isEnglish() {
    return currentLang() === "en";
  }

  function measure(value) {
    if (!isEnglish()) return codePointLength(value);
    var words = String(value || "").trim().match(/\S+/g);
    return words ? words.length : 0;
  }

  function syncTextLimits() {
    var max = isEnglish() ? 12000 : 1000;
    if (els.intro) els.intro.maxLength = max;
    if (els.reason) els.reason.maxLength = max;
  }

  function setFieldError(field, key) {
    field.activeKey = key || "";
    if (field.err) field.err.textContent = key ? t(key) : "";
    if (key) {
      field.input.setAttribute("aria-invalid", "true");
    } else {
      field.input.removeAttribute("aria-invalid");
    }
  }

  function validateField(field) {
    var value = field.input.type === "checkbox" ? field.input.checked : field.input.value;
    var key = "";

    if (field.longKey && typeof value === "string" && measure(value) > MAX_LEN) {
      key = field.longKey;
    } else if (!field.valid(value)) {
      key = field.emptyKey;
    }

    setFieldError(field, key);
    return !key;
  }

  function validateAll() {
    var first = null;
    fields.forEach(function (field) {
      var ok = validateField(field);
      if (!ok && !first) first = field;
    });
    return first;
  }

  function updateCounter(input, output) {
    var count = measure(input.value);
    output.textContent = count + " / " + MAX_LEN + " " + t("join.unit");
    output.classList.toggle("is-near", count >= 900);
  }

  function updateSubmitLabel() {
    var label = els.submit.querySelector("[data-join]");
    if (label) label.textContent = t(state.sending ? "join.sending" : "join.submit");
  }

  function refreshSubmit() {
    els.submit.disabled = state.sending || !state.loaded || state.positions.length === 0;
  }

  function setSending(on) {
    state.sending = !!on;

    if (on) {
      els.submit.setAttribute("aria-busy", "true");
      form.setAttribute("aria-busy", "true");
    } else {
      els.submit.removeAttribute("aria-busy");
      form.removeAttribute("aria-busy");
    }

    updateSubmitLabel();
    refreshSubmit();
  }

  function clearAlert() {
    state.alertKey = "";
    els.alert.hidden = true;
    els.alert.textContent = "";
  }

  function showAlert(key) {
    state.alertKey = key;
    els.alert.textContent = t(key);
    els.alert.hidden = false;
    if (typeof els.alert.focus === "function") els.alert.focus();
  }

  function messageFor(error) {
    var key = error && error.key;
    if (hasCopy(key)) return copyFor(key);
    return copyFor("join.err.generic");
  }

  function showForm() {
    form.hidden = false;
    els.head.hidden = false;
    els.empty.hidden = true;
    els.success.hidden = true;
  }

  function showEmpty(isError) {
    state.emptyError = !!isError;
    form.hidden = true;
    els.head.hidden = false;
    els.success.hidden = true;
    els.empty.hidden = false;
    els.emptyTitle.textContent = t(isError ? "join.loadError" : "join.emptyTitle");
    els.emptyBody.textContent = t("join.emptyBody");
    els.emptyBody.hidden = !!isError;
    els.emptyLinkRow.hidden = !!isError;
    els.retry.hidden = !isError;
  }

  function showSuccess() {
    clearAlert();
    form.hidden = true;
    els.head.hidden = true;
    els.empty.hidden = true;
    els.success.hidden = false;
    if (typeof els.success.focus === "function") els.success.focus();
  }

  function renderPositions(keepSelection) {
    var previous = keepSelection ? els.position.value : "";

    els.position.innerHTML = "";

    var placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.disabled = true;
    placeholder.selected = true;
    placeholder.textContent = t("join.positionPh");
    els.position.appendChild(placeholder);

    state.positions.forEach(function (position) {
      var option = document.createElement("option");
      option.value = position.id;
      option.textContent = REC && typeof REC.titleFor === "function"
        ? REC.titleFor(position, currentLang())
        : (position.title || position.title_zh || position.id);
      els.position.appendChild(option);
    });

    els.position.disabled = false;

    var stillOpen = previous && state.positions.some(function (position) {
      return position.id === previous;
    });

    els.position.value = stillOpen ? previous : "";
  }

  function finishLoading() {
    state.loading = false;
    els.position.removeAttribute("aria-busy");
  }

  function loadPositions(options) {
    options = options || {};
    if (state.loading) return;

    if (!REC || typeof REC.positions !== "function") {
      state.loaded = true;
      state.positions = [];
      els.position.disabled = true;
      showEmpty(true);
      refreshSubmit();
      return;
    }

    state.loading = true;
    state.loaded = false;
    if (!options.keepSelection) state.positions = [];

    els.position.disabled = true;
    els.position.setAttribute("aria-busy", "true");
    els.position.innerHTML = "";

    var loadingOption = document.createElement("option");
    loadingOption.value = "";
    loadingOption.disabled = true;
    loadingOption.selected = true;
    loadingOption.textContent = t("join.positionLoading");
    els.position.appendChild(loadingOption);

    showForm();
    refreshSubmit();

    REC.positions().then(function (list) {
      finishLoading();
      state.loaded = true;

      state.positions = (Array.isArray(list) ? list : []).filter(function (position) {
        return position && position.open === true;
      });

      if (!state.positions.length) {
        els.position.disabled = true;
        showEmpty(false);
        refreshSubmit();
        return;
      }

      showForm();
      renderPositions(!!options.keepSelection);
      refreshSubmit();
    }, function () {
      finishLoading();
      state.loaded = true;
      state.positions = [];
      els.position.disabled = true;
      showEmpty(true);
      refreshSubmit();
    });
  }

  function resetForm() {
    form.reset();
    els.position.value = "";
    syncChannel();
    clearContactError();
    clearAlert();
    fields.forEach(function (field) {
      setFieldError(field, "");
    });
    updateCounter(els.intro, els.introCount);
    updateCounter(els.reason, els.reasonCount);
    showForm();
    refreshSubmit();
    loadPositions();
    if (typeof els.name.focus === "function") els.name.focus();
  }

  function applyCopy() {
    document.title = t("join.pageTitle");
    if (els.meta) els.meta.setAttribute("content", t("join.meta"));

    var nodes = document.querySelectorAll("[data-join]");
    for (var i = 0; i < nodes.length; i += 1) {
      var key = nodes[i].getAttribute("data-join");
      if (!key) continue;
      nodes[i].textContent = t(key);
      // 「隐私政策」有中文单页，中文时不要把人带去英文页
      if (key === "join.consentLink" && nodes[i].tagName === "A") {
        nodes[i].setAttribute("href", currentLang() === "zh" ? "privacy-zh.html" : "privacy.html");
      }
    }

    els.contactDial.setAttribute("aria-label", t("join.dial"));
    syncChannel();
    syncTextLimits();

    var placeholders = document.querySelectorAll("[data-join-ph]");
    for (var j = 0; j < placeholders.length; j += 1) {
      var phKey = placeholders[j].getAttribute("data-join-ph");
      if (phKey) placeholders[j].setAttribute("placeholder", t(phKey));
    }

    if (!state.loaded) {
      var option = els.position.options[0];
      if (option) option.textContent = t("join.positionLoading");
    } else if (state.positions.length) {
      renderPositions(true);
    }

    updateCounter(els.intro, els.introCount);
    updateCounter(els.reason, els.reasonCount);

    fields.forEach(function (field) {
      if (field.activeKey) setFieldError(field, field.activeKey);
    });

    if (state.alertKey) els.alert.textContent = t(state.alertKey);
    if (!els.empty.hidden) showEmpty(state.emptyError);

    updateSubmitLabel();
    refreshSubmit();
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (state.sending) return;
    if (!state.loaded || !state.positions.length) return;

    clearAlert();

    var firstInvalid = validateAll();
    if (firstInvalid) {
      if (typeof firstInvalid.input.focus === "function") firstInvalid.input.focus();
      return;
    }
    if (!validateContact()) return;

    if (!REC || typeof REC.apply !== "function") {
      showAlert("join.err.generic");
      return;
    }

    setSending(true);

    var payload = {
      name: els.name.value.trim(),
      email: els.email.value.trim(),
      contact: contactValue(),
      position_id: els.position.value,
      intro: els.intro.value.trim(),
      reason: els.reason.value.trim(),
      consent: true,
      locale: currentLang()
    };

    REC.apply(payload).then(function (result) {
      if (!result || result.ok !== true) {
        var rejected = new Error("The application was not accepted.");
        rejected.key = "";
        throw rejected;
      }
      showSuccess();
    }).catch(function (error) {
      showAlert(messageFor(error));
      if (error && error.key === "join.err.position") {
        loadPositions({ keepSelection: true });
      }
    }).then(function () {
      setSending(false);
    });
  });

  fields.forEach(function (field) {
    var eventName = (field.input.tagName === "SELECT" || field.input.type === "checkbox")
      ? "change"
      : "input";

    field.input.addEventListener(eventName, function () {
      if (field.input === els.intro) updateCounter(els.intro, els.introCount);
      if (field.input === els.reason) updateCounter(els.reason, els.reasonCount);
      if (field.activeKey) validateField(field);
    });
  });

  els.again.addEventListener("click", resetForm);
  els.retry.addEventListener("click", function () {
    loadPositions();
  });

  document.addEventListener("languagechange", applyCopy);

  updateCounter(els.intro, els.introCount);
  updateCounter(els.reason, els.reasonCount);

  if (I18N && typeof I18N.setLanguage === "function") {
    I18N.setLanguage(currentLang());
  }

  applyCopy();
  loadPositions();
}());
