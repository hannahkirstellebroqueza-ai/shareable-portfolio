// Edit these values to match your commission status and form service.
const siteSettings = {
  availability: "open",
  formEndpoint: ""
};

const navToggle = document.querySelector(".nav-toggle");
const primaryNav = document.querySelector("#primary-nav");

function closeNavigation() {
  if (!navToggle || !primaryNav) return;
  navToggle.setAttribute("aria-expanded", "false");
  primaryNav.classList.remove("is-open");
}

if (navToggle && primaryNav) {
  navToggle.addEventListener("click", () => {
    const expanded = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!expanded));
    primaryNav.classList.toggle("is-open", !expanded);
  });

  primaryNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeNavigation);
  });

  document.addEventListener("click", (event) => {
    if (!primaryNav.contains(event.target) && !navToggle.contains(event.target)) {
      closeNavigation();
    }
  });
}

document.querySelectorAll("[data-availability-label]").forEach((label) => {
  label.textContent = siteSettings.availability === "open" ? "open" : "waitlist only";
});

document.querySelectorAll("[data-availability]").forEach((badge) => {
  const isOpen = siteSettings.availability === "open";
  badge.textContent = isOpen ? "Available" : "Waitlist";
  badge.classList.toggle("is-closed", !isOpen);
});

// Portfolio filters and artwork preview
const filterButtons = [...document.querySelectorAll("[data-filter]")];
const artworkCards = [...document.querySelectorAll(".art-card")];
const lightbox = document.querySelector(".lightbox");
let visibleArtwork = artworkCards;
let currentArtworkIndex = 0;

function applyPortfolioFilter(category) {
  visibleArtwork = artworkCards.filter((card) => {
    const matches = category === "all" || card.dataset.category === category;
    card.hidden = !matches;
    return matches;
  });

  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === category;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => applyPortfolioFilter(button.dataset.filter));
});

function showArtwork(index) {
  if (!visibleArtwork.length || !lightbox) return;
  currentArtworkIndex = (index + visibleArtwork.length) % visibleArtwork.length;
  const card = visibleArtwork[currentArtworkIndex];
  const image = card.querySelector("img");
  const preview = lightbox.querySelector(".lightbox-image");

  preview.src = image.src;
  preview.alt = `${card.dataset.title} artwork preview`;
  lightbox.querySelector(".lightbox-title").textContent = card.dataset.title;
  lightbox.querySelector(".lightbox-description").textContent = card.dataset.description;
  lightbox.querySelector(".lightbox-prev").hidden = visibleArtwork.length < 2;
  lightbox.querySelector(".lightbox-next").hidden = visibleArtwork.length < 2;
}

artworkCards.forEach((card, index) => {
  card.addEventListener("click", () => {
    const visibleIndex = visibleArtwork.indexOf(card);
    currentArtworkIndex = visibleIndex === -1 ? index : visibleIndex;
    showArtwork(currentArtworkIndex);
    if (!lightbox.open) lightbox.showModal();
  });
});

if (lightbox) {
  lightbox.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());
  lightbox.querySelector(".lightbox-prev").addEventListener("click", () => showArtwork(currentArtworkIndex - 1));
  lightbox.querySelector(".lightbox-next").addEventListener("click", () => showArtwork(currentArtworkIndex + 1));
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.close();
  });
  document.addEventListener("keydown", (event) => {
    if (!lightbox.open) return;
    if (event.key === "ArrowLeft") showArtwork(currentArtworkIndex - 1);
    if (event.key === "ArrowRight") showArtwork(currentArtworkIndex + 1);
  });
}

// Commission inquiry validation and optional form-service integration
const commissionForm = document.querySelector("#commission-form");
const formStatus = document.querySelector("#form-status");
const allowedReferenceTypes = new Set(["image/png", "image/jpeg", "image/webp"]);
const allowedReferenceExtensions = /\.(png|jpe?g|webp)$/i;
const maxReferenceSize = 8 * 1024 * 1024;

function setFieldError(field, message) {
  const wrapper = field.closest(".form-field");
  const error = wrapper ? wrapper.querySelector(".field-error") : null;
  if (error) error.textContent = message;
  if (message) {
    field.setAttribute("aria-invalid", "true");
  } else {
    field.removeAttribute("aria-invalid");
  }
}

function validateCommissionForm() {
  const name = commissionForm.elements.namedItem("name");
  const email = commissionForm.elements.namedItem("email");
  const commissionType = commissionForm.elements.namedItem("commissionType");
  const character = commissionForm.elements.namedItem("character");
  const reference = commissionForm.elements.namedItem("reference");
  let firstInvalidField = null;

  [name, email, commissionType, character, reference].forEach((field) => setFieldError(field, ""));

  const errors = [];
  if (!name.value.trim()) errors.push([name, "Please enter your name or username."]);
  if (!email.value.trim()) {
    errors.push([email, "Please enter your email address."]);
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
    errors.push([email, "Please enter a valid email address."]);
  }
  if (!commissionType.value) errors.push([commissionType, "Please choose a commission type."]);
  if (!character.value.trim()) errors.push([character, "Please describe your character or idea."]);

  const file = reference.files[0];
  if (file && !allowedReferenceTypes.has(file.type) && !allowedReferenceExtensions.test(file.name)) {
    errors.push([reference, "Use a PNG, JPG, or WEBP reference image."]);
  } else if (file && file.size > maxReferenceSize) {
    errors.push([reference, "The reference image must be 8 MB or smaller."]);
  }

  errors.forEach(([field, message]) => {
    setFieldError(field, message);
    if (!firstInvalidField) firstInvalidField = field;
  });

  if (firstInvalidField) firstInvalidField.focus();
  return errors.length === 0;
}

function setSubmitting(isSubmitting) {
  const button = commissionForm.querySelector(".submit-button");
  button.disabled = isSubmitting;
  button.querySelector(".submit-label").hidden = isSubmitting;
  button.querySelector(".submit-loading").hidden = !isSubmitting;
}

if (commissionForm) {
  commissionForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    formStatus.textContent = "";
    formStatus.classList.remove("is-error");

    if (!validateCommissionForm()) {
      formStatus.textContent = "Please check the highlighted fields.";
      formStatus.classList.add("is-error");
      return;
    }

    setSubmitting(true);
    try {
      if (siteSettings.formEndpoint.trim()) {
        const response = await fetch(siteSettings.formEndpoint, {
          method: "POST",
          body: new FormData(commissionForm),
          headers: { Accept: "application/json" }
        });
        if (!response.ok) throw new Error(`Form service returned ${response.status}.`);
        formStatus.textContent = "Your inquiry was submitted. Thank you—I'll be in touch!";
        commissionForm.reset();
      } else {
        await new Promise((resolve) => window.setTimeout(resolve, 350));
        formStatus.textContent = "Demo only — your inquiry was not sent or stored. Connect a form service in js/script.js to receive submissions.";
      }
    } catch (error) {
      console.error("Commission inquiry submission failed:", error);
      formStatus.textContent = "The inquiry could not be submitted. Please try again later or contact me directly.";
      formStatus.classList.add("is-error");
    } finally {
      setSubmitting(false);
    }
  });
}

// Let visitors tap the pixel companion for a friendly message.
const pixelCompanion = document.querySelector("#pixel-companion");

if (pixelCompanion) {
  const mascotSpeech = pixelCompanion.querySelector(".mascot-speech");
  const mascotMessages = [
    "Hi there! Tell me about your character.",
    "Have an idea? I'd love to draw it.",
    "Every little detail helps your story shine."
  ];
  let mascotMessageIndex = 0;
  let mascotTimeout;

  pixelCompanion.addEventListener("click", () => {
    mascotSpeech.textContent = mascotMessages[mascotMessageIndex];
    mascotMessageIndex = (mascotMessageIndex + 1) % mascotMessages.length;

    pixelCompanion.classList.remove("is-talking");
    window.clearTimeout(mascotTimeout);
    window.requestAnimationFrame(() => pixelCompanion.classList.add("is-talking"));

    mascotTimeout = window.setTimeout(() => {
      pixelCompanion.classList.remove("is-talking");
      mascotSpeech.textContent = "";
    }, 3000);
  });
}

// Back-to-top and footer year
const backToTop = document.querySelector(".back-to-top");
window.addEventListener("scroll", () => {
  if (backToTop) backToTop.classList.toggle("is-visible", window.scrollY > 500);
}, { passive: true });

if (backToTop) {
  backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}

const currentYear = document.querySelector("#current-year");
if (currentYear) currentYear.textContent = String(new Date().getFullYear());
