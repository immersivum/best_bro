const BOOKSY_URL =
  "https://booksy.com/pl-pl/227450_best-bro-barbershop-fryzjer-meski_barber-shop_7681_krasnystaw#ba_s=seo";
const PHONE_NUMBER = "+48698838442";

const menuToggle = document.getElementById("menu-toggle");
const mainNav = document.getElementById("main-nav");

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

const revealNodes = document.querySelectorAll("[data-reveal]");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  revealNodes.forEach((node) => revealObserver.observe(node));
} else {
  revealNodes.forEach((node) => node.classList.add("is-visible"));
}

const addButtons = document.querySelectorAll(".add-service");
const planList = document.getElementById("plan-list");
const totalTimeNode = document.getElementById("total-time");
const totalCostNode = document.getElementById("total-cost");
const clearPlanButton = document.getElementById("clear-plan");
const plannedServices = [];

function renderPlan() {
  if (!planList || !totalTimeNode || !totalCostNode) return;

  if (plannedServices.length === 0) {
    planList.innerHTML = '<li class="empty-state">Nie dodano żadnej usługi.</li>';
    totalTimeNode.textContent = "0";
    totalCostNode.textContent = "0";
    return;
  }

  let totalTime = 0;
  let totalCost = 0;

  planList.innerHTML = plannedServices
    .map((item, index) => {
      totalTime += item.time;
      totalCost += item.price;

      return `<li>
        <div class="plan-item-main">
          <span class="plan-item-name">${item.name}</span>
          <span class="plan-item-meta">${item.price} zł / ${item.time} min</span>
        </div>
        <button type="button" class="remove-item" data-index="${index}" aria-label="Usuń usługę">&times;</button>
      </li>`;
    })
    .join("");

  totalTimeNode.textContent = String(totalTime);
  totalCostNode.textContent = String(totalCost);
}

addButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".service-card");
    if (!card) return;

    plannedServices.push({
      name: card.dataset.service || "Usługa",
      price: Number(card.dataset.price || 0),
      time: Number(card.dataset.time || 0)
    });

    renderPlan();
  });
});

if (planList) {
  planList.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    if (!target.classList.contains("remove-item")) return;

    const index = Number(target.dataset.index);
    if (Number.isNaN(index)) return;
    plannedServices.splice(index, 1);
    renderPlan();
  });
}

if (clearPlanButton) {
  clearPlanButton.addEventListener("click", () => {
    plannedServices.length = 0;
    renderPlan();
  });
}

renderPlan();

const reviewItems = Array.from(document.querySelectorAll(".review-item"));
const prevReviewButton = document.getElementById("prev-review");
const nextReviewButton = document.getElementById("next-review");
let reviewIndex = 0;
let reviewTimer = null;

function showReview(nextIndex) {
  if (reviewItems.length === 0) return;
  reviewItems[reviewIndex].classList.remove("is-active");
  reviewIndex = (nextIndex + reviewItems.length) % reviewItems.length;
  reviewItems[reviewIndex].classList.add("is-active");
}

function startReviewTimer() {
  if (reviewTimer) window.clearInterval(reviewTimer);
  reviewTimer = window.setInterval(() => {
    showReview(reviewIndex + 1);
  }, 5500);
}

if (prevReviewButton) {
  prevReviewButton.addEventListener("click", () => {
    showReview(reviewIndex - 1);
    startReviewTimer();
  });
}

if (nextReviewButton) {
  nextReviewButton.addEventListener("click", () => {
    showReview(reviewIndex + 1);
    startReviewTimer();
  });
}

if (reviewItems.length > 1) {
  startReviewTimer();
}

const contactForm = document.getElementById("contact-form");
const feedbackNode = document.getElementById("form-feedback");

if (contactForm instanceof HTMLFormElement && feedbackNode) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = (contactForm.elements.namedItem("name") || {}).value?.trim();
    const phone = (contactForm.elements.namedItem("phone") || {}).value?.trim();
    const message = (contactForm.elements.namedItem("message") || {}).value?.trim();

    const isNameValid = typeof name === "string" && name.length >= 2;
    const isPhoneValid =
      typeof phone === "string" && /^[+0-9()\s-]{7,}$/.test(phone);
    const isMessageValid = typeof message === "string" && message.length >= 8;

    if (!isNameValid || !isPhoneValid || !isMessageValid) {
      feedbackNode.textContent =
        "Uzupełnij poprawnie wszystkie pola (imię, telefon i wiadomość).";
      feedbackNode.className = "form-feedback error";
      return;
    }

    const smsText = encodeURIComponent(
      `Zapytanie ze strony BEST BRO:\nImię: ${name}\nTelefon: ${phone}\nWiadomość: ${message}`
    );
    const smsUrl = `sms:${PHONE_NUMBER}?&body=${smsText}`;

    feedbackNode.textContent =
      "Dziękujemy! Otwieramy aplikację SMS, aby wysłać Twoje zapytanie.";
    feedbackNode.className = "form-feedback ok";

    window.setTimeout(() => {
      window.location.href = smsUrl;
    }, 350);

    contactForm.reset();
  });
}

document.querySelectorAll('a[href="#kontakt"]').forEach((node) => {
  node.addEventListener("click", () => {
    const contactSection = document.getElementById("kontakt");
    if (!contactSection) return;

    window.setTimeout(() => {
      contactSection.classList.add("pulse-target");
      window.setTimeout(() => contactSection.classList.remove("pulse-target"), 1200);
    }, 300);
  });
});

document.querySelectorAll('a[href*="booksy.com"]').forEach((link) => {
  link.addEventListener("click", () => {
    try {
      localStorage.setItem("bestbro_last_cta", `${Date.now()}|${BOOKSY_URL}`);
    } catch (_error) {
      // Ignore browsers where localStorage is restricted.
    }
  });
});

const galleryButtons = Array.from(document.querySelectorAll(".gallery-item"));
const lightbox = document.getElementById("gallery-lightbox");
const lightboxImage = document.getElementById("lightbox-image");
const lightboxCaption = document.getElementById("lightbox-caption");
const lightboxClose = document.getElementById("lightbox-close");
const lightboxPrev = document.getElementById("lightbox-prev");
const lightboxNext = document.getElementById("lightbox-next");

const gallerySlides = galleryButtons
  .map((button) => {
    const image = button.querySelector("img");
    if (!(image instanceof HTMLImageElement)) return null;
    return {
      src: image.getAttribute("src") || "",
      alt: image.getAttribute("alt") || "Zdjęcie z galerii BEST BRO"
    };
  })
  .filter(Boolean);

let currentSlideIndex = 0;

function setLightboxSlide(index) {
  if (!lightboxImage || !lightboxCaption || gallerySlides.length === 0) return;
  currentSlideIndex = (index + gallerySlides.length) % gallerySlides.length;
  const activeSlide = gallerySlides[currentSlideIndex];
  if (!activeSlide) return;
  lightboxImage.src = activeSlide.src;
  lightboxImage.alt = activeSlide.alt;
  lightboxCaption.textContent = activeSlide.alt;
}

function openLightbox(index) {
  if (!lightbox || gallerySlides.length === 0) return;
  setLightboxSlide(index);
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.classList.add("lightbox-open");
}

function closeLightbox() {
  if (!lightbox) return;
  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.classList.remove("lightbox-open");
}

galleryButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const index = Number(button.dataset.galleryIndex || 0);
    openLightbox(Number.isNaN(index) ? 0 : index);
  });
});

if (lightboxPrev) {
  lightboxPrev.addEventListener("click", () => {
    setLightboxSlide(currentSlideIndex - 1);
  });
}

if (lightboxNext) {
  lightboxNext.addEventListener("click", () => {
    setLightboxSlide(currentSlideIndex + 1);
  });
}

if (lightboxClose) {
  lightboxClose.addEventListener("click", closeLightbox);
}

if (lightbox) {
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });
}

document.addEventListener("keydown", (event) => {
  if (!lightbox || !lightbox.classList.contains("is-open")) return;

  if (event.key === "Escape") {
    closeLightbox();
  } else if (event.key === "ArrowRight") {
    setLightboxSlide(currentSlideIndex + 1);
  } else if (event.key === "ArrowLeft") {
    setLightboxSlide(currentSlideIndex - 1);
  }
});
