// Edite somente este objeto para trocar links, fotos e logo.
const CONFIG = {
  URL_AULA_GRATUITA: "https://aula-aovivo.gabriellaparra.org/",
  URL_DIAGNOSTICO: "",
  URL_CURSO: "https://voz-lider.gabriellaparra.org/",
  URL_MENTORIA: "https://form.respondi.app/EyBeP6Uz",
  URL_CONSULTORIA: "https://api.whatsapp.com/message/B4MFXSPTO554L1?autoload=1&app_absent=0",
  URL_PALESTRAS: "https://api.whatsapp.com/message/B4MFXSPTO554L1?autoload=1&app_absent=0",
  URL_WHATSAPP: "https://api.whatsapp.com/message/B4MFXSPTO554L1?autoload=1&app_absent=0",
  URL_INSTAGRAM: "",
  URL_YOUTUBE: "",
  URL_PRIVACIDADE: "",

  // true: mostra os banners sem link, marcados como pendentes (só para revisão).
  mostrarPendentes: false,

  imagens: {
    logo: "", // ex.: "assets/img/logo-gabriella.png"
    hero: "assets/img/gabriella-hero.webp",
    aulas: "assets/img/banner-aulas.webp",
    diagnostico: "assets/img/gabriella-diagnostico.webp",
    curso: "assets/img/banner-voz-lider.webp",
    mentoria: "assets/img/banner-mentoria.webp",
    consultoria: "assets/img/banner-consultoria.webp",
    palestras: "assets/img/banner-palestras.webp",
    bio: "assets/img/gabriella-bio.webp"
  }
};

document.querySelectorAll("[data-url]").forEach((link) => {
  const url = CONFIG[link.dataset.url];
  const item = link.closest("li") || link;
  if (url) {
    link.href = url;
    item.hidden = false;
    return;
  }
  link.removeAttribute("href");
  // Rodapé: só aparece o que estiver configurado.
  if (!CONFIG.mostrarPendentes || link.closest("footer")) {
    item.hidden = true;
    return;
  }
  item.hidden = false;
  link.classList.add("pendente");
  link.setAttribute("aria-disabled", "true");
  link.insertAdjacentHTML("beforeend", '<span class="aviso">Link a configurar: ' + link.dataset.url + "</span>");
});

document.querySelectorAll("[data-img]").forEach((img) => {
  const caminho = CONFIG.imagens[img.dataset.img];
  if (caminho && img.getAttribute("src") !== caminho) img.src = caminho;
});

if (CONFIG.imagens.logo) {
  const logo = new Image();
  logo.src = CONFIG.imagens.logo;
  logo.alt = "Gabriella Parra";
  document.querySelector("[data-logo]").replaceChildren(logo);
}

document.getElementById("ano").textContent = new Date().getFullYear();
