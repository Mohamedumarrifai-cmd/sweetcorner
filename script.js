const yearEl = document.getElementById("year");
const navToggle = document.querySelector(".nav-toggle");
const navList = document.querySelector(".nav-list");
const orderForm = document.getElementById("orderForm");
const contactForm = document.getElementById("contactForm");

// Firebase configuration (replace these values with your project's settings)
// You can find these values in the Firebase Console under Project settings → General → Your apps.
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
};

let firestore = null;
try {
  firebase.initializeApp(firebaseConfig);
  firestore = firebase.firestore();
} catch (error) {
  console.warn("Firebase initialization failed", error);
}

if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

navToggle?.addEventListener("click", () => {
  const isOpen = navList.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

// Smooth scroll for anchor links
const smoothLinks = document.querySelectorAll("a[href^='#']");
for (const link of smoothLinks) {
  link.addEventListener("click", (event) => {
    const targetId = link.getAttribute("href");
    if (targetId && targetId !== "#") {
      const targetSection = document.querySelector(targetId);
      if (targetSection) {
        event.preventDefault();
        targetSection.scrollIntoView({ behavior: "smooth", block: "start" });
        navList.classList.remove("open");
        navToggle?.setAttribute("aria-expanded", "false");
      }
    }
  });
}

// Pre-fill cake type when ordering from cards
const orderButtons = document.querySelectorAll("[data-cake]");
orderButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const cakeType = btn.getAttribute("data-cake");
    const cakeSelect = document.getElementById("cakeType");
    if (cakeSelect && cakeType) {
      cakeSelect.value = cakeType;
      cakeSelect.focus();
      document.getElementById("order")?.scrollIntoView({ behavior: "smooth" });
    }
  });
});

orderForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(orderForm);
  const name = formData.get("name").toString().trim();
  const phone = formData.get("phone").toString().trim();
  const cakeType = formData.get("cakeType").toString().trim();
  const message = formData.get("message").toString().trim();
  const feedback = orderForm.querySelector(".form-feedback");

  if (!name || !phone || !cakeType || !message) {
    feedback.textContent = "Please fill out all fields to place your order.";
    return;
  }

  feedback.textContent = "Sending order...";

  try {
    const controller = new AbortController();
    const timeoutMs = 10000;
    const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

    const response = await fetch(orderForm.action, {
      method: "POST",
      body: formData,
      signal: controller.signal,
    });

    window.clearTimeout(timeoutId);

    const text = await response.text();
    if (response.ok) {
      feedback.textContent = "Thanks! Your order has been received. We'll reach out soon.";

    // Provide a quick SMS link for the user to send themselves the order details
    const smsContainer = orderForm.querySelector(".sms-link");
    if (smsContainer) {
      const orderSummary = `Sweet Corner order%0AName: ${encodeURIComponent(name)}%0APhone: ${encodeURIComponent(phone)}%0ACake: ${encodeURIComponent(cakeType)}%0AMessage: ${encodeURIComponent(message)}`;
      const smsLink = document.createElement("a");
      smsLink.href = `sms:${encodeURIComponent(phone)}?&body=${orderSummary}`;
      smsLink.className = "btn btn-secondary";
      smsLink.textContent = "Send order via SMS";
      smsLink.setAttribute("rel", "noopener");
      smsLink.setAttribute("target", "_blank");

      smsContainer.innerHTML = "";
      smsContainer.appendChild(smsLink);
    }

    orderForm.reset();
  } else {
    feedback.textContent = `Oops — something went wrong. ${text}`;
  }
} catch (error) {
  if (error.name === "AbortError") {
    feedback.textContent = "The server is taking too long to respond. Please try again in a few moments.";
  } else {
    console.error("Order submit error:", error);
    feedback.textContent = "Could not send your order right now. Please make sure you are running this site via a web server (e.g. http://localhost/sweetcorner) and try again.";
  }
}
});

contactForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const feedback = contactForm.querySelector(".form-feedback");

  if (!firestore) {
    feedback.textContent = "Firebase is not configured. Please add your Firebase config.";
    return;
  }

  const formData = new FormData(contactForm);
  const name = formData.get("name")?.toString().trim();
  const email = formData.get("email")?.toString().trim();
  const message = formData.get("message")?.toString().trim();

  if (!name || !email || !message) {
    feedback.textContent = "Please fill out all fields before sending your message.";
    return;
  }

  feedback.textContent = "Sending message...";

  try {
    await firestore.collection("messages").add({
      name,
      email,
      message,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    });

    feedback.textContent = "Message sent successfully! We'll be in touch soon.";
    alert("Message sent successfully!");
    contactForm.reset();
  } catch (error) {
    console.error("Contact form submit error:", error);
    feedback.textContent = "Something went wrong while sending your message. Please try again later.";
  }
});

// Instagram carousel (manual update / placeholder)
const carouselTrack = document.querySelector(".carousel-track");
const carouselItems = Array.from(document.querySelectorAll(".carousel-item"));
const prevBtn = document.querySelector(".carousel-btn.prev");
const nextBtn = document.querySelector(".carousel-btn.next");
let currentSlide = 0;

function updateCarousel() {
  carouselItems.forEach((item, index) => {
    item.classList.toggle("active", index === currentSlide);
  });
}

function goToSlide(offset) {
  if (!carouselItems.length) return;
  currentSlide = (currentSlide + offset + carouselItems.length) % carouselItems.length;
  updateCarousel();
}

prevBtn?.addEventListener("click", () => goToSlide(-1));
nextBtn?.addEventListener("click", () => goToSlide(1));

// Auto rotate every 7 seconds
let carouselTimer = setInterval(() => goToSlide(1), 7000);

// Pause auto-rotate when user interacts
[prevBtn, nextBtn].forEach((button) => {
  button?.addEventListener("mouseenter", () => clearInterval(carouselTimer));
  button?.addEventListener("focus", () => clearInterval(carouselTimer));
});

// Scroll-reveal animations (adds a soft fade/slide-in when elements scroll into view)
function initScrollReveal() {
  const revealTargets = document.querySelectorAll(
    ".hero-text, .hero-image, .feature-card, .card, .featured-card, .gallery-item, .order-info, .order-form, .contact-card, .footer-brand, .social-link"
  );

  if (!revealTargets.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("reveal--visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -80px 0px" }
  );

  revealTargets.forEach((el, index) => {
    el.classList.add("reveal");
    // Stagger a bit for a more polished entrance
    el.style.transitionDelay = `${index * 35}ms`;
    observer.observe(el);
  });
}

initScrollReveal();

