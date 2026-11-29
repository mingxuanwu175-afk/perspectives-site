/* Shared data layer for the Join Us form and the recruitment tab in manage.
 *
 * Production  -> /api/recruitment (private Supabase Storage JSON)
 * Local file  -> localStorage, so the pages can be previewed without Vercel.
 *
 * window.PerspectivesRecruitment = {
 *   positions(),
 *   apply({ name, email, contact, position_id, intro, reason, consent, locale }),
 *   titleFor(position, lang),
 *   admin: { applications(token), savePositions(token, positions),
 *            setStatus(token, id, status) },
 *   isLocal()
 * }
 */
(function () {
  "use strict";

  var API = "/api/recruitment";
  var POS_KEY = "perspectives:recruitment:positions";
  var APP_KEY = "perspectives:recruitment:applications";
  var LOCAL_HOST = location.protocol === "file:" ||
    /^(localhost|127\.0\.0\.1|\[::1\])$/i.test(location.hostname);

  var DEFAULTS = [
    { id: "editorial", title: "Editorial", title_zh: "文字编辑", open: true },
    { id: "design", title: "Design", title_zh: "视觉设计", open: true },
    { id: "social", title: "Social media", title_zh: "社交媒体", open: true },
    { id: "photo", title: "Photo & video", title_zh: "摄影与影像", open: true }
  ];
  var STATUSES = ["new", "reviewed", "shortlisted", "declined"];

  var mode = "api";

  function isLocal() { return mode === "local"; }

  function readLocal(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeLocal(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      throw new Error("This browser could not store the application.");
    }
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function localPositions() {
    var list = readLocal(POS_KEY, null);
    return Array.isArray(list) ? clone(list) : clone(DEFAULTS);
  }

  function localApplications() {
    var list = readLocal(APP_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function uid() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
      var r = (Math.random() * 16) | 0;
      var v = c === "x" ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  function titleFor(position, lang) {
    if (!position) return "";
    if (lang === "zh" && position.title_zh) return position.title_zh;
    return position.title || position.title_zh || "";
  }

  function request(query, options) {
    return fetch(API + (query || ""), options || {}).then(function (res) {
      if (res.status === 404 || res.status === 405) {
        if (LOCAL_HOST) {
          mode = "local";
          throw { local: true };
        }
        throw makeError("The recruitment service is not available.", "join.err.setup", res.status);
      }
      return res.text().then(function (text) {
        var data = {};
        try { data = text ? JSON.parse(text) : {}; } catch (e) { /* not JSON */ }
        if (!res.ok) {
          throw makeError(data.error || ("Request failed (" + res.status + ")"), data.key, res.status);
        }
        return data;
      });
    }, function () {
      if (!LOCAL_HOST) throw makeError("Could not reach the recruitment service.", "join.err.network", 0);
      mode = "local";
      throw { local: true };
    });
  }

  function makeError(message, key, status) {
    var error = new Error(message);
    error.key = key || "";
    error.status = status || 0;
    return error;
  }

  function authHeaders(token) {
    return token ? { Authorization: "Bearer " + token } : {};
  }

  function localApply(payload) {
    var positions = localPositions();
    var position = null;
    for (var i = 0; i < positions.length; i += 1) {
      if (positions[i].id === payload.position_id && positions[i].open) { position = positions[i]; break; }
    }
    if (!position) {
      throw makeError("That position is not open any more.", "join.err.position", 0);
    }
    var row = {
      id: uid(),
      created_at: new Date().toISOString(),
      status: "new",
      name: payload.name,
      email: payload.email,
      contact: payload.contact || "",
      position_id: position.id,
      position: { title: position.title, title_zh: position.title_zh },
      intro: payload.intro,
      reason: payload.reason,
      consent: true,
      locale: payload.locale || "en"
    };
    var list = localApplications();
    list.unshift(row);
    writeLocal(APP_KEY, list);
    return { ok: true, id: row.id };
  }

  function positions() {
    if (mode === "local") return Promise.resolve(localPositions());
    return request("?resource=positions").then(function (data) {
      return Array.isArray(data.positions) ? data.positions : clone(DEFAULTS);
    }).catch(function (error) {
      if (error && error.local) return localPositions();
      throw error;
    });
  }

  function apply(payload) {
    if (mode === "local") {
      return new Promise(function (resolve, reject) {
        try { resolve(localApply(payload)); } catch (e) { reject(e); }
      });
    }
    return request("", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.assign({ action: "apply" }, payload))
    }).catch(function (error) {
      if (error && error.local) return localApply(payload);
      throw error;
    });
  }

  function applications(token) {
    if (mode === "local") return Promise.resolve(localApplications().slice());
    return request("?resource=applications", { headers: authHeaders(token) }).then(function (data) {
      return Array.isArray(data.applications) ? data.applications : [];
    }).catch(function (error) {
      if (error && error.local) return localApplications().slice();
      throw error;
    });
  }

  function savePositions(token, list) {
    if (mode === "local") {
      return new Promise(function (resolve) {
        var clean = (list || []).map(function (position, index) {
          return {
            id: position.id || "role-" + (index + 1),
            title: String(position.title || "").trim(),
            title_zh: String(position.title_zh || "").trim(),
            open: position.open !== false
          };
        }).filter(function (position) { return position.title || position.title_zh; });
        writeLocal(POS_KEY, clean);
        resolve(clean);
      });
    }
    return request("", {
      method: "POST",
      headers: Object.assign({ "Content-Type": "application/json" }, authHeaders(token)),
      body: JSON.stringify({ action: "save-positions", positions: list })
    }).then(function (data) {
      return Array.isArray(data.positions) ? data.positions : [];
    }).catch(function (error) {
      if (error && error.local) return savePositions(token, list);
      throw error;
    });
  }

  function setStatus(token, id, status) {
    if (mode === "local") {
      return new Promise(function (resolve, reject) {
        var list = localApplications();
        var row = null;
        for (var i = 0; i < list.length; i += 1) {
          if (list[i].id === id) { row = list[i]; break; }
        }
        if (!row) return reject(makeError("Unknown application.", "join.err.application", 0));
        row.status = status;
        row.reviewed_at = new Date().toISOString();
        writeLocal(APP_KEY, list);
        resolve(row);
      });
    }
    return request("", {
      method: "POST",
      headers: Object.assign({ "Content-Type": "application/json" }, authHeaders(token)),
      body: JSON.stringify({ action: "set-status", id: id, status: status })
    }).then(function (data) {
      return data.application;
    }).catch(function (error) {
      if (error && error.local) return setStatus(token, id, status);
      throw error;
    });
  }

  window.PerspectivesRecruitment = {
    positions: positions,
    apply: apply,
    titleFor: titleFor,
    statuses: STATUSES.slice(),
    defaults: clone(DEFAULTS),
    isLocal: isLocal,
    admin: {
      applications: applications,
      savePositions: savePositions,
      setStatus: setStatus
    }
  };
})();
