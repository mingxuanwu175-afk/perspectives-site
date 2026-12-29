/* Shared bilingual copy and completed page framing. */
(function () {
  "use strict";
  var i18n = window.PerspectivesI18N;
  if (!i18n) return;
  var words = {
    en: {
      "Business": "Collaborate", "Article": "Read", "Contribution": "Submit work",
      "page.business": "Collaborate | Perspectives", "page.contact": "Contact | Perspectives",
      "site.description": "An independent student magazine for young creators.",
      "ar.open": "Open original PDF", "ar.download": "Download original PDF",
      "ar.originalLayout": "Explore the original layout", "ar.layoutPage": "Original layout, page {n}",
      "ar.originalNote": "The original pages keep the published artwork and typography. The reading text above follows your chosen language.",
      "site.loading": "Loading the magazine…", "site.breadcrumb": "You are here",
      "ar.visualNote": "Original artwork and page design. Translated captions and text follow below; select an image to see it at full size.",
      "ar.collectionNote": "A selection of the works published on this website, in their original layouts. This is a website collection, with original issue page numbers, rather than the complete print issue.",
      "ar.translatedContents": "Read in your chosen language", "ar.backIssue": "More from Issue {n}",
      "ar.flip": "Browse the collection", "ar.flipTitle": "Issue {n}: website collection",
      "business.title": "Work with Perspectives",
      "business.lead": "A student-led magazine for young writers, artists and curious readers.",
      "business.create": "Make something together",
      "business.createBody": "For creative collaborations, student projects and conversations between schools, write to the editorial team with your idea.",
      "business.submit": "Have a piece to share? Submit your work",
      "business.support": "Partnership enquiries",
      "business.supportBody": "For partnerships, sponsorship or advertising enquiries, tell us what you have in mind. We will discuss the scope with you before making any commitment.",
      "business.contact": "Start a conversation",
      "business.details": "Include your organisation, proposal, timeframe and contact details.",
      "business.about": "Read about the magazine",
      "account.storyTitle": "Your work, in one place.",
      "account.storyLead": "Sign in to submit a piece and follow its progress with the editorial team.",
      "account.readNote": "You can read the magazine without an account.",
      "account.readLink": "Explore the latest issue",
      "submit.storyTitle": "Send your work to Perspectives.",
      "submit.storyLead": "Writing, art and photography from young creators. The editors review your work privately and ask before publishing it.",
      "submit.process": "What happens after I submit?",
      "submit.step1": "Send your files", "submit.step1Body": "Add your work and tell us how to contact you.",
      "submit.step2": "Follow its progress", "submit.step2Body": "Sign in to your account to see the review status.",
      "submit.step3": "Confirm the publication", "submit.step3Body": "The editors ask for your agreement before your work appears in the magazine.",
      "submit.readLink": "Explore published work from Issue 2",
      "submit.coverCredit": "Issue 2 · Cover art by Jiu Yuji Xingzhou",
      "security.storyTitle": "Account access",
      "security.storyLead": "Use the email address you registered with. If you remember your password, you can return to sign in.",
      "security.signin": "Return to sign in", "security.contact": "Contact the editors for help",
      "site.chooseFile": "Choose file", "site.noFile": "No file selected",
      "site.showPassword": "Show", "site.hidePassword": "Hide",
      "ma.titleEn": "English title", "ma.titleZh": "Chinese title", "ma.authorEn": "Author credit in English", "ma.authorZh": "Author credit in Chinese",
      "ma.standEn": "English summary", "ma.standZh": "Chinese summary", "ma.bodyEn": "Complete English text", "ma.bodyZh": "Complete Chinese text",
      "ma.sourcePages": "Pages in the original issue (for example 20–23)", "ma.bodyHint": "Separate paragraphs with a blank line. The original layout remains available to readers.",
      "ma.err.issue": "This library currently includes Issue 1 and Issue 2 only.", "ma.err.editions": "Before publishing, add the original issue and page references, both titles, author credits and complete texts in English and Chinese.",
      "site.error": "We could not complete that action. Please try again.",
      "site.network": "The connection was interrupted. Please check your connection and try again.",
      "site.access": "You do not have permission to make this change.",
      "site.session": "Please sign in again to continue.",
      "site.rate": "There have been too many attempts. Please wait a moment and try again."
    },
    zh: {
      "Business": "合作", "Article": "阅读", "Contribution": "作品投稿",
      "page.business": "合作 | Perspectives", "page.contact": "联系我们 | Perspectives",
      "g.continue": "使用谷歌账号继续", "footer.top": "返回顶部",
      "site.description": "由学生创办，面向年轻创作者的独立杂志。",
      "ar.open": "打开原刊文件", "ar.download": "下载原刊文件",
      "ar.originalLayout": "查看原刊版面", "ar.layoutPage": "原刊版面，第 {n} 页",
      "ar.originalNote": "这里保留原刊的画作与排版；上方正文随所选语言切换。",
      "site.loading": "正在加载刊物……", "site.breadcrumb": "当前位置",
      "ar.visualNote": "保留画作与原刊排版，下方附所选语言的说明与正文；点击图片可查看大图。",
      "ar.collectionNote": "这里汇集本站已发布作品的原刊版面，保留原期页码。它是网站作品选集，并非完整纸刊。",
      "ar.translatedContents": "按所选语言阅读", "ar.backIssue": "阅读第 {n} 期其他作品",
      "ar.flip": "翻阅作品选集", "ar.flipTitle": "第 {n} 期：网站作品选集",
      "business.title": "与我们合作",
      "business.lead": "一本由学生主导，面向年轻作者、艺术创作者与好奇读者的杂志。",
      "business.create": "一起完成新的创作",
      "business.createBody": "如果你有创作合作、学生项目或校际交流的想法，欢迎写信与编辑部讨论。",
      "business.submit": "已有作品？前往投稿",
      "business.support": "合作咨询",
      "business.supportBody": "合作、赞助或广告相关事宜，请先告诉我们你的想法。我们会与你讨论具体范围，再确认是否合作。",
      "business.contact": "从一封邮件开始",
      "business.details": "请说明所属机构、合作想法、大致时间和联系方式。",
      "business.about": "了解这本杂志",
      "account.storyTitle": "你的作品，在这里相遇。",
      "account.storyLead": "登录后即可投递作品，并随时查看编辑部的审阅进度。",
      "account.readNote": "阅读刊物无需注册或登录。",
      "account.readLink": "阅读最新一期",
      "submit.storyTitle": "向我们投稿。",
      "submit.storyLead": "我们接收年轻创作者的写作、画作和摄影。作品先由编辑部私下审阅，刊登前会征求你的同意。",
      "submit.process": "投稿后会发生什么？",
      "submit.step1": "提交作品", "submit.step1Body": "添加作品文件，并留下你的联系方式。",
      "submit.step2": "查看进度", "submit.step2Body": "登录自己的账号，查看作品的审阅状态。",
      "submit.step3": "确认刊登", "submit.step3Body": "作品刊登前，编辑部会先征求你的同意。",
      "submit.readLink": "阅读第二期已发布作品",
      "submit.coverCredit": "第二期·封面画作：旧雨季行舟_",
      "security.storyTitle": "找回账号访问",
      "security.storyLead": "请使用注册时填写的邮箱。如果仍记得密码，可以直接返回登录。",
      "security.signin": "返回登录", "security.contact": "联系编辑部寻求帮助",
      "site.chooseFile": "选择文件", "site.noFile": "尚未选择文件",
      "site.showPassword": "显示", "site.hidePassword": "隐藏",
      "ma.titleEn": "英文标题", "ma.titleZh": "中文标题", "ma.authorEn": "英文作者署名", "ma.authorZh": "中文作者署名",
      "ma.standEn": "英文摘要", "ma.standZh": "中文摘要", "ma.bodyEn": "完整英文正文", "ma.bodyZh": "完整中文正文",
      "ma.sourcePages": "原刊页码（例如20—23）", "ma.bodyHint": "用空行分隔段落。读者仍可查看原刊版面。",
      "ma.err.issue": "目前文章库只收录第一期和第二期。", "ma.err.editions": "发布前请补齐原刊期号、页码、中英文标题、作者署名和两种语言的完整正文。",
      "site.error": "操作未能完成，请稍后重试。",
      "site.network": "连接中断，请检查网络后重试。",
      "site.access": "你没有执行这项修改的权限。",
      "site.session": "请重新登录后继续。",
      "site.rate": "尝试次数较多，请稍等片刻后重试。"
    }
  };
  Object.keys(words).forEach(function (lang) {
    Object.assign(i18n.translations[lang], words[lang]);
    i18n.translations[lang].copyright = lang === "zh"
      ? "© " + new Date().getFullYear() + " Perspectives 学生杂志（网站与版面设计）。作品版权归各位创作者所有。"
      : "© " + new Date().getFullYear() + " Perspectives Student Magazine (site and design). Each work belongs to its creator.";
  });
  i18n.error = function (error) {
    var message = String(error && (error.message || error.error_description) || error || "");
    var key = /network|fetch|connection|offline|timeout/i.test(message) ? "site.network"
      : /permission|denied|row.level|forbidden/i.test(message) ? "site.access"
      : /jwt|expired|unauthori[sz]ed|session/i.test(message) ? "site.session"
      : /rate|too many|seconds/i.test(message) ? "site.rate" : "site.error";
    return (i18n.translations[i18n.current] || words.en)[key] || words.en[key];
  };
  function text(tag, key, className) {
    var node = document.createElement(tag);
    node.setAttribute("data-i18n", key);
    if (className) node.className = className;
    return node;
  }
  function translateLooseText() {
    var index = {};
    ["en", "zh"].forEach(function (l) {
      Object.keys(i18n.translations[l]).forEach(function (key) {
        var value = i18n.translations[l][key];
        if (typeof value === "string" && value && value.indexOf("{") === -1 && !index[value]) index[value] = key;
      });
    });
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), node;
    while ((node = walker.nextNode())) {
      var parent = node.parentElement;
      if (!parent || parent.closest("script,style,textarea,input,[data-i18n],.edition-body,.edition-gallery,.ar-read-title,.ar-read-by,.ar-row-body,.nt-card-title,.st-name,.st-reason")) continue;
      var value = node.nodeValue, trimmed = value.trim(), key = index[trimmed];
      if (!key) continue;
      var replacement = i18n.translations[i18n.current][key];
      if (replacement && replacement !== trimmed) node.nodeValue = value.replace(trimmed, replacement);
    }
    document.querySelectorAll("[data-title-en][data-title-zh]").forEach(function (heading) {
      var title = heading.getAttribute(i18n.current === "zh" ? "data-title-zh" : "data-title-en");
      if (heading.textContent !== title) heading.textContent = title;
    });
    document.querySelectorAll("[data-confirmed-at]").forEach(function (node) {
      var when = new Date(node.getAttribute("data-confirmed-at")).toLocaleDateString(i18n.current === "zh" ? "zh-CN" : "en-GB", { year: "numeric", month: "short", day: "numeric" });
      var message = i18n.translations[i18n.current]["ma.confirmedAt"].replace("{when}", when);
      if (node.textContent !== message) node.textContent = message;
    });
    document.querySelectorAll(".site-file").forEach(function (wrap) {
      var input = wrap.querySelector("input"), name = wrap.querySelector(".site-file-name");
      var filename = input.files && input.files.length ? Array.prototype.map.call(input.files, function (f) { return f.name; }).join(", ") : i18n.translations[i18n.current]["site.noFile"];
      if (name.textContent !== filename) name.textContent = filename;
    });
    document.querySelectorAll(".c-remove").forEach(function (button) {
      var filename = button.closest("li").querySelector(".c-fname").textContent;
      var label = i18n.translations[i18n.current]["c.remove"] + " " + filename;
      if (button.getAttribute("aria-label") !== label) button.setAttribute("aria-label", label);
    });
    document.querySelectorAll("[data-site-contact]").forEach(function (link) {
      link.href = i18n.current === "zh" ? "contact-zh.html" : "contact.html";
    });
  }
  function decorateInputs() {
    document.querySelectorAll('input[type="file"]').forEach(function (input, index) {
      if (input.classList.contains("c-fileinput")) return;
      if (input.closest(".site-file")) return;
      if (!input.id) input.id = "site-file-" + index;
      var wrap = document.createElement("div"); wrap.className = "site-file";
      input.parentNode.insertBefore(wrap, input);
      var label = text("label", "site.chooseFile", "site-file-button");
      label.htmlFor = input.id;
      label.textContent = i18n.translations[i18n.current]["site.chooseFile"];
      var name = document.createElement("span"); name.className = "site-file-name";
      name.setAttribute("aria-live", "polite");
      input.classList.add("site-file-input");
      wrap.appendChild(label); wrap.appendChild(input); wrap.appendChild(name);
      input.addEventListener("change", translateLooseText);
    });
    document.querySelectorAll('input[type="password"]').forEach(function (input, index) {
      if (input.closest(".site-password")) return;
      if (!input.id) input.id = "site-password-" + index;
      var wrap = document.createElement("div"); wrap.className = "site-password";
      input.parentNode.insertBefore(wrap, input); wrap.appendChild(input);
      var toggle = text("button", "site.showPassword", "site-password-toggle");
      toggle.type = "button"; toggle.setAttribute("aria-controls", input.id); toggle.setAttribute("aria-pressed", "false");
      toggle.textContent = i18n.translations[i18n.current]["site.showPassword"];
      toggle.addEventListener("click", function () {
        var show = input.type === "password"; input.type = show ? "text" : "password";
        var key = show ? "site.hidePassword" : "site.showPassword";
        toggle.setAttribute("data-i18n", key); toggle.textContent = i18n.translations[i18n.current][key];
        toggle.setAttribute("aria-pressed", show ? "true" : "false");
      });
      wrap.appendChild(toggle);
    });
    translateLooseText();
  }
  function finish() {
    var page = location.pathname.split("/").pop() || "index.html";
    document.body.setAttribute("data-page", page);
    document.querySelectorAll(".nav_links > a").forEach(function (link) {
      var target = link.getAttribute("href");
      var matches = target === page || (target === "about.html" && page === "about-zh.html")
        || (target === "/submit" && page === "contribution.html")
        || (target === "article.html" && (page === "read.html" || page === "flipbook.html"));
      if (matches) link.setAttribute("aria-current", "page");
    });
    var account = document.getElementById("account");
    if (account && !document.querySelector(".account-layout")) {
      var layout = document.createElement("div");
      layout.className = "account-layout";
      account.parentNode.insertBefore(layout, account);
      var story = document.createElement("section");
      story.className = "account-story";
      story.appendChild(text("h1", "account.storyTitle"));
      story.appendChild(text("p", "account.storyLead", "info-lead"));
      story.appendChild(text("p", "account.readNote", "account-read-note"));
      var read = text("a", "account.readLink", "text-link");
      read.href = "article.html?issue=2";
      story.appendChild(read);
      var cover = document.createElement("img");
      cover.src = "img/issue2-cover.jpg";
      cover.alt = "";
      cover.className = "account-issue-cover";
      story.appendChild(cover);
      layout.appendChild(story);
      layout.appendChild(account);
    }
    var contribute = document.getElementById("contribute");
    if (contribute && !contribute.closest(".task-layout")) {
      var submissionLayout = document.createElement("div");
      submissionLayout.className = "task-layout task-layout--submit";
      contribute.parentNode.insertBefore(submissionLayout, contribute);
      var submissionStory = document.createElement("aside");
      submissionStory.className = "task-story account-story";
      submissionStory.appendChild(text("h1", "submit.storyTitle"));
      submissionStory.appendChild(text("p", "submit.storyLead", "info-lead"));
      var process = document.createElement("details"); process.className = "task-process";
      process.open = window.matchMedia("(min-width: 900px)").matches;
      process.appendChild(text("summary", "submit.process"));
      var steps = document.createElement("ol");
      [1, 2, 3].forEach(function (number) {
        var item = document.createElement("li");
        item.appendChild(text("strong", "submit.step" + number));
        item.appendChild(text("p", "submit.step" + number + "Body"));
        steps.appendChild(item);
      });
      process.appendChild(steps);
      var issue = document.createElement("a"); issue.href = "article.html?issue=2"; issue.className = "task-edition";
      var artwork = document.createElement("img"); artwork.src = "img/issue2-cover.jpg"; artwork.alt = ""; artwork.width = 120; artwork.height = 169;
      var issueText = document.createElement("div");
      issueText.appendChild(text("span", "submit.readLink", "text-link"));
      issueText.appendChild(text("p", "submit.coverCredit"));
      issue.appendChild(artwork); issue.appendChild(issueText); submissionStory.appendChild(issue); submissionStory.appendChild(process);
      submissionLayout.appendChild(submissionStory); submissionLayout.appendChild(contribute);
    }
    var passwordPage = document.getElementById("change-password");
    if (passwordPage && !passwordPage.closest(".task-layout")) {
      var passwordLayout = document.createElement("div"); passwordLayout.className = "task-layout task-layout--password";
      passwordPage.parentNode.insertBefore(passwordLayout, passwordPage);
      var passwordStory = document.createElement("section"); passwordStory.className = "task-story account-story";
      passwordStory.appendChild(text("h1", "security.storyTitle"));
      passwordStory.appendChild(text("p", "security.storyLead", "info-lead"));
      var signInLink = text("a", "security.signin", "text-link"); signInLink.href = "account.html";
      var helpLink = text("a", "security.contact", "text-link"); helpLink.href = i18n.current === "zh" ? "contact-zh.html" : "contact.html";
      helpLink.setAttribute("data-site-contact", "");
      var recoveryLinks = document.createElement("div"); recoveryLinks.className = "task-help-links";
      recoveryLinks.appendChild(signInLink); recoveryLinks.appendChild(helpLink); passwordStory.appendChild(recoveryLinks);
      passwordLayout.appendChild(passwordStory); passwordLayout.appendChild(passwordPage);
    }
    document.querySelectorAll(".ar-crumbs").forEach(function (node) {
      node.setAttribute("data-i18n-aria-label", "site.breadcrumb");
    });
    ["ar-home", "ar-list", "ar-read"].forEach(function (id) {
      var root = document.getElementById(id);
      if (root && !root.children.length) {
        var loading = text("p", "site.loading", "site-loading");
        loading.setAttribute("role", "status");
        root.appendChild(loading);
      }
    });
    var main = document.querySelector(".content-page, .privacy-page");
    if (main) main.classList.add("info-page");
    var footer = document.querySelector("footer .footer-content");
    if (footer && !footer.querySelector(".footer-about")) {
      var about = document.createElement("div");
      about.className = "footer-about";
      var name = document.createElement("a");
      name.href = "index.html";
      name.className = "footer-brand";
      name.textContent = "Perspectives";
      about.appendChild(name);
      about.appendChild(text("p", "site.description"));
      footer.insertBefore(about, footer.firstChild);
    }
    i18n.setLanguage(i18n.current);
    decorateInputs();
    var queued = false;
    new MutationObserver(function (changes) {
      if (queued || !changes.some(function (c) { return c.addedNodes.length; })) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; decorateInputs(); });
    }).observe(document.body, { childList: true, subtree: true });
  }
  document.addEventListener("languagechange", translateLooseText);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", finish);
  else finish();
})();
