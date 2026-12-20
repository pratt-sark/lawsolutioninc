/* Contact inquiry form validation, fetch submission, and mailto fallback */
(() => {
  "use strict";

  const FORM_ENDPOINT = "[YOUR_WEB3FORMS_OR_FORMSUBMIT_ENDPOINT]";
  const FALLBACK_EMAIL = "contact@lawsolutioninc.in";

  const isPlaceholderEndpoint = (endpoint) => {
    const value = endpoint.trim();
    return (
      value === "" ||
      value.startsWith("[") ||
      value.includes("YOUR_WEB3FORMS_OR_FORMSUBMIT_ENDPOINT")
    );
  };

  const setFieldError = (field, errorEl, message) => {
    if (!field || !errorEl) {
      return;
    }
    if (message) {
      field.setAttribute("aria-invalid", "true");
      errorEl.textContent = message;
    } else {
      field.removeAttribute("aria-invalid");
      errorEl.textContent = "";
    }
  };

  const setStatus = (statusEl, type, contentNodes) => {
    if (!statusEl) {
      return;
    }
    statusEl.className = "form-status";
    if (type) {
      statusEl.classList.add(`form-status--${type}`);
    }
    statusEl.textContent = "";
    contentNodes.forEach((node) => {
      if (typeof node === "string") {
        statusEl.appendChild(document.createTextNode(node));
      } else {
        statusEl.appendChild(node);
      }
    });
  };

  const buildMailtoUrl = (data) => {
    const subject = encodeURIComponent(
      `Inquiry: ${data.category || "General Inquiry"} — ${data.name}`
    );
    const bodyLines = [
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Phone: ${data.phone || "Not provided"}`,
      `Matter Category: ${data.category}`,
      "",
      "Message:",
      data.message,
      "",
      "Acknowledgement: I have read and acknowledged the Disclaimer and Privacy Notice.",
    ];
    const body = encodeURIComponent(bodyLines.join("\n"));
    return `mailto:${FALLBACK_EMAIL}?subject=${subject}&body=${body}`;
  };

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);

  const initContactForm = () => {
    const form = document.getElementById("inquiry-form");
    if (!form) {
      return;
    }

    const fields = {
      name: document.getElementById("full-name"),
      email: document.getElementById("email-address"),
      phone: document.getElementById("phone-number"),
      category: document.getElementById("matter-category"),
      message: document.getElementById("inquiry-message"),
      consent: document.getElementById("privacy-consent"),
      botcheck: form.querySelector('input[name="botcheck"]'),
    };

    const errors = {
      name: document.getElementById("error-full-name"),
      email: document.getElementById("error-email-address"),
      phone: document.getElementById("error-phone-number"),
      category: document.getElementById("error-matter-category"),
      message: document.getElementById("error-inquiry-message"),
      consent: document.getElementById("error-privacy-consent"),
    };

    const statusEl = document.getElementById("form-status");
    const submitBtn = document.getElementById("form-submit");

    const validateForm = () => {
      let isValid = true;
      let firstInvalid = null;

      const nameVal = fields.name ? fields.name.value.trim() : "";
      if (nameVal.length < 2) {
        setFieldError(fields.name, errors.name, "Please enter your full name.");
        isValid = false;
        firstInvalid = firstInvalid || fields.name;
      } else {
        setFieldError(fields.name, errors.name, "");
      }

      const emailVal = fields.email ? fields.email.value.trim() : "";
      if (!validateEmail(emailVal)) {
        setFieldError(
          fields.email,
          errors.email,
          "Please enter a valid email address."
        );
        isValid = false;
        firstInvalid = firstInvalid || fields.email;
      } else {
        setFieldError(fields.email, errors.email, "");
      }

      const phoneVal = fields.phone ? fields.phone.value.trim() : "";
      if (phoneVal && !/^[0-9+\-\s()]{7,20}$/.test(phoneVal)) {
        setFieldError(
          fields.phone,
          errors.phone,
          "Please enter a valid phone number or leave this field blank."
        );
        isValid = false;
        firstInvalid = firstInvalid || fields.phone;
      } else {
        setFieldError(fields.phone, errors.phone, "");
      }

      const categoryVal = fields.category ? fields.category.value.trim() : "";
      if (!categoryVal) {
        setFieldError(
          fields.category,
          errors.category,
          "Please select a matter category."
        );
        isValid = false;
        firstInvalid = firstInvalid || fields.category;
      } else {
        setFieldError(fields.category, errors.category, "");
      }

      const messageVal = fields.message ? fields.message.value.trim() : "";
      if (messageVal.length < 15) {
        setFieldError(
          fields.message,
          errors.message,
          "Please enter a brief non-confidential description (at least 15 characters)."
        );
        isValid = false;
        firstInvalid = firstInvalid || fields.message;
      } else {
        setFieldError(fields.message, errors.message, "");
      }

      if (!fields.consent || !fields.consent.checked) {
        setFieldError(
          fields.consent,
          errors.consent,
          "Please acknowledge the Disclaimer and Privacy Notice before proceeding."
        );
        isValid = false;
        firstInvalid = firstInvalid || fields.consent;
      } else {
        setFieldError(fields.consent, errors.consent, "");
      }

      if (firstInvalid) {
        firstInvalid.focus();
      }

      return isValid;
    };

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      setStatus(statusEl, "", []);

      if (fields.botcheck && fields.botcheck.checked) {
        setStatus(statusEl, "success", [
          "Thank you. Your inquiry has been recorded.",
        ]);
        form.reset();
        return;
      }

      if (!validateForm()) {
        setStatus(statusEl, "error", [
          "Please review and correct the highlighted fields above.",
        ]);
        return;
      }

      const payload = {
        name: fields.name.value.trim(),
        email: fields.email.value.trim(),
        phone: fields.phone ? fields.phone.value.trim() : "",
        category: fields.category.value.trim(),
        message: fields.message.value.trim(),
        consent_acknowledged: true,
        source: "lawsolutioninc.in",
      };

      if (isPlaceholderEndpoint(FORM_ENDPOINT)) {
        const mailtoUrl = buildMailtoUrl(payload);
        const mailLink = document.createElement("a");
        mailLink.href = mailtoUrl;
        mailLink.className = "text-link";
        mailLink.textContent = `email ${FALLBACK_EMAIL}`;

        setStatus(statusEl, "info", [
          "Online form submission is not yet configured for this site. Please use your email client to send this pre-filled inquiry: ",
          mailLink,
          ".",
        ]);
        window.location.href = mailtoUrl;
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Submitting…";
      }

      try {
        const response = await fetch(FORM_ENDPOINT, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        setStatus(statusEl, "success", [
          "Thank you. Your inquiry has been submitted for administrative review. Please note that submitting this form does not create an advocate–client relationship.",
        ]);
        form.reset();
      } catch {
        const mailtoUrl = buildMailtoUrl(payload);
        const mailLink = document.createElement("a");
        mailLink.href = mailtoUrl;
        mailLink.className = "text-link";
        mailLink.textContent = FALLBACK_EMAIL;

        setStatus(statusEl, "error", [
          "We could not transmit your inquiry at this moment. Please send your message directly to ",
          mailLink,
          ".",
        ]);
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Submit Inquiry";
        }
      }
    });
  };

  document.addEventListener("DOMContentLoaded", initContactForm);
})();
