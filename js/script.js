(() => {
  "use strict";
  const CONFIG = window.CONFIG || {};
  const $ = (s) => document.querySelector(s);
  const configurada = (u) => /^https?:\/\/\S+$/i.test(u || "");

  /* UTMs: lidas da URL e guardadas durante a visita */
  const CHAVE = "gp_utms";
  const daUrl = {};
  new URLSearchParams(location.search).forEach((v, k) => {
    if (k.toLowerCase().startsWith("utm_") && v) daUrl[k.toLowerCase()] = v.slice(0, 200);
  });
  let utms = daUrl;
  try {
    if (Object.keys(daUrl).length) sessionStorage.setItem(CHAVE, JSON.stringify(daUrl));
    else utms = JSON.parse(sessionStorage.getItem(CHAVE)) || {};
  } catch (e) { /* navegador sem armazenamento: segue com as UTMs da URL */ }

  /* Atribuição do FluxyZap (_alid e _aid na URL) */
  const params = new URLSearchParams(location.search);
  const linkId = params.get("_alid");
  let anonimoId = params.get("_aid");
  try {
    if (anonimoId) localStorage.setItem("_fluxy_aid", anonimoId);
    else anonimoId = localStorage.getItem("_fluxy_aid");
  } catch (e) { /* sem armazenamento: segue sem o identificador */ }

  /* Política de Privacidade */
  document.querySelectorAll("[data-link-privacidade]").forEach((a) => {
    if (configurada(CONFIG.politicaPrivacidade)) {
      const url = new URL(CONFIG.politicaPrivacidade);
      if (url.origin === location.origin) Object.entries(utms).forEach(([k, v]) => url.searchParams.set(k, v));
      a.href = url.href;
      a.target = "_blank";
      a.rel = "noopener";
    } else {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        alert("A URL da Política de Privacidade ainda não foi configurada (js/config.js).");
      });
    }
  });

  /* Pop-up */
  const popup = $("#popup");
  const form = $("#form-inscricao");
  const botao = $("#enviar");
  const status = $("#status");
  const textoBotao = botao.textContent;
  let origem = null;
  let enviando = false;

  const faltando = [];
  if (!configurada(CONFIG.endpointInscricao)) faltando.push("endpoint de inscrição");
  if (!configurada(CONFIG.grupoWhatsApp)) faltando.push("link do grupo de WhatsApp");
  if (faltando.length) {
    const aviso = $("#aviso-config");
    aviso.textContent = "Aviso de configuração (prévia): falta definir " + faltando.join(" e ") + " em js/config.js.";
    aviso.hidden = false;
  }

  document.querySelectorAll("[data-abrir-inscricao]").forEach((b) => {
    b.addEventListener("click", () => {
      origem = b;
      popup.showModal();
      document.body.classList.add("popup-aberto");
      // No celular, não abre o teclado antes de a pessoa ler o pop-up
      if (matchMedia("(pointer: fine)").matches && !form.hidden) $("#nome").focus();
      else $("[data-fechar]").focus();
    });
  });

  $("[data-fechar]").addEventListener("click", () => popup.close());
  let apertouFora = false;
  popup.addEventListener("pointerdown", (e) => { apertouFora = e.target === popup; });
  popup.addEventListener("click", (e) => { if (e.target === popup && apertouFora) popup.close(); });
  popup.addEventListener("close", () => {
    document.body.classList.remove("popup-aberto");
    if (origem) origem.focus({ preventScroll: true });
  });

  popup.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { e.preventDefault(); popup.close(); return; }
    if (e.key !== "Tab") return;
    const itens = [...popup.querySelectorAll("button, input, a[href]")]
      .filter((el) => !el.disabled && el.offsetParent !== null);
    const primeiro = itens[0];
    const ultimo = itens[itens.length - 1];
    const fora = !itens.includes(document.activeElement);
    if (e.shiftKey && (document.activeElement === primeiro || fora)) { e.preventDefault(); ultimo.focus(); }
    else if (!e.shiftKey && (document.activeElement === ultimo || fora)) { e.preventDefault(); primeiro.focus(); }
  });

  /* Validação */
  const DDDS = new Set("11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99".split(" "));

  function normalizarTelefone(valor) {
    const v = valor.trim();
    if (!/^\+?[\d\s().-]+$/.test(v)) return null;
    let d = v.replace(/\D/g, "");
    if (v.startsWith("+")) {
      if (!d.startsWith("55")) return null;
      d = d.slice(2);
    } else if (d.startsWith("55") && d.length >= 12) {
      d = d.slice(2);
    }
    if (d.length !== 10 && d.length !== 11) return null;
    if (!DDDS.has(d.slice(0, 2))) return null;
    if (d.length === 11 && d[2] !== "9") return null;
    if (/^(\d)\1+$/.test(d.slice(2))) return null;
    return "+55" + d;
  }

  const regras = {
    nome: (v) => !v.trim() ? "Informe seu nome." : v.trim().length < 2 ? "Digite pelo menos 2 letras." : "",
    email: (v) => !v.trim() ? "Informe seu e-mail." : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "Confira o e-mail. Exemplo: nome@email.com" : "",
    telefone: (v) => !v.trim() ? "Informe seu WhatsApp com DDD." : !normalizarTelefone(v) ? "Confira o número e o DDD. Exemplo: (11) 91234-5678" : ""
  };

  function validar(input) {
    const erro = regras[input.name](input.value);
    $("#erro-" + input.name).textContent = erro;
    input.setAttribute("aria-invalid", erro ? "true" : "false");
    return !erro;
  }

  /* Máscara do telefone: (11) 91234-5678, (11) 3333-4444 ou +55 (11) 91234-5678 */
  function mascarar(valor) {
    let d = valor.replace(/\D/g, "");
    const comPais = valor.trim().startsWith("+") || (d.length > 11 && d.startsWith("55"));
    let prefixo = "";
    if (comPais) {
      if (d.length < 2 || !d.startsWith("55")) return "+" + d; // outro país: a validação avisa
      d = d.slice(2);
      prefixo = d ? "+55 " : "+55";
    }
    d = d.slice(0, 11);
    if (d.length <= 2) return prefixo + (d ? "(" + d : "");
    const numero = d.slice(2);
    const corte = numero.length > 8 ? 5 : 4;
    return prefixo + "(" + d.slice(0, 2) + ") " + numero.slice(0, corte) +
      (numero.length > corte ? "-" + numero.slice(corte) : "");
  }

  form.telefone.addEventListener("input", (e) => {
    const campo = e.target;
    const posicao = campo.selectionStart;
    const noFim = posicao === campo.value.length;
    const antes = campo.value.slice(0, posicao).replace(/\D/g, "").length;
    campo.value = mascarar(campo.value);
    if (noFim) return;
    // Mantém o cursor no lugar quando a pessoa corrige um número no meio
    let i = 0;
    for (let n = 0; i < campo.value.length && n < antes; i++) if (/\d/.test(campo.value[i])) n++;
    campo.setSelectionRange(i, i);
  });

  form.querySelectorAll("input").forEach((input) => {
    input.addEventListener("blur", () => { if (input.value) validar(input); });
    input.addEventListener("input", () => { if (input.getAttribute("aria-invalid") === "true") validar(input); });
  });

  /* Envio */
  function mostrarErro(mensagem) {
    status.textContent = mensagem;
    status.hidden = false;
    status.scrollIntoView({ block: "nearest" });
  }

  function estadoEnvio(ativo) {
    enviando = ativo;
    botao.disabled = ativo;
    botao.setAttribute("aria-busy", String(ativo));
    botao.textContent = ativo ? "ENVIANDO SUA INSCRIÇÃO..." : textoBotao;
    form.querySelectorAll("input").forEach((i) => { i.readOnly = ativo; });
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (enviando) return;
    status.hidden = true;

    const invalidos = [...form.querySelectorAll("input")].filter((i) => !validar(i));
    if (invalidos.length) { invalidos[0].focus(); return; }

    if (!configurada(CONFIG.endpointInscricao)) {
      mostrarErro("Inscrição não enviada: o endpoint ainda não foi configurado. Nenhum dado foi salvo.");
      return;
    }

    const payload = {
      name: form.nome.value.trim(),
      email: form.email.value.trim().toLowerCase(),
      phone: normalizarTelefone(form.telefone.value),
      source_id: CONFIG.fonteId,
      ...utms,
      ...(linkId && { attribution_link_id: linkId }),
      ...(anonimoId && { anonymous_id: anonimoId }),
      aula_id: CONFIG.aulaId,
      aula_nome: CONFIG.aulaNome,
      inscrito_em: new Date().toISOString(),
      url_origem: location.href
    };

    estadoEnvio(true);
    const controle = new AbortController();
    const limite = setTimeout(() => controle.abort(), 15000);
    try {
      const resposta = await fetch(CONFIG.endpointInscricao, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: CONFIG.chavePublica },
        body: JSON.stringify(payload),
        signal: controle.signal
      });
      if (!resposta.ok) throw new Error("HTTP " + resposta.status);
      // Respeita um { "success": false } ou { "ok": false } devolvido com status 200
      const corpo = await resposta.json().catch(() => null);
      if (corpo && (corpo.success === false || corpo.ok === false)) throw new Error("recusado");
      concluir();
    } catch (erro) {
      estadoEnvio(false);
      mostrarErro("Não foi possível concluir sua inscrição. Seus dados continuam preenchidos. Verifique a conexão e tente novamente.");
    } finally {
      clearTimeout(limite);
    }
  });

  function concluir() {
    // Conversão no Meta: só depois de o lead ser salvo
    if (typeof window.fbq === "function") window.fbq("track", "Lead", { content_name: CONFIG.aulaNome });
    const temGrupo = configurada(CONFIG.grupoWhatsApp);
    form.hidden = true;
    $("#aviso-config").hidden = temGrupo;
    $("#popup-titulo").textContent = "Inscrição recebida!";
    $("#popup-texto").hidden = true;
    $("#sucesso-texto").textContent = temGrupo
      ? "Estamos abrindo o grupo de WhatsApp. Se ele não abrir, toque no botão abaixo."
      : "Seus dados foram enviados. O link do grupo ainda não foi configurado.";
    const link = $("#link-grupo");
    link.hidden = !temGrupo;
    $("#sucesso").hidden = false;
    $("#sucesso").focus();
    if (temGrupo) {
      link.href = CONFIG.grupoWhatsApp;
      setTimeout(() => location.assign(CONFIG.grupoWhatsApp), 1200);
    }
  }
})();
