/* Bar Council of India Rule 36 entry disclaimer gate */
(() => {
  "use strict";

  const STORAGE_KEY = "lsi_bci_disclaimer_accepted";

  const hasAccepted = () => {
    try {
      return window.sessionStorage.getItem(STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  };

  const recordAcceptance = () => {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, "true");
    } catch {
      // Session storage may be unavailable in restricted browsing modes.
    }
  };

  const initDisclaimerGate = () => {
    const dialog = document.getElementById("bci-disclaimer-dialog");
    if (!dialog || typeof dialog.showModal !== "function") {
      return;
    }

    if (hasAccepted()) {
      return;
    }

    const agreeBtn = document.getElementById("disclaimer-agree");
    const disagreeBtn = document.getElementById("disclaimer-disagree");
    const actionsRow = document.getElementById("disclaimer-actions");
    const exitNotice = document.getElementById("disclaimer-exit");
    const reviewBtn = document.getElementById("disclaimer-review");
    const exitLink = document.getElementById("disclaimer-exit-link");

    // Prevent closing the dialog with the Escape key before consent is given.
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
    });

    if (agreeBtn) {
      agreeBtn.addEventListener("click", () => {
        recordAcceptance();
        dialog.close("agreed");
      });
    }

    if (disagreeBtn && actionsRow && exitNotice) {
      disagreeBtn.addEventListener("click", () => {
        actionsRow.hidden = true;
        exitNotice.hidden = false;
        if (exitLink) {
          exitLink.focus();
        }
      });
    }

    if (reviewBtn && actionsRow && exitNotice) {
      reviewBtn.addEventListener("click", () => {
        exitNotice.hidden = true;
        actionsRow.hidden = false;
        if (agreeBtn) {
          agreeBtn.focus();
        }
      });
    }

    dialog.showModal();
    if (agreeBtn) {
      agreeBtn.focus();
    }
  };

  document.addEventListener("DOMContentLoaded", initDisclaimerGate);
})();
