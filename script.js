(() => {
  const header = document.getElementById("top-nav");
  const mobileBtn = document.getElementById("mobile-menu-btn");
  const mobileNav = document.getElementById("mobile-nav");
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const roleItems = Array.from(document.querySelectorAll(".role-item"));
  const copyButtons = Array.from(document.querySelectorAll(".copy-btn"));
  const toast = document.getElementById("toast");
  const navLinks = Array.from(document.querySelectorAll(".nav-links a"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  // Set current year
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Sticky header border on scroll
  const onScroll = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile navigation toggle
  if (mobileBtn && mobileNav) {
    mobileBtn.addEventListener("click", () => {
      const expanded = mobileBtn.getAttribute("aria-expanded") === "true";
      mobileBtn.setAttribute("aria-expanded", String(!expanded));
      mobileNav.hidden = expanded;
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileBtn.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
      });
    });
  }

  // Industry filter on career contour
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterButtons.forEach((b) => b.classList.toggle("is-active", b === btn));

      roleItems.forEach((item) => {
        const match = filter === "all" || item.dataset.industry === filter;
        item.classList.toggle("is-hidden", !match);
        if (match) {
          item.classList.add("is-visible");
        }
      });
    });
  });

  // Toast helper
  let toastTimer;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2400);
  }

  // Copy email / phone to clipboard
  copyButtons.forEach((btn) => {
    const defaultLabel = btn.textContent;
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy;
      if (!value) return;
      let copied = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(value);
          copied = true;
        }
      } catch {
        copied = false;
      }

      if (!copied) {
        const input = document.createElement("textarea");
        input.value = value;
        input.setAttribute("readonly", "");
        input.style.position = "fixed";
        input.style.left = "-9999px";
        document.body.appendChild(input);
        input.select();
        try {
          document.execCommand("copy");
        } catch {
          // ignore if blocked
        }
        document.body.removeChild(input);
      }

      btn.textContent = "Copied";
      showToast(`Copied ${value} to clipboard`);
      clearTimeout(btn._resetTimer);
      btn._resetTimer = setTimeout(() => {
        btn.textContent = defaultLabel;
      }, 1800);
    });
  });

  // Print / Save clean PDF CV
  const triggerPrint = () => {
    filterButtons.forEach((b) => b.classList.toggle("is-active", b.dataset.filter === "all"));
    roleItems.forEach((item) => {
      item.classList.remove("is-hidden");
      item.classList.add("is-visible");
    });
    window.print();
  };

  document.getElementById("print-cv-btn")?.addEventListener("click", triggerPrint);
  document.getElementById("footer-print-btn")?.addEventListener("click", triggerPrint);

  // Deterministic single-active scroll-spy
  const updateActiveNav = () => {
    const scrollPos = window.scrollY + 130;
    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;

    let activeId = "";
    if (atBottom && sections.length > 0) {
      activeId = `#${sections[sections.length - 1].id}`;
    } else {
      for (const sec of sections) {
        if (sec.offsetTop <= scrollPos) {
          activeId = `#${sec.id}`;
        }
      }
    }

    navLinks.forEach((link) => {
      link.classList.toggle("is-active", Boolean(activeId) && link.getAttribute("href") === activeId);
    });
  };

  // Smooth & jump-safe reveal on scroll (never leaves passed sections invisible)
  const reveals = Array.from(document.querySelectorAll(".reveal"));
  const revealVisible = () => {
    const thresholdY = window.innerHeight + 80;
    for (const el of reveals) {
      if (el.classList.contains("is-visible")) continue;
      const rect = el.getBoundingClientRect();
      if (rect.top < thresholdY) {
        el.classList.add("is-visible");
      }
    }
  };

  let ticking = false;
  const onScrollUpdate = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      updateActiveNav();
      revealVisible();
      ticking = false;
    });
  };

  window.addEventListener("scroll", onScrollUpdate, { passive: true });
  window.addEventListener("resize", onScrollUpdate, { passive: true });
  window.addEventListener("hashchange", () => {
    setTimeout(() => {
      updateActiveNav();
      revealVisible();
    }, 120);
  });

  // Initial sync on load
  updateActiveNav();
  revealVisible();
})();
