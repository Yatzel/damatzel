// Funciones compartidas de Damatzel
const START_DATE = new Date(2025, 8, 13, 0, 0, 0);
const MONTH_NAMES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const pad = n => String(n).padStart(2, "0");

function nextMonthlyAnniversary(now) {
  let monthsPassed = (now.getFullYear() - START_DATE.getFullYear()) * 12 + now.getMonth() - START_DATE.getMonth();
  let candidate = new Date(START_DATE.getFullYear(), START_DATE.getMonth() + monthsPassed, 13, 0, 0, 0);
  if (candidate <= now) {
    monthsPassed++;
    candidate = new Date(START_DATE.getFullYear(), START_DATE.getMonth() + monthsPassed, 13, 0, 0, 0);
  }
  return { date: candidate, monthNumber: monthsPassed };
}

function updateClocks() {
  const now = new Date(), elapsed = Math.max(0, now - START_DATE), secs = Math.floor(elapsed / 1000);
  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  set("totalDays", Math.floor(secs / 86400).toLocaleString("es-PE"));
  set("elapsedHours", pad(Math.floor(secs / 3600) % 24));
  set("elapsedMinutes", pad(Math.floor(secs / 60) % 60));
  set("elapsedSeconds", pad(secs % 60));
  const next = nextMonthlyAnniversary(now), left = Math.max(0, Math.floor((next.date - now) / 1000));
  set("cdDays", Math.floor(left / 86400));
  set("cdHours", pad(Math.floor(left / 3600) % 24));
  set("cdMinutes", pad(Math.floor(left / 60) % 60));
  set("cdSeconds", pad(left % 60));
  const meses = `${next.monthNumber} ${next.monthNumber === 1 ? "mes" : "meses"}`;
  set("monthBadge", `Próximo mesversario: ${meses} · 13 de ${MONTH_NAMES[next.date.getMonth()]} de ${next.date.getFullYear()}`);
  set("nextCaption", `Falta cada vez menos para cumplir ${meses} juntos. ♡`);
}
if (document.querySelector("#totalDays")) { updateClocks(); setInterval(updateClocks, 1000); }

// Letras D y Y flotando
const heartButton = document.getElementById("heartButton");
if (heartButton) heartButton.addEventListener("click", () => {
  const layer = document.getElementById("heartsLayer");
  for (let i = 0; i < 34; i++) {
    const el = document.createElement("span");
    el.className = "burst-heart";
    const isD = Math.random() < .5;
    el.textContent = isD ? "D" : "Y";
    el.style.color = isD ? "#c7a5f4" : "#abdb91";
    el.style.left = `${Math.random() * 100}%`;
    el.style.animationDelay = `${Math.random() * .8}s`;
    el.style.fontSize = `${18 + Math.random() * 24}px`;
    layer.appendChild(el);
    setTimeout(() => el.remove(), 4200);
  }
});

// Aparición suave
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add("visible"); observer.unobserve(entry.target); }
  }), { threshold: .1 });
  document.querySelectorAll(".reveal").forEach(el => observer.observe(el));
} else {
  document.querySelectorAll(".reveal").forEach(el => el.classList.add("visible"));
}

// Visor de fotos: cualquier botón con data-zoom abre la foto grande
(() => {
  const triggers = document.querySelectorAll("[data-zoom]");
  if (!triggers.length) return;
  const box = document.createElement("div");
  box.className = "photo-lightbox"; box.hidden = true;
  box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "Foto ampliada");
  box.innerHTML = '<button class="photo-lightbox-close" type="button" aria-label="Cerrar">×</button><figure><img alt=""><p></p></figure>';
  document.body.appendChild(box);
  let last = null;
  const close = () => { box.hidden = true; document.body.classList.remove("lightbox-open"); if (last) last.focus(); };
  box.addEventListener("click", e => { if (e.target === box || e.target.classList.contains("photo-lightbox-close")) close(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !box.hidden) close(); });
  triggers.forEach(t => t.addEventListener("click", () => {
    last = t;
    const img = box.querySelector("img");
    img.src = t.dataset.zoom; img.alt = t.dataset.alt || "";
    box.querySelector("p").textContent = t.dataset.alt || "";
    box.hidden = false; document.body.classList.add("lightbox-open");
    box.querySelector("button").focus();
  }));
})();
