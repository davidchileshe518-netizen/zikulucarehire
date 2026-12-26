const preloader = document.querySelector("#preloader");
const hidePreloader = () => {
  if (!preloader) return;
  preloader.classList.add("is-hidden");
  window.setTimeout(() => preloader.remove(), 500);
};
if (preloader) {
  window.addEventListener("load", () => {
    window.setTimeout(hidePreloader, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 650);
  });
  window.setTimeout(hidePreloader, 2500);
}

const scrollProgress = document.querySelector("#scroll-progress-bar");
const updateScrollProgress = () => {
  if (!scrollProgress) return;
  const height = document.documentElement.scrollHeight - window.innerHeight;
  const progress = height > 0 ? (window.scrollY / height) * 100 : 0;
  scrollProgress.style.width = `${Math.min(100, Math.max(0, progress))}%`;
};
window.addEventListener("scroll", updateScrollProgress, { passive: true });
window.addEventListener("resize", updateScrollProgress);
updateScrollProgress();

const fleet = [
  { category: "PREMIUM SUV", name: "Toyota Land Cruiser Prado", seats: "7 seats", luggage: "Flexible luggage", transmission: "Automatic" },
  { category: "UTILITY", name: "Toyota Hilux", seats: "Double or single cab", luggage: "Utility load bed", transmission: "Transmission on request" },
  { category: "SEDAN", name: "Toyota Corolla", seats: "5 seats", luggage: "Standard luggage", transmission: "Automatic" },
  { category: "GROUP TRAVEL", name: "Hiace & Coaster", seats: "14–30 seats", luggage: "Group luggage", transmission: "Automatic" }
];

const fleetGrid = document.querySelector("#fleet-grid");
if (fleetGrid) {
  fleetGrid.innerHTML = fleet.map((vehicle, index) => `
    <article class="fleet-card">
      <div class="fleet-card-image" data-model="${vehicle.name.split(" ").slice(-1)[0]}"></div>
      <div class="fleet-card-content">
        <small>${vehicle.category}</small>
        <h3>${vehicle.name}</h3>
        <div class="fleet-card-meta">
          <span>${vehicle.seats}</span>
          <a href="#booking" data-vehicle="${vehicle.name}" aria-label="Enquire about ${vehicle.name}">Enquire</a>
        </div>
        <div class="fleet-specs"><span>Luggage: ${vehicle.luggage}</span><span>${vehicle.transmission}</span></div>
      </div>
    </article>
  `).join("");
}

const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");
if (menuButton && nav) {
  menuButton.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    document.body.classList.toggle("menu-open", open);
  });
  nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-open");
  }));
}

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener("click", event => {
    const target = document.querySelector(link.getAttribute("href"));
    if (target) {
      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
});

const sections = [...document.querySelectorAll("main section[id], header[id]")];
const navLinks = [...document.querySelectorAll(".main-nav a")];
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
    });
  }, { rootMargin: "-40% 0px -55%", threshold: 0 });
  sections.forEach(section => observer.observe(section));
}

const today = new Date();
const toLocalDate = date => {
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000).toISOString().split("T")[0];
};
document.querySelectorAll('input[type="date"]').forEach(input => {
  input.min = toLocalDate(today);
});

document.querySelectorAll('input[name="pickupDate"]').forEach(pickup => {
  pickup.addEventListener("change", () => {
    const returnField = pickup.closest("form")?.querySelector('input[name="returnDate"]');
    if (returnField) {
      returnField.min = pickup.value;
      if (returnField.value && returnField.value < pickup.value) returnField.value = "";
    }
  });
});

document.querySelectorAll("[data-vehicle]").forEach(link => {
  link.addEventListener("click", () => {
    const select = document.querySelector('#booking-form select[name="vehicle"]');
    if (select) select.value = link.dataset.vehicle;
  });
});

const bookingForm = document.querySelector("#booking-form");
if (bookingForm) {
  bookingForm.addEventListener("submit", event => {
    event.preventDefault();
    if (!bookingForm.reportValidity()) return;

    const data = new FormData(bookingForm);
    const message = [
      "Hello Zikulu Car Hire, I would like to request a booking.",
      `Name: ${data.get("name")}`,
      `Phone: ${data.get("phone")}`,
      data.get("email") ? `Email: ${data.get("email")}` : "",
      `Vehicle: ${data.get("vehicle")}`,
      `Pick-up: ${data.get("pickup")}`,
      `Destination: ${data.get("destination")}`,
      `Pick-up date: ${data.get("pickupDate")}`,
      `Return date: ${data.get("returnDate")}`,
      data.get("notes") ? `Notes: ${data.get("notes")}` : ""
    ].filter(Boolean).join("\n");

    const status = document.querySelector("#form-status");
    if (status) status.textContent = "Your booking details are ready. Opening WhatsApp...";
    const submitButton = bookingForm.querySelector(".submit-button");
    if (submitButton) {
      submitButton.textContent = "Opening WhatsApp";
      submitButton.disabled = true;
    }
    window.open(`https://wa.me/260971810516?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
    window.setTimeout(() => {
      if (submitButton) {
        submitButton.textContent = "Request another booking";
        submitButton.disabled = false;
      }
    }, 1200);
  });
}

const quickForm = document.querySelector("#quick-form");
if (quickForm) {
  quickForm.addEventListener("submit", event => {
    event.preventDefault();
    if (!quickForm.reportValidity()) return;

    const data = new FormData(quickForm);
    const message = [
      "Hello Zikulu Car Hire, I would like to check vehicle availability.",
      `Pick-up location: ${data.get("pickup")}`,
      `Destination: ${data.get("destination")}`,
      `Pick-up date: ${data.get("pickupDate")}`,
      `Return date: ${data.get("returnDate")}`,
      `Vehicle: ${data.get("vehicle") || "Any available vehicle"}`
    ].join("\n");
    window.open(`https://wa.me/260971810516?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  });
}
