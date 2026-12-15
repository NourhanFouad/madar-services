/* مدار للخدمات المتكاملة — demo interactions: mobile menu, quote form to WhatsApp text. */
(function () {
  "use strict";

  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav");
  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.setAttribute("aria-label", open ? "إغلاق القائمة" : "فتح القائمة");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nav.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      }
    });
    window.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) {
        nav.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
        burger.focus();
      }
    });
  }

  var form = document.getElementById("qForm");
  var out = document.getElementById("out");
  var msgEl = document.getElementById("msg");
  var copyBtn = document.getElementById("copyBtn");
  var waBtn = document.getElementById("waBtn");
  if (!form || !out || !msgEl) return;

  function setErr(name, text) {
    var box = form.querySelector('[data-err="' + name + '"]');
    var field = box ? box.closest(".field") : null;
    if (box) box.textContent = text || "";
    if (field) field.classList.toggle("bad", !!text);
  }
  function value(id) {
    var el = document.getElementById(id);
    return el ? el.value.trim() : "";
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var org = value("org"), person = value("person");
    var phone = value("phone").replace(/[\s-]/g, "");
    var kind = value("kind"), area = value("area");
    var svc = value("svc"), notes = value("notes");
    var ok = true;

    ["org", "person", "phone", "kind", "svc"].forEach(function (k) { setErr(k, ""); });

    if (org.length < 2) { setErr("org", "اكتب اسم الشركة أو المكان."); ok = false; }
    if (person.length < 3) { setErr("person", "اكتب اسم المسؤول."); ok = false; }
    if (!/^01[0125][0-9]{8}$/.test(phone)) {
      setErr("phone", "الرقم لازم يكون ١١ رقم ويبدأ بـ 010 أو 011 أو 012 أو 015.");
      ok = false;
    }
    if (!kind) { setErr("kind", "اختار نوع المبنى."); ok = false; }
    if (!svc) { setErr("svc", "اختار الخدمة المطلوبة."); ok = false; }
    if (!ok) {
      var firstBad = form.querySelector(".field.bad input, .field.bad select");
      if (firstBad) firstBad.focus();
      out.hidden = true;
      return;
    }

    var lines = [
      "السلام عليكم، أنا بطلب عرض سعر من مدار للخدمات المتكاملة.",
      "المكان: " + org,
      "المسؤول: " + person,
      "الموبايل: " + phone,
      "نوع المبنى: " + kind,
      "المساحة: " + (area || "لسه مش محددة"),
      "الخدمة المطلوبة: " + svc
    ];
    if (notes) lines.push("تفاصيل: " + notes);
    lines.push("محتاج ميعاد معاينة وعرض سعر مكتوب.");

    var text = lines.join("\n");
    msgEl.textContent = text;
    if (waBtn) waBtn.href = "https://wa.me/?text=" + encodeURIComponent(text);
    out.hidden = false;
    out.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var text = msgEl.textContent || "";
      var done = function () {
        copyBtn.textContent = "اتنسخت ✓";
        setTimeout(function () { copyBtn.textContent = "انسخ الرسالة"; }, 2200);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { fallback(text); });
      } else { fallback(text); }
      function fallback(t) {
        var ta = document.createElement("textarea");
        ta.value = t; ta.setAttribute("readonly", "");
        ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); done(); } catch (err) { /* nothing */ }
        document.body.removeChild(ta);
      }
    });
  }
})();
