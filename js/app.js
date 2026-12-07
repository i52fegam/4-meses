import { SITE_DATA } from "./data.js";
import { validateAccessCode, calculateElapsedParts } from "./time-utils.js";

const SESSION_KEY = "aniversario_unlocked_v1";
let clockInterval = null;

function pad2(num) {
  return String(num).padStart(2, "0");
}

function initGatekeeper() {
  const gatekeeper = document.getElementById("gatekeeper");
  const mainContent = document.getElementById("main-content");
  const form = document.getElementById("gate-form");
  const input = document.getElementById("gate-input");
  const errorEl = document.getElementById("gate-error");

  document.getElementById("gate-title").textContent = SITE_DATA.auth.title;
  document.getElementById("gate-subtitle").textContent = SITE_DATA.auth.subtitle;
  input.placeholder = SITE_DATA.auth.placeholder;
  document.getElementById("gate-submit").textContent = SITE_DATA.auth.buttonText;

  const unlock = () => {
    sessionStorage.setItem(SESSION_KEY, "true");
    gatekeeper.classList.add("hidden");
    mainContent.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "instant" });
    initUnlockedExperience();
  };

  if (sessionStorage.getItem(SESSION_KEY) === "true") {
    unlock();
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const isValid = validateAccessCode(input.value, SITE_DATA.auth.secretCode);

    if (isValid) {
      errorEl.textContent = "";
      unlock();
    } else {
      errorEl.textContent = SITE_DATA.auth.errorMessage;
      input.classList.remove("shake");
      void input.offsetWidth;
      input.classList.add("shake");
      input.value = "";
      input.focus();
    }
  });
}

function startLiveCounter() {
  const monthsEl = document.getElementById("count-months");
  const daysEl = document.getElementById("count-days");
  const hoursEl = document.getElementById("count-hours");
  const minutesEl = document.getElementById("count-minutes");
  const secondsEl = document.getElementById("count-seconds");

  const update = () => {
    const parts = calculateElapsedParts(SITE_DATA.couple.startDate, new Date());
    monthsEl.textContent = String(parts.months);
    daysEl.textContent = String(parts.days);
    hoursEl.textContent = pad2(parts.hours);
    minutesEl.textContent = pad2(parts.minutes);
    secondsEl.textContent = pad2(parts.seconds);
  };

  update();
  if (clockInterval) clearInterval(clockInterval);
  clockInterval = setInterval(update, 1000);
}

function renderLetter() {
  document.getElementById("hero-badge").textContent = SITE_DATA.couple.anniversaryLabel;
  document.getElementById("hero-title").textContent = SITE_DATA.couple.heroTitle;
  document.getElementById("hero-subtitle").textContent = SITE_DATA.couple.heroSubtitle;

  document.getElementById("letter-heading").textContent = SITE_DATA.letter.heading;
  const bodyEl = document.getElementById("letter-body");
  bodyEl.innerHTML = "";

  SITE_DATA.letter.paragraphs.forEach((text) => {
    const p = document.createElement("p");
    p.textContent = text;
    bodyEl.appendChild(p);
  });

  document.getElementById("letter-signature").textContent = SITE_DATA.letter.signature;
}

function renderGallery() {
  const grid = document.getElementById("photo-grid");
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxDate = document.getElementById("lightbox-date");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");

  grid.innerHTML = "";

  SITE_DATA.photos.forEach((photo) => {
    const card = document.createElement("article");
    card.className = "polaroid";

    const imgWrap = document.createElement("div");
    imgWrap.className = "polaroid-img-wrap";

    const img = document.createElement("img");
    img.src = photo.src;
    img.alt = photo.caption;
    img.loading = "lazy";

    let imageLoaded = true;
    img.addEventListener("error", () => {
      imageLoaded = false;
      imgWrap.innerHTML = <span class="polaroid-fallback">Añade aquí:<br></span>;
    });

    imgWrap.appendChild(img);

    const dateEl = document.createElement("span");
    dateEl.className = "polaroid-date";
    dateEl.textContent = photo.date;

    const captionEl = document.createElement("p");
    captionEl.className = "polaroid-caption";
    captionEl.textContent = photo.caption;

    card.append(imgWrap, dateEl, captionEl);

    card.addEventListener("click", () => {
      if (!imageLoaded) return;
      lightboxImg.src = photo.src;
      lightboxImg.alt = photo.caption;
      lightboxDate.textContent = photo.date;
      lightboxCaption.textContent = photo.caption;
      lightbox.classList.remove("hidden");
    });

    grid.appendChild(card);
  });

  const closeLightbox = () => lightbox.classList.add("hidden");
  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
}

function renderSaturdayPlan() {
  document.getElementById("plan-heading").textContent = SITE_DATA.saturdayPlan.heading;
  document.getElementById("plan-subheading").textContent = SITE_DATA.saturdayPlan.subheading;

  const container = document.getElementById("plan-cards");
  container.innerHTML = "";

  SITE_DATA.saturdayPlan.acts.forEach((act) => {
    const card = document.createElement("article");
    card.className = "plan-card";
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-expanded", "false");

    const detailsListItems = act.details.map((item) => <li></li>).join("");

    card.innerHTML = 
      <div class="plan-header">
        <div>
          <span class="plan-badge"></span>
          <h3 class="plan-title"></h3>
        </div>
        <span class="plan-toggle-icon" aria-hidden="true">⌄</span>
      </div>
      <p class="plan-summary"></p>
      <ul class="plan-details hidden"></ul>
    ;

    const detailsEl = card.querySelector(".plan-details");

    const toggleCard = () => {
      const isOpen = card.classList.toggle("open");
      detailsEl.classList.toggle("hidden", !isOpen);
      card.setAttribute("aria-expanded", String(isOpen));
    };

    card.addEventListener("click", toggleCard);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleCard();
      }
    });

    container.appendChild(card);
  });
}

function initAudioPlayer() {
  if (!SITE_DATA.audio?.enabled || !SITE_DATA.audio?.src) return;

  const btn = document.getElementById("audio-toggle");
  const audio = document.getElementById("bg-audio");
  const icon = document.getElementById("audio-icon");
  const label = document.getElementById("audio-label");

  label.textContent = SITE_DATA.audio.title || "Música";
  audio.src = SITE_DATA.audio.src;

  // Mostrar botón solo si el archivo existe y puede cargarse
  audio.addEventListener("error", () => {
    btn.classList.add("hidden");
  });

  fetch(SITE_DATA.audio.src, { method: "HEAD" })
    .then((res) => {
      if (res.ok) btn.classList.remove("hidden");
    })
    .catch(() => {
      btn.classList.add("hidden");
    });

  btn.addEventListener("click", async () => {
    if (audio.paused) {
      try {
        await audio.play();
        btn.classList.add("playing");
        icon.textContent = "⏸️";
      } catch {
        btn.classList.remove("playing");
      }
    } else {
      audio.pause();
      btn.classList.remove("playing");
      icon.textContent = "🎵";
    }
  });
}

function spawnHearts() {
  const container = document.getElementById("hearts-container");
  const symbols = ["❤️", "🍷", "✨", "🥂", "🧸"];

  for (let i = 0; i < 22; i++) {
    const heart = document.createElement("span");
    heart.className = "floating-heart";
    heart.textContent = symbols[i % symbols.length];
    heart.style.left = ${Math.random() * 92 + 4}%;
    heart.style.animationDelay = ${Math.random() * 0.7}s;
    container.appendChild(heart);

    setTimeout(() => heart.remove(), 3600);
  }
}

function initRsvp() {
  document.getElementById("rsvp-heading").textContent = SITE_DATA.rsvp.heading;
  document.getElementById("rsvp-text").textContent = SITE_DATA.rsvp.text;

  const btn = document.getElementById("rsvp-btn");
  const feedback = document.getElementById("rsvp-feedback");
  btn.textContent = SITE_DATA.rsvp.buttonText;

  btn.addEventListener("click", () => {
    spawnHearts();
    feedback.textContent = "¡Cita confirmada! Nos vemos el sábado ✨🍷";

    const cleanPhone = (SITE_DATA.rsvp.whatsappPhone || "").replace(/\D/g, "");
    const encodedMsg = encodeURIComponent(SITE_DATA.rsvp.whatsappMessage || "");

    if (cleanPhone) {
      setTimeout(() => {
        window.open(https://wa.me/?text=, "_blank", "noopener");
      }, 650);
    }
  });
}

function initUnlockedExperience() {
  renderLetter();
  startLiveCounter();
  renderGallery();
  renderSaturdayPlan();
  initAudioPlayer();
  initRsvp();
}

document.addEventListener("DOMContentLoaded", initGatekeeper);
