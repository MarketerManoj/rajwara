// ============================================================
// RAJWARA ROYALE — INTERACTIONS, GTM EVENTS & GOOGLE SHEETS CRM
// ============================================================

(function () {
  window.dataLayer = window.dataLayer || [];

  const cfg = window.SITE_CONFIG || {};
  const modal = document.getElementById("lead-modal");
  const closeModalBtn = document.getElementById("close-modal-btn");
  const modalPackageSelect = document.getElementById("modal-package");
  const modalCtaInput = document.getElementById("modal-cta-source");

  // Capture UTM parameters from URL for CRM attribution
  const params = new URLSearchParams(window.location.search);
  const utmData = {
    utmSource: params.get("utm_source") || "",
    utmMedium: params.get("utm_medium") || "",
    utmCampaign: params.get("utm_campaign") || "",
  };

  function pushDataLayer(eventName, extra = {}) {
    window.dataLayer.push({
      event: eventName,
      page_path: window.location.pathname,
      ...extra,
    });
  }

  // Open Modal on any CTA click
  function openLeadModal(ctaLabel, packageName) {
    if (!modal) return;
    if (modalCtaInput) {
      modalCtaInput.value = ctaLabel || "CTA Button";
    }
    if (packageName && modalPackageSelect) {
      for (const opt of modalPackageSelect.options) {
        if (opt.value === packageName) {
          modalPackageSelect.value = packageName;
          break;
        }
      }
    }
    modal.classList.add("is-open");
    document.body.style.overflow = "hidden";
    pushDataLayer("cta_click", {
      cta_label: ctaLabel || "Unknown CTA",
      package_name: packageName || "",
    });
  }

  function closeLeadModal() {
    if (!modal) return;
    modal.classList.remove("is-open");
    document.body.style.overflow = "";
  }

  document.querySelectorAll('[data-open-form="true"]').forEach((btn) => {
    btn.addEventListener("click", () => {
      const ctaLabel = btn.getAttribute("data-cta") || btn.textContent.trim();
      const packageName = btn.getAttribute("data-package") || "";
      openLeadModal(ctaLabel, packageName);
    });
  });

  if (closeModalBtn) {
    closeModalBtn.addEventListener("click", closeLeadModal);
  }

  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeLeadModal();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLeadModal();
  });

  // Track WhatsApp & Call button clicks for GTM
  document.querySelectorAll("[data-gtm-event]").forEach((el) => {
    el.addEventListener("click", () => {
      const evt = el.getAttribute("data-gtm-event");
      const cta = el.getAttribute("data-cta") || el.textContent.trim();
      pushDataLayer(evt, { cta_label: cta });
    });
  });

  // Handle Lead Form Submissions (Hero + Modal)
  document.querySelectorAll(".js-lead-form").forEach((form) => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn ? submitBtn.textContent : "";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Reserving Your Royal Plan...";
      }

      const formData = new FormData(form);
      const payload = {
        fullName: (formData.get("fullName") || "").toString().trim(),
        phone: (formData.get("phone") || "").toString().trim(),
        email: (formData.get("email") || "").toString().trim(),
        packageName: (formData.get("packageName") || "").toString(),
        travelDate: (formData.get("travelDate") || "").toString(),
        guests: (formData.get("guests") || "").toString(),
        budget: (formData.get("budget") || "").toString(),
        notes: (formData.get("notes") || "").toString().trim(),
        ctaSource:
          (formData.get("ctaSource") || "").toString() ||
          form.getAttribute("data-form-source") ||
          "Direct Form",
        pageUrl: window.location.href,
        ...utmData,
      };

      // Save locally for Thank You page personalization
      try {
        sessionStorage.setItem("rajwara_last_lead", JSON.stringify(payload));
      } catch (err) {}

      // Push GTM conversion event
      pushDataLayer("lead_form_submit", {
        form_source: payload.ctaSource,
        package_name: payload.packageName,
        budget_range: payload.budget,
      });

      // Send lead to Google Sheets CRM (Apps Script Web App)
      if (cfg.appsScriptUrl && cfg.appsScriptUrl.startsWith("http")) {
        try {
          await fetch(cfg.appsScriptUrl, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify(payload),
          });
        } catch (err) {
          console.warn("Google Sheet sync error:", err);
        }
      }

      if (cfg.redirectToThankYou !== false) {
        window.location.href = cfg.thankYouUrl || "thank-you.html";
      } else {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Submitted! We will call you shortly.";
        }
        form.reset();
      }
    });
  });
})();
