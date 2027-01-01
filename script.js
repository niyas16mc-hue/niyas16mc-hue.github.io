(() => {
  const root = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle-btn");
  const themeLabel = document.getElementById("theme-label");
  const themeMeta = document.getElementById("theme-color-meta");
  const tabButtons = Array.from(document.querySelectorAll(".tab-btn"));
  const tabPanels = Array.from(document.querySelectorAll(".tab-panel"));
  const toast = document.getElementById("toast");

  const validTabs = new Set(tabButtons.map((b) => b.dataset.tab));

  // Year
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Toast helper
  let toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2400);
  }

  // Theme handling (Light / Dark)
  function applyTheme(theme, persist = false) {
    const next = theme === "dark" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    if (themeLabel) themeLabel.textContent = next === "dark" ? "Light" : "Dark";
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        next === "dark" ? "Switch to light mode" : "Switch to dark mode"
      );
    }
    if (themeMeta) {
      themeMeta.setAttribute("content", next === "dark" ? "#0f161c" : "#faf8f4");
    }
    if (persist) {
      try {
        localStorage.setItem("nm-theme", next);
      } catch {
        // ignore storage errors
      }
    }
  }

  applyTheme(root.getAttribute("data-theme") || "light", false);

  themeToggle?.addEventListener("click", () => {
    const current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
    const next = current === "dark" ? "light" : "dark";
    applyTheme(next, true);
    showToast(`Switched to ${next} mode`);
  });

  // Tab switching with URL hash sync + keyboard navigation
  function activateTab(tabId, { updateHash = true, scrollTop = false } = {}) {
    if (!validTabs.has(tabId)) tabId = "about";

    tabButtons.forEach((btn) => {
      const isMatch = btn.dataset.tab === tabId;
      btn.classList.toggle("is-active", isMatch);
      btn.setAttribute("aria-selected", String(isMatch));
      btn.tabIndex = isMatch ? 0 : -1;
    });

    tabPanels.forEach((panel) => {
      const isMatch = panel.id === `panel-${tabId}`;
      panel.classList.toggle("is-active", isMatch);
      panel.hidden = !isMatch;
    });

    if (updateHash && window.location.hash !== `#${tabId}`) {
      history.replaceState(null, "", `#${tabId}`);
    }

    if (scrollTop) {
      document.getElementById("workspace")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  tabButtons.forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      activateTab(btn.dataset.tab, { updateHash: true, scrollTop: false });
    });

    btn.addEventListener("keydown", (e) => {
      let nextIdx = null;
      if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabButtons.length;
      if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabButtons.length) % tabButtons.length;
      if (e.key === "Home") nextIdx = 0;
      if (e.key === "End") nextIdx = tabButtons.length - 1;
      if (nextIdx !== null) {
        e.preventDefault();
        tabButtons[nextIdx].focus();
        activateTab(tabButtons[nextIdx].dataset.tab, { updateHash: true });
      }
    });
  });

  // Any [data-go-tab] trigger
  document.querySelectorAll("[data-go-tab]").forEach((el) => {
    el.addEventListener("click", (e) => {
      const target = el.dataset.goTab;
      if (target && validTabs.has(target)) {
        e.preventDefault();
        activateTab(target, { updateHash: true, scrollTop: true });
      }
    });
  });

  // Initial tab from URL hash
  const initialHash = window.location.hash.replace("#", "");
  if (validTabs.has(initialHash)) {
    activateTab(initialHash, { updateHash: false });
  }
  window.addEventListener("hashchange", () => {
    const h = window.location.hash.replace("#", "");
    if (validTabs.has(h)) activateTab(h, { updateHash: false });
  });

  // Experience filters, search & accordions
  const filterBtns = Array.from(document.querySelectorAll(".filter-btn"));
  const searchInput = document.getElementById("exp-search");
  const searchClearBtn = document.getElementById("exp-search-clear");
  const roleCards = Array.from(document.querySelectorAll(".role-card"));
  const resultsMeta = document.getElementById("exp-results-meta");
  const expEmpty = document.getElementById("exp-empty");
  const toggleAllBtn = document.getElementById("toggle-all-roles-btn");

  let activeIndustry = "all";

  function updateToggleAllLabel() {
    if (!toggleAllBtn) return;
    const visibleCards = roleCards.filter((c) => !c.classList.contains("is-hidden"));
    const allOpen = visibleCards.length > 0 && visibleCards.every((c) => c.classList.contains("is-open"));
    toggleAllBtn.textContent = allOpen ? "Collapse all" : "Expand all";
  }

  function applyExpFilters() {
    const q = (searchInput?.value || "").trim().toLowerCase();
    if (searchClearBtn) {
      searchClearBtn.hidden = q.length === 0;
    }
    let count = 0;

    roleCards.forEach((card) => {
      const indOk = activeIndustry === "all" || card.dataset.industry === activeIndustry;
      const textOk = !q || card.textContent.toLowerCase().includes(q);
      const show = indOk && textOk;
      card.classList.toggle("is-hidden", !show);
      if (show) {
        count += 1;
        if (q) setRoleOpen(card, true);
      }
    });

    if (resultsMeta) {
      resultsMeta.textContent = `Showing ${count} of ${roleCards.length} role${count === 1 ? "" : "s"}`;
    }
    if (expEmpty) {
      expEmpty.hidden = count > 0;
    }
    updateToggleAllLabel();
  }

  searchClearBtn?.addEventListener("click", () => {
    if (searchInput) {
      searchInput.value = "";
      searchInput.focus();
    }
    applyExpFilters();
  });

  function setRoleOpen(card, open) {
    card.classList.toggle("is-open", open);
    const trigger = card.querySelector(".role-trigger");
    if (trigger) trigger.setAttribute("aria-expanded", String(open));
  }

  roleCards.forEach((card) => {
    const trigger = card.querySelector(".role-trigger");
    trigger?.addEventListener("click", () => {
      setRoleOpen(card, !card.classList.contains("is-open"));
      updateToggleAllLabel();
    });
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeIndustry = btn.dataset.filter || "all";
      filterBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      applyExpFilters();
    });
  });

  searchInput?.addEventListener("input", applyExpFilters);

  toggleAllBtn?.addEventListener("click", () => {
    const visibleCards = roleCards.filter((c) => !c.classList.contains("is-hidden"));
    const shouldOpen = !visibleCards.every((c) => c.classList.contains("is-open"));
    visibleCards.forEach((c) => setRoleOpen(c, shouldOpen));
    updateToggleAllLabel();
  });

  document.getElementById("reset-exp-filters")?.addEventListener("click", () => {
    activeIndustry = "all";
    filterBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.filter === "all"));
    if (searchInput) searchInput.value = "";
    applyExpFilters();
  });

  // Journey jump from About tab to specific role
  document.querySelectorAll("[data-jump-role]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const roleId = btn.dataset.jumpRole;
      activeIndustry = "all";
      filterBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.filter === "all"));
      if (searchInput) searchInput.value = "";
      applyExpFilters();
      activateTab("experience", { updateHash: true });
      const target = document.getElementById(roleId);
      if (target) {
        setRoleOpen(target, true);
        roleCards.forEach((c) => c.classList.remove("is-highlighted"));
        target.classList.add("is-highlighted");
        setTimeout(() => {
          target.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 60);
        setTimeout(() => target.classList.remove("is-highlighted"), 2200);
      }
    });
  });

  // Skills category filter & click-to-search Experience
  const skillFilterBtns = Array.from(document.querySelectorAll(".skill-filter-btn"));
  const skillChips = Array.from(document.querySelectorAll(".skill-chip"));

  skillFilterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.dataset.skillCat;
      skillFilterBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      skillChips.forEach((chip) => {
        chip.classList.toggle("is-hidden", cat !== "all" && chip.dataset.skillCat !== cat);
      });
    });
  });

  skillChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const q = chip.dataset.search || "";
      if (!q) {
        showToast(`${chip.querySelector("strong")?.textContent || "Skill"} — used across finance operations`);
        return;
      }
      activeIndustry = "all";
      filterBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.filter === "all"));
      if (searchInput) searchInput.value = q;
      applyExpFilters();
      activateTab("experience", { updateHash: true, scrollTop: true });
      showToast(`Filtered experience for "${q}"`);
    });
  });

  // Copy to clipboard with consistent button feedback
  document.querySelectorAll(".copy-btn[data-copy]").forEach((btn) => {
    const orig = btn.textContent;
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy;
      if (!value) return;
      let ok = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(value);
          ok = true;
        }
      } catch {
        ok = false;
      }
      if (!ok) {
        const ta = document.createElement("textarea");
        ta.value = value;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand("copy");
        } catch {
          // ignore
        }
        document.body.removeChild(ta);
      }
      btn.textContent = "Copied";
      showToast(`Copied ${value}`);
      clearTimeout(btn._t);
      btn._t = setTimeout(() => {
        btn.textContent = orig;
      }, 1700);
    });
  });

  // Client-side vCard (.vcf) download
  function downloadVCard() {
    const vcf = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      "N:Moozhikchalil;Niyas;;;",
      "FN:Niyas Moozhikchalil",
      "ORG:APCO Group",
      "TITLE:Senior Auditor",
      "TEL;TYPE=CELL:+919645802076",
      "EMAIL;TYPE=INTERNET:niyas16mc@gmail.com",
      "ADR;TYPE=WORK:;;Calicut & Malappuram;Kerala;;India",
      "URL:https://niyas16mc-hue.github.io/",
      "END:VCARD",
    ].join("\r\n");

    const blob = new Blob([vcf], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Niyas_Moozhikchalil.vcf";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Saved contact card (.vcf)");
  }

  document.getElementById("save-vcard-btn")?.addEventListener("click", downloadVCard);
  document.getElementById("contact-vcard-btn")?.addEventListener("click", downloadVCard);

  // Quick email draft composer
  document.getElementById("inquiry-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = (document.getElementById("inq-name")?.value || "").trim();
    const company = (document.getElementById("inq-company")?.value || "").trim();
    const message = (document.getElementById("inq-message")?.value || "").trim();
    const subject = company
      ? `Opportunity: ${company} — from ${name}`
      : `Profile Inquiry from ${name}`;
    const body = `${message}\n\nBest regards,\n${name}${company ? `\n${company}` : ""}`;
    window.location.href = `mailto:niyas16mc@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    showToast("Opening your email draft...");
  });

  // Print clean complete CV (all tabs & roles)
  const triggerPrint = () => {
    window.print();
  };
  document.getElementById("print-cv-btn")?.addEventListener("click", triggerPrint);
  document.getElementById("footer-print-btn")?.addEventListener("click", triggerPrint);
})();
