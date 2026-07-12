/* CaregiverDesk marketing site — email capture handling.
   FORM_ENDPOINT is intentionally blank until a form service (Formspree, Buttondown, etc.)
   is connected. Until then, submissions fall back to a pre-filled mailto: link so the
   capture point still works end-to-end, just without a stored list. */
/* --- Interactive product explorer --- */
(function () {
  function initExplorer(root) {
    var img = root.querySelector(".explorer-img");
    var barLabel = root.querySelector(".explorer-bar-label");
    var capTitle = root.querySelector(".explorer-caption h5");
    var capWhy = root.querySelector(".explorer-caption p");
    var zoom = root.querySelector(".explorer-zoom");
    var items = root.querySelectorAll(".explorer-item");
    if (!img || !items.length) return;

    // Warm the cache for neighbouring screens so switching feels instant.
    function preload(i) {
      [i - 1, i + 1].forEach(function (n) {
        if (items[n]) {
          var pre = new Image();
          pre.src = items[n].dataset.shot;
        }
      });
    }

    function select(btn, i) {
      items.forEach(function (b) { b.classList.remove("is-active"); });
      btn.classList.add("is-active");
      img.style.opacity = "0";
      var next = new Image();
      next.onload = function () {
        img.src = next.src;
        img.alt = btn.dataset.title + " screen";
        img.style.opacity = "1";
      };
      next.onerror = function () { img.style.opacity = "1"; };
      next.src = btn.dataset.shot;
      if (barLabel) barLabel.textContent = btn.dataset.title;
      if (capTitle) capTitle.textContent = btn.dataset.title;
      if (capWhy) capWhy.innerHTML = btn.dataset.why;
      if (zoom) zoom.href = btn.dataset.shot;
      preload(i);
    }

    items.forEach(function (btn, i) {
      btn.addEventListener("click", function () { select(btn, i); });
    });
    preload(0);
  }

  document.querySelectorAll("[data-explorer]").forEach(initExplorer);
})();

/* --- Email capture --- */
(function () {
  var FORM_ENDPOINT = ""; // e.g. "https://formspree.io/f/xxxxxxx"
  var FALLBACK_MAILTO = "hello@caregiverdesk.com";

  document.addEventListener("submit", function (e) {
    var form = e.target.closest(".email-form");
    if (!form) return;
    e.preventDefault();

    var input = form.querySelector('input[type="email"]');
    var email = input ? input.value.trim() : "";
    if (!email) return;

    var successEl = form.parentElement.querySelector(".email-success");
    var lead = form.dataset.lead || "checklist";

    if (FORM_ENDPOINT) {
      fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, lead: lead, source: location.pathname }),
      })
        .then(function () {
          form.style.display = "none";
          if (successEl) successEl.style.display = "block";
        })
        .catch(function () {
          window.location.href =
            "mailto:" + FALLBACK_MAILTO + "?subject=" + encodeURIComponent("Send me the " + lead) +
            "&body=" + encodeURIComponent("My email: " + email);
        });
    } else {
      window.location.href =
        "mailto:" + FALLBACK_MAILTO + "?subject=" + encodeURIComponent("Send me the " + lead) +
        "&body=" + encodeURIComponent("My email: " + email);
    }
  });
})();
