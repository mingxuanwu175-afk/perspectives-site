// The editors' address is put together here, so that programs collecting addresses from the pages do not find it whole.
(function () {
  var mail = ["xwaperspectives", "gmail.com"].join(String.fromCharCode(64));
  document.querySelectorAll("[data-mail]").forEach(function (a) { a.href = "mai" + "lto:" + mail; a.textContent = mail; });
})();
