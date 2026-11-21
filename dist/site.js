"use strict";

const catalog = {
  face: {
    category: "Facial",
    label: "Cuidado facial",
    title: "Seu rosto, seu ritmo.",
    description: "Uma pausa para conversar sobre a pele, a rotina e o que você gostaria de cuidar no dia a dia.",
    items: ["Avaliação facial", "Limpeza de pele", "Ritual de hidratação"],
    image: "face",
    alt: "Pessoa de olhos fechados em um ambiente de luz suave",
    action: "Simular visita facial",
  },
  body: {
    category: "Corporal",
    label: "Cuidado corporal",
    title: "Uma pausa para o corpo.",
    description: "Um espaço para conhecer os rituais corporais e escolher a experiência que combina com você.",
    items: ["Avaliação corporal", "Esfoliação corporal", "Ritual de massagem"],
    image: "studio",
    alt: "Maca de atendimento em uma sala com iluminação âmbar",
    action: "Simular visita corporal",
  },
  tech: {
    category: "Tecnologias",
    label: "Tecnologias estéticas",
    title: "O cuidado em detalhe.",
    description: "Conheça os equipamentos da clínica e como cada opção seria apresentada durante a avaliação.",
    items: ["Avaliação para tecnologias", "Fototerapia", "Radiofrequência"],
    image: "tech",
    alt: "Equipamento de estética facial em uma mão com luva",
    action: "Simular visita de tecnologias",
  },
};

document.documentElement.classList.add("js-ready");

const warp = document.querySelector("#hero-warp");
const warpPreference = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const warpWords = [...warp.querySelectorAll(".warp-word")];
let warpFrame = 0;

function clearWarp() {
  cancelAnimationFrame(warpFrame);
  warpFrame = 0;
  warpWords.forEach((word) => word.classList.remove("is-warped"));
}

warpPreference.addEventListener("change", clearWarp);
warp.addEventListener("pointerleave", clearWarp);
warp.addEventListener("pointermove", (event) => {
  if (!warpPreference.matches || event.pointerType === "touch") return;
  cancelAnimationFrame(warpFrame);
  warpFrame = requestAnimationFrame(() => {
    warpFrame = 0;
    const cursor = event.clientX - warp.getBoundingClientRect().left;
    const positions = warpWords.map((word) => ({ left: word.offsetLeft, width: word.offsetWidth }));
    warpWords.forEach((word, index) => {
      const bounds = positions[index];
      const distance = Math.abs(cursor - (bounds.left + bounds.width / 2));
      word.classList.toggle("is-warped", distance < bounds.width / 2 + 10);
    });
  });
});

if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const reveals = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      if (!reducedMotion.matches) entry.target.classList.add("is-revealed");
      reveals.unobserve(entry.target);
    }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0 });
  document.querySelectorAll("[data-reveal]").forEach((section) => reveals.observe(section));
}

const navigation = document.querySelector(".navigation");
const menu = document.querySelector(".menu-toggle");
const dialog = document.querySelector(".booking");

function setMenu(open) {
  navigation.classList.toggle("is-open", open);
  menu.setAttribute("aria-expanded", String(open));
  menu.firstElementChild.textContent = open ? "Fechar" : "Menu";
}

menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") === "false"));
navigation.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    if (menu.getAttribute("aria-expanded") !== "true") return;
    setMenu(false);
    const target = document.querySelector(link.hash);
    target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  });
});
document.addEventListener("pointerdown", (event) => {
  if (!event.target.closest(".header")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !dialog.open && menu.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menu.focus();
  }
});
matchMedia("(max-width: 680px)").addEventListener("change", () => setMenu(false));

const tabs = document.querySelectorAll("[data-treatment]");
const panel = document.querySelector(".catalog-stage");
const panelLabel = document.querySelector("#catalog-label");
const panelTitle = document.querySelector("#catalog-title");
const panelDescription = document.querySelector("#catalog-description");
const panelItems = document.querySelector("#catalog-items");
const panelImage = document.querySelector("#catalog-image");
const panelBooking = document.querySelector("#catalog-book");
const panelStatus = document.querySelector("#catalog-status");
let panelAnimation;
const catalogPhoto = document.querySelector(".catalog-photo");
let photoAnimation;
reducedMotion.addEventListener("change", (event) => {
  if (!event.matches) return;
  panelAnimation?.cancel();
  photoAnimation?.cancel();
});

tabs.forEach((button) => {
  button.addEventListener("click", () => {
    if (button.getAttribute("aria-pressed") === "true") return;
    const treatment = catalog[button.dataset.treatment];
    tabs.forEach((tab) => tab.setAttribute("aria-pressed", String(tab === button)));
    panelLabel.textContent = treatment.label;
    panelTitle.textContent = treatment.title;
    panelDescription.textContent = treatment.description;
    panelItems.replaceChildren(...treatment.items.map((name) => {
      const item = document.createElement("li");
      item.textContent = name;
      return item;
    }));
    panelImage.src = "assets/" + treatment.image + ".webp";
    panelImage.alt = treatment.alt;
    panelBooking.textContent = treatment.action;
    panelBooking.dataset.book = treatment.category;
    panelStatus.textContent = treatment.label + ". " + treatment.items.join(", ") + ".";
    panelAnimation?.cancel();
    photoAnimation?.cancel();
    if (reducedMotion.matches) return;

    const timing = { duration: 250, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };
    panelAnimation = panel.querySelector(".catalog-content").animate(
      [{ opacity: 0.42, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], timing,
    );
    photoAnimation = catalogPhoto.animate([{ opacity: 0.55 }, { opacity: 1 }], timing);
  });
});

const options = document.querySelector("#booking-options");
const success = document.querySelector("#booking-success");
const service = document.querySelector("#service");
const successTitle = document.querySelector("#success-title");
const details = document.querySelector("#success-details");
const firstTime = dialog.querySelector("[name=time]");
let opener;

document.querySelectorAll("[data-book]").forEach((button) => {
  button.addEventListener("click", () => {
    opener = menu.getAttribute("aria-expanded") === "true" ? menu : button;
    setMenu(false);
    options.hidden = false;
    success.hidden = true;
    dialog.setAttribute("aria-labelledby", "booking-title");
    service.value = button.dataset.book || "Avaliação inicial";
    firstTime.checked = true;
    dialog.showModal();
    service.focus();
  });
});

document.querySelector("#booking-confirm").addEventListener("click", () => {
  const time = dialog.querySelector("[name=time]:checked").value;
  details.textContent = service.value + " às " + time + ".";
  options.hidden = true;
  success.hidden = false;
  dialog.setAttribute("aria-labelledby", "success-title");
  successTitle.focus();
});

dialog.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", () => dialog.close());
});
dialog.addEventListener("close", () => opener?.focus());
