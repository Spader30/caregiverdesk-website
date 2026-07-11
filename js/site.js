/* CaregiverDesk marketing site — email capture handling.
   FORM_ENDPOINT is intentionally blank until a form service (Formspree, Buttondown, etc.)
   is connected. Until then, submissions fall back to a pre-filled mailto: link so the
   capture point still works end-to-end, just without a stored list. */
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
