/*
 * Barra fixa de compra no celular (Chumbada Oficial, dez/2026).
 * Fonte unica: E:\Claude\ux-shared\sticky-buy.js (copiar igual nos catalogos).
 *
 * Mostra, em telas <= 768px, uma barra no rodape com preco (ou nome do produto),
 * quantidade e "Adicionar" sempre que o botao principal de adicionar esta fora
 * da tela. A barra nao tem logica propria: os botoes dela clicam nos botoes da
 * pagina, entao quantidade, preco e o item enviado para a Minha Selecao sao
 * sempre os mesmos do bloco principal.
 *
 * Uso: StickyBuy.attach({
 *   anchor,           // elemento do bloco principal (quando visivel, a barra some)
 *   add,              // botao principal "Adicionar"
 *   dec, inc,         // botoes - e + da pagina (opcionais)
 *   qty,              // () => texto da quantidade atual (opcional)
 *   price,            // () => texto do preco atual (opcional)
 *   oldPrice,         // () => texto do preco antigo riscado (opcional)
 *   title,            // () => texto mostrado quando nao ha preco (opcional)
 *   watch,            // elemento observado para atualizar a barra (padrao: anchor.parentNode)
 *   dark,             // true = barra escura (sites com fundo escuro)
 * })
 */
(function () {
  if (window.StickyBuy) return;
  var bar = null, io = null, mo = null, opts = null, visible = false, timer = null;

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function txt(fn) {
    try { var v = fn ? fn() : ''; return v == null ? '' : String(v).trim(); } catch (e) { return ''; }
  }
  function setVisible(v) {
    visible = v;
    if (!bar) return;
    bar.classList.toggle('is-visible', v);
    bar.setAttribute('aria-hidden', v ? 'false' : 'true');
    bar.querySelectorAll('button').forEach(function (b) { b.tabIndex = v ? 0 : -1; });
    document.body.classList.toggle('sticky-buy-on', v && window.matchMedia('(max-width: 768px)').matches);
  }
  function refresh() {
    if (!bar || !opts) return;
    if (!opts.anchor.isConnected) { detach(); return; }
    var p = txt(opts.price), o = txt(opts.oldPrice), t = txt(opts.title);
    var info = bar.querySelector('.sb-info');
    var html = p
      ? (o && o !== p ? '<span class="sb-old">' + esc(o) + '</span>' : '') + '<strong>' + esc(p) + '</strong>'
      : '<strong class="sb-title">' + esc(t) + '</strong>';
    if (info.innerHTML !== html) info.innerHTML = html;
    var q = bar.querySelector('.sb-qty-val');
    if (q) q.textContent = txt(opts.qty) || '1';
    var a = bar.querySelector('.sb-add');
    a.disabled = !!opts.add.disabled;
  }
  function esc(s) {
    return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }
  function detach() {
    if (io) io.disconnect();
    if (mo) mo.disconnect();
    if (timer) clearInterval(timer);
    if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
    io = mo = bar = opts = timer = null;
    document.body.classList.remove('sticky-buy-on');
  }
  function attach(o) {
    detach();
    if (!o || !o.anchor || !o.add) return;
    opts = o;
    bar = el('div', 'sb-bar' + (o.dark ? ' sb-dark' : ''));
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Adicionar produto');
    bar.appendChild(el('div', 'sb-info'));
    if (o.dec && o.inc) {
      var st = el('div', 'sb-qty');
      var d = el('button', null, '−'); d.type = 'button'; d.setAttribute('aria-label', 'Diminuir quantidade');
      var v = el('span', 'sb-qty-val', '1');
      var i = el('button', null, '+'); i.type = 'button'; i.setAttribute('aria-label', 'Aumentar quantidade');
      d.addEventListener('click', function () { o.dec.click(); setTimeout(refresh, 0); });
      i.addEventListener('click', function () { o.inc.click(); setTimeout(refresh, 0); });
      st.appendChild(d); st.appendChild(v); st.appendChild(i);
      bar.appendChild(st);
    }
    var add = el('button', 'sb-add', 'Adicionar'); add.type = 'button';
    add.addEventListener('click', function () { o.add.click(); setTimeout(refresh, 0); });
    bar.appendChild(add);
    document.body.appendChild(bar);
    setVisible(false);
    refresh();
    io = new IntersectionObserver(function (entries) { refresh(); setVisible(!entries[0].isIntersecting); });
    io.observe(o.anchor);
    var w = o.watch || o.anchor.parentNode;
    if (w && window.MutationObserver) {
      mo = new MutationObserver(function () { refresh(); });
      mo.observe(w, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['disabled', 'class'] });
    }
    // rede de seguranca para paginas que trocam o bloco inteiro (rota nova, re-render)
    timer = setInterval(function () { if (!opts || !opts.anchor.isConnected) detach(); }, 1000);
  }
  window.StickyBuy = { attach: attach, detach: detach, refresh: refresh };
})();
