/* Published editions: one verified source, complete English and Chinese text. */
(function () {
  "use strict";
  var snapshot;
  var knownSources = {};
  var held = ["9cddfa77-0f75-4ab1-9a7c-32747140fd94", "6ba66083-c193-41ee-a30b-33136107a14e"];
  function language() { return window.PerspectivesI18N && window.PerspectivesI18N.current === "zh" ? "zh" : "en"; }
  function parse(value) {
    if (value && typeof value === "object") return value;
    try { var parsed = JSON.parse(value || "null"); return parsed && parsed.version === 1 ? parsed : null; }
    catch (e) { return null; }
  }
  function complete(edition) {
    return !!edition && edition.version === 1 && edition.source && [1, 2].indexOf(+edition.source.issue) !== -1
      && ["en", "zh"].every(function (l) {
        var text = edition[l];
        return text && text.title && text.author && Array.isArray(text.sections) && text.sections.length
          && text.sections.every(function (section) { return Array.isArray(section.paragraphs) && section.paragraphs.length; });
      });
  }
  function load() {
    if (!snapshot) snapshot = fetch("content/library.json").then(function (response) {
      if (!response.ok) throw new Error("Published library unavailable");
      return response.json();
    }).then(function (rows) {
      rows.forEach(function (row) {
        var edition = parse(row.content);
        if (edition && edition.source) knownSources[+row.issue] = edition.source;
      });
      return rows;
    });
    return snapshot;
  }
  function hydrate(row, fallback) {
    if (!row || held.indexOf(row.id) !== -1 || [1, 2].indexOf(+row.issue) === -1) return null;
    var edition = parse(row.content), source = row;
    if (!complete(edition) && fallback) { source = fallback; edition = parse(fallback.content); }
    if (!complete(edition)) return null;
    var result = Object.assign({}, source);
    result.edition = edition;
    result.originalTitle = source.title;
    ["title", "author_name", "standfirst"].forEach(function (key) {
      var field = key === "author_name" ? "author" : key;
      Object.defineProperty(result, key, { configurable: true, enumerable: true, get: function () {
        return edition[language()][field] || (field === "standfirst" ? "" : source[key]);
      } });
    });
    result.currentText = function () { return edition[language()]; };
    return result;
  }
  function filter(rows, query) {
    var params = new URLSearchParams(query || ""), id = params.get("id"), issue = params.get("issue");
    if (id && id.indexOf("eq.") === 0) rows = rows.filter(function (row) { return row.id === id.slice(3); });
    if (issue && issue.indexOf("eq.") === 0) rows = rows.filter(function (row) { return +row.issue === +issue.slice(3); });
    if (params.get("featured") === "is.true") rows = rows.filter(function (row) { return row.featured; });
    rows.sort(params.get("order") === "featured_rank.asc"
      ? function (a, b) { return (a.featured_rank || 99) - (b.featured_rank || 99); }
      : function (a, b) { return String(b.published_at || "").localeCompare(String(a.published_at || "")); });
    var limit = +params.get("limit");
    return limit > 0 ? rows.slice(0, limit) : rows;
  }
  function merge(rows, saved, query) {
    var byId = {};
    saved.forEach(function (row) { byId[row.id] = row; });
    return filter(rows.map(function (row) { return hydrate(row, byId[row.id]); }).filter(Boolean), query);
  }
  function asset(path) {
    if (!path) return "";
    return /^(content|books|img)\//.test(path) ? path : null;
  }
  function renderText(parent, edition, locale) {
    var text = edition[locale || language()];
    if (!text) return;
    text.sections.forEach(function (section) {
      var group = document.createElement("section");
      group.className = "edition-section";
      if (section.heading) { var heading = document.createElement("h2"); heading.textContent = section.heading; group.appendChild(heading); }
      section.paragraphs.forEach(function (paragraph) {
        var node = document.createElement("p");
        if (typeof paragraph === "string") node.textContent = paragraph;
        else { node.textContent = paragraph.text || ""; if (paragraph.emphasis) node.className = "edition-emphasis"; }
        group.appendChild(node);
      });
      parent.appendChild(group);
    });
  }
  window.PerspectivesEditions = { load: load, parse: parse, complete: complete, merge: merge,
    filter: filter, hydrate: hydrate, asset: asset, renderText: renderText, language: language,
    sourceForIssue: function (issue) { return knownSources[+issue] || null; } };
})();
