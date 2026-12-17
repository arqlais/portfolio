/* ao recarregar, volta exatamente de onde a pessoa parou */
try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (_) {}
const chaveRolagem = 'rolagem:' + location.pathname;
window.addEventListener('pagehide', () => { try { sessionStorage.setItem(chaveRolagem, String(window.scrollY)); } catch (_) {} });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { try { sessionStorage.setItem(chaveRolagem, String(window.scrollY)); } catch (_) {} } });
let tRol; window.addEventListener('scroll', () => { clearTimeout(tRol); tRol = setTimeout(() => { try { sessionStorage.setItem(chaveRolagem, String(window.scrollY)); } catch (_) {} }, 200); }, { passive: true });
window.addEventListener('load', () => {
  let y = 0; try { y = parseInt(sessionStorage.getItem(chaveRolagem) || '0', 10); } catch (_) {}
  if (y > 0 && !location.hash) { window.scrollTo(0, y); setTimeout(() => window.scrollTo(0, y), 250); }
});
document.addEventListener('DOMContentLoaded', () => {
  /* ---------- Troca de página suave (quando o navegador não faz sozinho) ---------- */
  const nativo = 'onpagereveal' in window;
  if (!nativo) {
    document.body.classList.add('pg-entra');
    document.addEventListener('click', (e) => {
      const a = e.target.closest && e.target.closest('a[href]');
      if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || (url.pathname === location.pathname && url.hash)) return;
      if (/^(mailto|tel):/.test(a.getAttribute('href'))) return;
      e.preventDefault();
      document.body.classList.add('pg-sai');
      setTimeout(() => { location.href = a.href; }, 200);
    });
    window.addEventListener('pageshow', (ev) => { if (ev.persisted) document.body.classList.remove('pg-sai'); });
  }

  /* ---------- Proteção: sem zoom, sem menu de salvar imagem, sem copiar ---------- */
  const bloquear = (e) => e.preventDefault();
  ['gesturestart', 'gesturechange', 'gestureend'].forEach((ev) => document.addEventListener(ev, bloquear, { passive: false }));
  document.addEventListener('touchmove', (e) => { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
  let ultimoToque = 0;
  document.addEventListener('touchend', (e) => { const agora = Date.now(); if (agora - ultimoToque < 300) e.preventDefault(); ultimoToque = agora; }, { passive: false });
  document.addEventListener('contextmenu', (e) => { if (!e.target.closest('input, textarea')) e.preventDefault(); });
  document.addEventListener('dragstart', (e) => { if (e.target.tagName === 'IMG') e.preventDefault(); });
  ['copy', 'cut'].forEach((ev) => document.addEventListener(ev, (e) => { if (!e.target.closest || !e.target.closest('input, textarea')) e.preventDefault(); }));
  document.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && ['s', 'c', 'u', 'p'].includes(e.key.toLowerCase())) e.preventDefault(); });

  const $$ = (sel, raiz = document) => Array.from(raiz.querySelectorAll(sel));
  const travar = (sim) => { document.documentElement.style.overflow = sim ? 'hidden' : ''; };

  /* ---------- Topo ao rolar ---------- */
  const topo = document.querySelector('.top');
  const guia = document.querySelector('.guide');
  const aoRolar = () => {
    if (topo) topo.classList.toggle('scrolled', window.scrollY > 10);
    if (guia) guia.classList.toggle('stuck', guia.getBoundingClientRect().top <= (topo ? topo.offsetHeight : 0) + 1);
  };
  aoRolar();
  window.addEventListener('scroll', aoRolar, { passive: true });

  /* ---------- Aparecer ao rolar ---------- */
  const revela = new IntersectionObserver((itens) => {
    itens.forEach((i) => { if (i.isIntersecting) { i.target.classList.add('in'); revela.unobserve(i.target); } });
  }, { threshold: 0.08 });
  $$('.reveal').forEach((el) => revela.observe(el));

  /* ---------- Guia: marca a seção em que a pessoa está ---------- */
  if (guia) {
    const links = $$('a[href^="#"]', guia);
    const linha = guia.querySelector('.guide-row');
    const secoes = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
    const marcar = (id) => {
      links.forEach((a) => {
        const on = a.getAttribute('href') === '#' + id;
        a.classList.toggle('on', on);
        if (on && linha) linha.scrollTo({ left: a.offsetLeft - 20, behavior: 'smooth' });
      });
    };
    const obs = new IntersectionObserver((itens) => {
      itens.forEach((i) => { if (i.isIntersecting) marcar(i.target.id); });
    }, { rootMargin: '-35% 0px -60% 0px' });
    secoes.forEach((s) => obs.observe(s));
  }

  /* ---------- Setas dos trilhos (computador) ---------- */
  $$('[data-trilho-ir]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const trilho = btn.closest('.rail-foot').previousElementSibling;
      const card = trilho.querySelector('.card');
      const passo = card ? card.getBoundingClientRect().width + 10 : trilho.clientWidth;
      trilho.scrollBy({ left: passo * parseInt(btn.dataset.trilhoIr, 10), behavior: 'smooth' });
    });
  });

  /* ---------- Ficha do projeto ---------- */
  const pj = document.querySelector('.pj');
  if (pj) {
    const palco = pj.querySelector('.pj-stage');
    const miniaturas = pj.querySelector('.pj-thumbs');
    const titulo = pj.querySelector('.pj-title');
    const contador = pj.querySelector('.pj-n');
    const legenda = pj.querySelector('.pj-cap');
    const meta = pj.querySelector('.pj-meta');
    let imagens = [], atual = 0;

    const marcar = (n) => {
      atual = n;
      contador.textContent = `${n + 1} de ${imagens.length}`;
      legenda.textContent = imagens[n] ? imagens[n].alt : '';
      $$('button', miniaturas).forEach((b, i) => b.classList.toggle('on', i === n));
      const mini = miniaturas.children[n];
      if (mini) miniaturas.scrollTo({ left: mini.offsetLeft - miniaturas.clientWidth / 2 + 28, behavior: 'smooth' });
    };
    const ir = (n) => {
      const slide = palco.children[n];
      if (slide) palco.scrollTo({ left: slide.offsetLeft - palco.offsetLeft - 16 + (window.innerWidth >= 760 ? -16 : 0), behavior: 'smooth' });
      marcar(n);
    };
    palco.addEventListener('scroll', () => {
      const n = Math.round(palco.scrollLeft / (palco.children[0] ? palco.children[0].offsetWidth + 10 : 1));
      if (n !== atual && n >= 0 && n < imagens.length) marcar(n);
    }, { passive: true });

    const abrir = (card) => {
      const tpl = card.querySelector('template').content;
      const info = tpl.querySelector('.pj-info');
      imagens = $$('img', tpl).map((i) => ({ src: i.dataset.src, alt: i.alt }));
      titulo.textContent = info.dataset.nome;
      meta.innerHTML = info.innerHTML;
      palco.innerHTML = imagens.map((im, i) => `<div class="pj-slide"><span class="wm-box"><img src="${im.src}" alt="${im.alt}" ${i > 1 ? 'loading="lazy"' : ''}><i class="wm">lais3d.com.br · @lais_3d</i></span></div>`).join('');
      miniaturas.innerHTML = imagens.length > 1 ? imagens.map((im, i) => `<button aria-label="imagem ${i + 1}"><img src="${im.src}" alt="" loading="lazy"></button>`).join('') : '';
      miniaturas.hidden = imagens.length < 2;
      $$('button', miniaturas).forEach((b, i) => b.addEventListener('click', () => ir(i)));
      $$('.pj-slide', palco).forEach((s, i) => s.addEventListener('click', () => abrirZoom(imagens.map((x) => x.src), imagens.map((x) => x.alt), i)));
      pj.hidden = false;
      pj.scrollTop = 0;
      palco.scrollLeft = 0;
      travar(true);
      marcar(0);
      history.pushState({ pj: 1 }, '');
    };
    const fechar = (voltar = true) => {
      if (pj.hidden) return;
      pj.hidden = true;
      travar(false);
      if (voltar && history.state && history.state.pj) history.back();
    };
    pj.querySelector('.pj-close').addEventListener('click', () => fechar());
    window.addEventListener('popstate', () => fechar(false));
    $$('[data-projeto]').forEach((card) => {
      card.addEventListener('click', () => abrir(card));
      card.addEventListener('keydown', (e) => { if (e.key === 'Enter') abrir(card); });
    });
    document.addEventListener('keydown', (e) => {
      if (pj.hidden || document.querySelector('.lightbox.open')) return;
      if (e.key === 'Escape') fechar();
      if (e.key === 'ArrowRight') ir(Math.min(imagens.length - 1, atual + 1));
      if (e.key === 'ArrowLeft') ir(Math.max(0, atual - 1));
    });
  }

  /* ---------- Ampliar imagem (book, comparações, recentes e zoom da ficha) ---------- */
  const lb = document.querySelector('.lightbox');
  let abrirZoom = () => {};
  if (lb) {
    const lbImg = lb.querySelector('img');
    const lbCap = lb.querySelector('.lb-cap');
    const navs = $$('.lb-nav', lb);
    let fontes = [], textos = [], pos = 0;
    const mostrar = () => { lbImg.src = fontes[pos]; lbCap.textContent = textos[pos] || ''; };
    abrirZoom = (srcs, caps, i) => {
      fontes = srcs; textos = caps; pos = i || 0;
      navs.forEach((n) => { n.style.display = fontes.length > 1 ? '' : 'none'; });
      mostrar();
      lb.classList.add('open');
      travar(true);
    };
    const fechar = () => { lb.classList.remove('open'); if (!pj || pj.hidden) travar(false); };
    const passo = (d) => { if (fontes.length < 2) return; pos = (pos + d + fontes.length) % fontes.length; mostrar(); };
    $$('[data-lb]').forEach((el) => {
      el.addEventListener('click', () => {
        const grupo = $$(`[data-lb="${el.dataset.lb}"]`);
        const src = (x) => x.dataset.src || (x.querySelector('img') || x).currentSrc || (x.querySelector('img') || x).src;
        abrirZoom(grupo.map(src), grupo.map((x) => x.dataset.caption || ''), grupo.indexOf(el));
      });
    });
    lb.querySelector('.lb-close').addEventListener('click', fechar);
    lb.querySelector('.lb-prev').addEventListener('click', () => passo(-1));
    lb.querySelector('.lb-next').addEventListener('click', () => passo(1));
    lb.addEventListener('click', (e) => { if (e.target === lb) fechar(); });
    document.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') fechar();
      if (e.key === 'ArrowRight') passo(1);
      if (e.key === 'ArrowLeft') passo(-1);
    });
    let x0 = null;
    lb.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) passo(dx < 0 ? 1 : -1);
      x0 = null;
    });
  }

  /* ---------- Índice do início: arquiteto ou estudante (troca suave) ---------- */
  const listas = $$('[data-idx-list]');
  const palcoIdx = listas[0] && listas[0].parentElement;
  let trocando = false;
  $$('[data-idx]').forEach((b) => b.addEventListener('click', () => {
    if (trocando || b.classList.contains('on')) return;
    trocando = true;
    $$('[data-idx]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
    const sw = b.closest('.switch'); if (sw) sw.classList.toggle('is-est', b.dataset.idx === 'est');
    const atual = listas.find((l) => !l.hidden);
    const prox = listas.find((l) => l.dataset.idxList === b.dataset.idx);
    const dir = b.dataset.idx === 'est' ? 1 : -1;
    palcoIdx.classList.add('anima'); palcoIdx.style.height = palcoIdx.offsetHeight + 'px';
    atual.style.setProperty('--dir', dir);
    atual.classList.add('idx-sai');
    setTimeout(() => {
      atual.hidden = true; atual.classList.remove('idx-sai');
      prox.style.setProperty('--dir', dir);
      prox.hidden = false; prox.classList.remove('idx-entra'); void prox.offsetWidth; prox.classList.add('idx-entra');
      const alvo = palcoIdx.scrollHeight;
      requestAnimationFrame(() => { palcoIdx.style.height = alvo + 'px'; });
      setTimeout(() => { palcoIdx.style.height = ''; palcoIdx.classList.remove('anima'); trocando = false; }, 480);
    }, 220);
  }));

  /* ---------- Contador dos números ---------- */
  const conta = new IntersectionObserver((itens) => {
    itens.forEach((i) => {
      if (!i.isIntersecting) return;
      const el = i.target; conta.unobserve(el);
      const alvo = parseInt(el.dataset.count, 10) || 0; const suf = el.dataset.suffix || '';
      const t0 = performance.now();
      const passo = (t) => {
        const p = Math.min(1, (t - t0) / 1600);
        el.innerHTML = `${Math.round(alvo * (1 - Math.pow(1 - p, 3)))}<span>${suf}</span>`;
        if (p < 1) requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    });
  }, { threshold: 0.4 });
  $$('.num[data-count]').forEach((el) => conta.observe(el));

  /* ---------- Avaliações (aprovadas na planê) ---------- */
  const avBox = document.querySelector('[data-avaliacoes]');
  if (avBox) {
    const URL_SUPA = 'https://lbggvjebkhdcybpkxzxs.supabase.co/rest/v1/rpc/avaliacoes_portfolio';
    const CHAVE = 'sb_publishable_uqo6nAVMS7iZsidCPNQRhg_YA9RNaYA';
    const esc = (t) => String(t || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    fetch(URL_SUPA, { method: 'POST', headers: { apikey: CHAVE, Authorization: 'Bearer ' + CHAVE, 'Content-Type': 'application/json' }, body: '{}' })
      .then((r) => (r.ok ? r.json() : []))
      .then((lista) => {
        if (!Array.isArray(lista) || !lista.length) return;
        const estrela = '<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/></svg>';
        avBox.querySelector('[data-avals-lista]').innerHTML = lista.map((a) => `
          <figure class="aval">
            <div class="aval-stars" aria-label="${a.estrelas} de 5">${estrela.repeat(Math.max(1, Math.min(5, a.estrelas || 5)))}</div>
            <blockquote>${esc(a.texto)}</blockquote>
            <figcaption><b>${esc(a.nome)}</b>${a.papel ? ' · ' + esc(a.papel) : ''}${a.servico ? '<span>' + esc(a.servico) + '</span>' : ''}</figcaption>
          </figure>`).join('');
        avBox.hidden = false;
      })
      .catch(() => {});
  }

  /* ---------- Ano atual ---------- */
  const ano = document.querySelector('.js-year');
  if (ano) ano.textContent = new Date().getFullYear();

  /* ---------- Arrastar para comparar (print × IA) ---------- */
  $$('[data-cmp]').forEach((cmp) => {
    const over = cmp.querySelector('.over');
    const handle = cmp.querySelector('.handle');
    const setPos = (x) => {
      const r = cmp.getBoundingClientRect();
      const pct = Math.max(2, Math.min(98, ((x - r.left) / r.width) * 100));
      over.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
      handle.style.left = pct + '%';
      cmp.classList.add('touched');
    };
    /* toque: só arrasta quando o dedo anda mais para o lado; para cima/baixo a página rola normal */
    let x0 = 0, y0 = 0, modo = '';
    cmp.addEventListener('touchstart', (e) => { const t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; modo = ''; }, { passive: true });
    cmp.addEventListener('touchmove', (e) => {
      const t = e.touches[0];
      if (!modo) { const dx = Math.abs(t.clientX - x0), dy = Math.abs(t.clientY - y0); if (dx < 4 && dy < 4) return; modo = dx > dy ? 'x' : 'y'; }
      if (modo === 'x') { e.preventDefault(); e.stopPropagation(); setPos(t.clientX); }
    }, { passive: false });
    cmp.addEventListener('touchend', (e) => { if (!modo) setPos(x0); modo = ''; });
    /* mouse */
    let arrastando = false;
    cmp.addEventListener('mousedown', (e) => { arrastando = true; setPos(e.clientX); e.preventDefault(); });
    window.addEventListener('mousemove', (e) => { if (arrastando) setPos(e.clientX); });
    window.addEventListener('mouseup', () => { arrastando = false; });
  });
});
