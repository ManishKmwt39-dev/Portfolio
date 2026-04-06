document.addEventListener("DOMContentLoaded", () => {
  const revealItems = document.querySelectorAll(".reveal");
  const navbar = document.getElementById("site-navbar");
  const navLinks = document.querySelectorAll('.navbar .nav-link[href^="#"]:not(.dropdown-toggle), .navbar .nav-cta[href^="#"]');
  const pageSections = Array.from(document.querySelectorAll("section[id]"));
  const navCollapseElement = document.getElementById("navbarSupportedContent");
  const contactForm = document.getElementById("contact-form");
  const nameField = document.getElementById("yourname");
  const emailField = document.getElementById("email");
  const messageField = document.getElementById("message");
  const toastStack = document.getElementById("toast-stack");
  const navCollapse = navCollapseElement && window.bootstrap
    ? new window.bootstrap.Collapse(navCollapseElement, { toggle: false })
    : null;

  const toastMetaByVariant = {
    danger: { label: "Action needed", delay: 5000 },
    success: { label: "Success", delay: 4500 },
    info: { label: "Notice", delay: 5000 },
  };

  const contactMessages = {
    nameRequired: {
      title: "Name required",
      body: "Please enter your name so I know who is reaching out.",
    },
    nameIncomplete: {
      title: "Name looks incomplete",
      body: "Please enter your full name or at least two characters.",
    },
    emailRequired: {
      title: "Email required",
      body: "Please provide your email address so I can reply professionally.",
    },
    emailInvalid: {
      title: "Invalid email address",
      body: "Please enter a valid email address in the correct format.",
    },
    messageRequired: {
      title: "Message required",
      body: "Please include a short message so I can understand your project or request.",
    },
    messageTooShort: {
      title: "More detail needed",
      body: "Please share a little more context so I can respond with something useful.",
    },
    submissionReady: {
      title: "Message successfully",
      body: "Your details are complete and ready for submission. Connect a live API or email service to deliver messages from this portfolio end-to-end.",
    },
  };

  const showToast = ({ variant = "info", title, body, delay }) => {
    if (!toastStack || !window.bootstrap || !window.bootstrap.Toast) {
      return;
    }

    const toastMeta = toastMetaByVariant[variant] || toastMetaByVariant.info;
    const toast = document.createElement("div");
    toast.className = `toast portfolio-toast portfolio-toast--${variant} border-0`;
    toast.setAttribute("role", variant === "danger" ? "alert" : "status");
    toast.setAttribute("aria-live", variant === "danger" ? "assertive" : "polite");
    toast.setAttribute("aria-atomic", "true");
    toast.dataset.bsAutohide = "true";
    toast.dataset.bsDelay = String(delay || toastMeta.delay);
    toast.innerHTML = `
      <div class="toast-header">
        <span class="toast-accent" aria-hidden="true"></span>
        <strong class="me-auto">${title}</strong>
        <small>${toastMeta.label}</small>
        <button type="button" class="btn-close btn-close-white ms-2" data-bs-dismiss="toast" aria-label="Close"></button>
      </div>
      <div class="toast-body">${body}</div>
    `;

    toastStack.appendChild(toast);

    const toastInstance = new window.bootstrap.Toast(toast);
    toast.addEventListener("hidden.bs.toast", () => {
      toast.remove();
    });
    toastInstance.show();
  };

  const clearFieldState = (field) => {
    if (!field) {
      return;
    }

    field.classList.remove("is-invalid");
    field.removeAttribute("aria-invalid");
  };

  const setFieldInvalid = (field) => {
    if (!field) {
      return;
    }

    field.classList.add("is-invalid");
    field.setAttribute("aria-invalid", "true");
  };

  const validateEmailAddress = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  const handleValidationError = (field, title, body) => {
    setFieldInvalid(field);
    if (field) {
      field.focus();
    }

    showToast({
      variant: "danger",
      title,
      body,
    });
  };

  const syncNavbarState = () => {
    if (!navbar) {
      return;
    }

    navbar.classList.toggle("is-scrolled", window.scrollY > 24);
  };

  const syncActiveNavLink = () => {
    const currentSection = pageSections.find((section) => {
      const top = section.offsetTop - 140;
      const bottom = top + section.offsetHeight;
      return window.scrollY >= top && window.scrollY < bottom;
    });

    navLinks.forEach((link) => {
      const isMatch = currentSection && link.getAttribute("href") === `#${currentSection.id}`;
      link.classList.toggle("is-current", Boolean(isMatch));
      if (isMatch) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }

          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        });
      },
      {
        threshold: 0.18,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  syncNavbarState();
  syncActiveNavLink();

  window.addEventListener("scroll", () => {
    syncNavbarState();
    syncActiveNavLink();
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      if (navCollapseElement && navCollapseElement.classList.contains("show") && navCollapse) {
        navCollapse.hide();
      }
    });
  });

  if (contactForm && nameField && emailField && messageField) {
    [nameField, emailField, messageField].forEach((field) => {
      field.addEventListener("input", () => {
        clearFieldState(field);
      });
    });

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      clearFieldState(nameField);
      clearFieldState(emailField);
      clearFieldState(messageField);

      const name = nameField.value.trim();
      const email = emailField.value.trim();
      const message = messageField.value.trim();

      if (!name) {
        handleValidationError(nameField, contactMessages.nameRequired.title, contactMessages.nameRequired.body);
        return;
      }

      if (name.length < 2) {
        handleValidationError(nameField, contactMessages.nameIncomplete.title, contactMessages.nameIncomplete.body);
        return;
      }

      if (!email) {
        handleValidationError(emailField, contactMessages.emailRequired.title, contactMessages.emailRequired.body);
        return;
      }

      if (!validateEmailAddress(email)) {
        handleValidationError(emailField, contactMessages.emailInvalid.title, contactMessages.emailInvalid.body);
        return;
      }

      if (!message) {
        handleValidationError(messageField, contactMessages.messageRequired.title, contactMessages.messageRequired.body);
        return;
      }

      if (message.length < 20) {
        handleValidationError(messageField, contactMessages.messageTooShort.title, contactMessages.messageTooShort.body);
        return;
      }

      showToast({
        variant: "success",
        title: contactMessages.submissionReady.title,
        body: contactMessages.submissionReady.body,
      });
    });
  }
});
