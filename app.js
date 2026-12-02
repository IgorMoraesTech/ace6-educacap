"use strict";
(function () {
  const state = { avisos: [], busca: "", categoria: "Todas", somenteSalvos: false };
  const $ = (id) => document.getElementById(id);
  const STORAGE = "educacap-favoritos-v1";
  function recuperarSalvos() {
    try { const valor = JSON.parse(localStorage.getItem(STORAGE) || "[]"); return new Set(Array.isArray(valor) ? valor.filter(v => typeof v === "string") : []); }
    catch (_) { return new Set(); }
  }
  const salvos = recuperarSalvos();
  function gravarSalvos() {
    try { localStorage.setItem(STORAGE, JSON.stringify([...salvos])); }
    catch (_) { /* Navegação privada ou armazenamento desabilitado: app continua funcionando. */ }
  }
  function normalizar(valor) {
    return String(valor || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  }
  function dataLegivel(data) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(data))) return "Data não informada";
    const [a, m, d] = data.split("-");
    return d + "/" + m + "/" + a;
  }
  function hojeISO() {
    const d = new Date();
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
  }
  function elemento(tag, classe, texto) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto !== undefined) e.textContent = String(texto);
    return e;
  }
  function abrirDetalhes(aviso) {
    $("detalheCategoria").textContent = aviso.categoria + (aviso.exemplo ? " · EXEMPLO" : "");
    $("detalheTitulo").textContent = aviso.titulo;
    $("detalheData").textContent = "Publicado em " + dataLegivel(aviso.dataPublicacao) +
      (aviso.dataEvento ? " · Data na agenda: " + dataLegivel(aviso.dataEvento) : "");
    $("detalheTexto").textContent = aviso.texto;
    $("detalheFonte").textContent = "Fonte: " + (aviso.fonte || "Não informada");
    const dialog = $("detalhe");
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  }
  function cartaoAviso(aviso) {
    const card = elemento("article", "notice-card");
    const top = elemento("div", "notice-top");
    top.append(elemento("span", "tag" + (aviso.exemplo ? " example-tag" : ""), aviso.categoria + (aviso.exemplo ? " · EXEMPLO" : "")));
    top.append(elemento("span", "notice-date", dataLegivel(aviso.dataPublicacao)));
    card.append(top, elemento("h3", "", aviso.titulo), elemento("p", "", aviso.resumo));
    const actions = elemento("div", "notice-actions");
    const ler = elemento("button", "read-button", "Ler comunicado →");
    ler.type = "button";
    ler.setAttribute("aria-label", "Ler " + aviso.titulo);
    ler.addEventListener("click", () => abrirDetalhes(aviso));
    const salvar = elemento("button", "save-button", salvos.has(aviso.id) ? "★ Salvo" : "☆ Salvar");
    salvar.type = "button";
    salvar.setAttribute("aria-pressed", salvos.has(aviso.id) ? "true" : "false");
    salvar.setAttribute("aria-label", (salvos.has(aviso.id) ? "Remover dos salvos: " : "Salvar: ") + aviso.titulo);
    salvar.addEventListener("click", () => {
      if (salvos.has(aviso.id)) salvos.delete(aviso.id); else salvos.add(aviso.id);
      gravarSalvos();
      renderizar();
    });
    actions.append(ler, salvar);
    card.append(actions);
    return card;
  }
  function renderizarAgenda() {
    const lista = $("listaEventos");
    lista.replaceChildren();
    const proximos = state.avisos
      .filter(a => a.dataEvento && a.dataEvento >= hojeISO())
      .sort((a, b) => a.dataEvento.localeCompare(b.dataEvento))
      .slice(0, 5);
    $("totalEventos").textContent = String(proximos.length);
    if (!proximos.length) {
      lista.append(elemento("p", "side-description", "Nenhum evento futuro cadastrado."));
      return;
    }
    for (const aviso of proximos) {
      const evento = elemento("div", "event");
      const bloco = elemento("div", "event-date");
      const pedacos = aviso.dataEvento.split("-");
      bloco.append(elemento("strong", "", pedacos[2]), elemento("span", "", new Date(Number(pedacos[0]), Number(pedacos[1]) - 1, Number(pedacos[2])).toLocaleDateString("pt-BR", { month: "short" }).replace(".", "")));
      const rotulo = elemento("div", "");
      rotulo.append(elemento("div", "event-title", aviso.titulo), elemento("div", "event-label", aviso.exemplo ? "Data fictícia · demonstração" : aviso.categoria));
      evento.append(bloco, rotulo);
      lista.append(evento);
    }
  }
  function renderizar() {
    const lista = $("listaAvisos");
    lista.replaceChildren();
    const filtro = normalizar(state.busca.trim());
    const selecionados = state.avisos
      .filter(a => state.categoria === "Todas" || a.categoria === state.categoria)
      .filter(a => !state.somenteSalvos || salvos.has(a.id))
      .filter(a => normalizar([a.titulo, a.resumo, a.texto, a.categoria].join(" ")).includes(filtro))
      .sort((a, b) => b.dataPublicacao.localeCompare(a.dataPublicacao) || a.titulo.localeCompare(b.titulo, "pt-BR"));
    $("resultadoContagem").textContent = selecionados.length + (selecionados.length === 1 ? " resultado" : " resultados");
    $("totalAvisos").textContent = String(state.avisos.length);
    if (selecionados.length === 0) {
      lista.append(elemento("div", "status", "Nenhum comunicado corresponde aos filtros. Tente limpar a busca."));
    } else {
      for (const aviso of selecionados) lista.append(cartaoAviso(aviso));
    }
    renderizarAgenda();
  }
  async function carregar() {
    try {
      const resposta = await fetch("./data/avisos.json", { cache: "no-store" });
      if (!resposta.ok) throw new Error("Falha HTTP " + resposta.status);
      const dados = await resposta.json();
      if (!Array.isArray(dados)) throw new Error("Formato de dados inválido");
      state.avisos = dados.filter(a => a && typeof a.id === "string" && typeof a.titulo === "string" && typeof a.categoria === "string" && typeof a.dataPublicacao === "string");
      $("status").textContent = "";
      renderizar();
    } catch (erro) {
      $("status").textContent = "Não foi possível carregar os avisos. Verifique a conexão e tente novamente. O modo offline funciona depois da primeira visita com internet.";
      $("totalAvisos").textContent = "0";
      $("totalEventos").textContent = "0";
    }
  }
  $("busca").addEventListener("input", e => { state.busca = e.target.value; renderizar(); });
  $("categoria").addEventListener("change", e => { state.categoria = e.target.value; renderizar(); });
  $("somenteFavoritos").addEventListener("change", e => { state.somenteSalvos = e.target.checked; renderizar(); });
  $("limparFiltros").addEventListener("click", () => {
    $("busca").value = ""; $("categoria").value = "Todas"; $("somenteFavoritos").checked = false;
    state.busca = ""; state.categoria = "Todas"; state.somenteSalvos = false;
    renderizar();
  });
  $("fecharDetalhe").addEventListener("click", () => {
    const dlg = $("detalhe");
    if (typeof dlg.close === "function") dlg.close(); else dlg.removeAttribute("open");
  });
  $("detalhe").addEventListener("click", e => { if (e.target === $("detalhe")) $("fecharDetalhe").click(); });
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
  }
  carregar();
})();
