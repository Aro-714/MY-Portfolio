document.addEventListener("DOMContentLoaded", () => {
  const header = document.querySelector(".site-header");
  const navToggle = document.getElementById("navToggle");
  const siteNav = document.getElementById("siteNav");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const toast = document.getElementById("toast");

  // Sticky header elevation
  const handleScrollHeader = () => {
    if (window.scrollY > 12) {
      header?.classList.add("scrolled");
    } else {
      header?.classList.remove("scrolled");
    }
  };
  handleScrollHeader();
  window.addEventListener("scroll", handleScrollHeader, { passive: true });

  // Mobile navigation toggle
  const closeNav = () => {
    if (!siteNav || !navToggle) return;
    siteNav.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  };

  navToggle?.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  document.querySelectorAll("#siteNav a").forEach((link) => {
    link.addEventListener("click", closeNav);
  });

  // Active section link highlight (deterministic scroll-spy)
  const setActiveNav = (id) => {
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
    });
  };

  const updateActiveNavOnScroll = () => {
    if (!sections.length) return;
    const nearBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
    if (nearBottom) {
      setActiveNav("contact");
      return;
    }

    const headerOffset = (header?.offsetHeight || 78) + 90;
    let activeId = sections[0].id;

    for (const sec of sections) {
      if (sec.getBoundingClientRect().top <= headerOffset) {
        activeId = sec.id;
      }
    }

    setActiveNav(activeId);
  };

  updateActiveNavOnScroll();
  window.addEventListener("scroll", updateActiveNavOnScroll, { passive: true });
  window.addEventListener("resize", updateActiveNavOnScroll, { passive: true });

  // Scroll reveal animations
  const reveals = Array.from(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => revealObserver.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("visible"));
  }

  // Toast helper
  let toastTimer = null;
  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2800);
  };

  // Copy email buttons (with fallback for file:// protocol)
  const copyText = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    const ok = document.execCommand("copy");
    helper.remove();
    return ok;
  };

  document.querySelectorAll(".copy-email-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const email = btn.getAttribute("data-email") || "turja242-15-714@diu.edu.bd";
      try {
        await copyText(email);
        showToast(`Copied: ${email}`);
      } catch {
        showToast(`Email: ${email}`);
      }
    });
  });

  // Print / Save CV button
  document.getElementById("printCvBtn")?.addEventListener("click", () => {
    window.print();
  });

  // Skills filter tabs
  const filterTabs = Array.from(document.querySelectorAll(".filter-tab"));
  const skillCards = Array.from(document.querySelectorAll("#skillsGrid .skill-card"));
  const languagesBlock = document.getElementById("languagesBlock");

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const filter = tab.getAttribute("data-filter") || "all";

      filterTabs.forEach((t) => {
        const isActive = t === tab;
        t.classList.toggle("active", isActive);
        t.setAttribute("aria-selected", String(isActive));
      });

      skillCards.forEach((card) => {
        const matches = filter === "all" || card.getAttribute("data-category") === filter;
        card.classList.toggle("is-hidden", !matches);
      });

      if (languagesBlock) {
        const showLanguages = filter === "all" || filter === "languages";
        languagesBlock.classList.toggle("is-hidden", !showLanguages);
      }
    });
  });

  // Achievement details modal
  const modal = document.getElementById("achievementModal");
  const modalTitle = document.getElementById("modalTitle");
  const modalCategory = document.getElementById("modalCategory");
  const modalYear = document.getElementById("modalYear");
  const modalOrg = document.getElementById("modalOrg");
  const modalDescription = document.getElementById("modalDescription");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalDoneBtn = document.getElementById("modalDoneBtn");
  let lastFocusedEl = null;

  const openModal = (btn) => {
    if (!modal) return;
    lastFocusedEl = btn;
    modalTitle.textContent = btn.getAttribute("data-title") || "";
    modalCategory.textContent = btn.getAttribute("data-category") || "";
    modalYear.textContent = btn.getAttribute("data-year") || "";
    modalOrg.textContent = btn.getAttribute("data-org") || "";
    modalDescription.textContent = btn.getAttribute("data-description") || "";
    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    modalCloseBtn?.focus();
  };

  const closeModal = () => {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    lastFocusedEl?.focus();
  };

  document.querySelectorAll(".open-modal-btn").forEach((btn) => {
    btn.addEventListener("click", () => openModal(btn));
  });

  modalCloseBtn?.addEventListener("click", closeModal);
  modalDoneBtn?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal();
      closeNav();
    }
  });

  // Contact form handler (opens prefilled mailto client)
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");

  contactForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("senderName")?.value.trim() || "";
    const email = document.getElementById("senderEmail")?.value.trim() || "";
    const subject = document.getElementById("senderSubject")?.value.trim() || "Portfolio Inquiry";
    const message = document.getElementById("senderMessage")?.value.trim() || "";

    if (!name || !email || !message) {
      formStatus.className = "form-status error";
      formStatus.textContent = "Please fill in your name, email, and message.";
      return;
    }

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailValid) {
      formStatus.className = "form-status error";
      formStatus.textContent = "Please enter a valid email address.";
      return;
    }

    const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
    const mailtoUrl = `mailto:turja242-15-714@diu.edu.bd?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    formStatus.className = "form-status success";
    formStatus.textContent =
      "Opening your email app with your message prefilled. You can also copy turja242-15-714@diu.edu.bd above.";
    window.location.href = mailtoUrl;
  });
});
