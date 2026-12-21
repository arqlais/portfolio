/* ao recarregar, volta exatamente de onde a pessoa parou */
try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (_) {}
const chaveRolagem = 'rolagem:' + location.pathname;
window.addEventListener('pagehide', () => { try { sessionStorage.setItem(chaveRolagem, String(window.scrollY)); } catch (_) {} });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { try { sessionStorage.setItem(chaveRolagem, String(window.scrollY)); } catch (_) {} } });
let tRol; window.addEventListener('scroll', () => { clearTimeout(tRol); tRol = setTimeout(() => { try { sessionStorage.setItem(chaveRolagem, String(window.scrollY)); } catch (_) {} }, 200); }, { passive: true });
window.addEventListener('load', () => {
  // só volta pra onde estava ao recarregar ou ao voltar pelo navegador; entrando por um link, abre no topo
  let tipo = 'navigate'; try { tipo = (performance.getEntriesByType('navigation')[0] || {}).type || 'navigate'; } catch (_) {}
  if (tipo !== 'reload' && tipo !== 'back_forward') return;
  let y = 0; try { y = parseInt(sessionStorage.getItem(chaveRolagem) || '0', 10); } catch (_) {}
  if (y > 0 && !location.hash) { window.scrollTo(0, y); setTimeout(() => window.scrollTo(0, y), 250); }
});
document.addEventListener('DOMContentLoaded', () => {
  /* ---------- Início: texto com a mesma largura da linha de ícones ---------- */
  const roles = document.querySelector('.intro-roles'), itxt = document.querySelector('.intro-txt');
  if (roles && itxt) {
    const casa = () => { const r = roles.getBoundingClientRect(); itxt.style.setProperty('--linha', Math.round(r.width) + 'px'); };
    casa(); window.addEventListener('resize', casa); if (document.fonts) document.fonts.ready.then(casa);
  }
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
  document.addEventListener('contextmenu', (e) => { if (e.target.closest && e.target.closest('img, picture, .card-img, .cmp, .acv-img, .plan, .pj-slide, .lightbox, .hero-art, .intro-photo')) e.preventDefault(); });
  document.addEventListener('dragstart', (e) => { if (e.target.tagName === 'IMG') e.preventDefault(); });
  document.addEventListener('dragstart', (e) => { if (e.target.tagName === 'IMG') e.preventDefault(); });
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
      const passo = card ? card.getBoundingClientRect().width + (parseFloat(getComputedStyle(trilho).columnGap) || 10) : trilho.clientWidth;
      trilho.scrollBy({ left: passo * parseInt(btn.dataset.trilhoIr, 10), behavior: 'smooth' });
    });
  });

  /* ---------- Trilhos: dedo, mouse ou rodinha; bordas esmaecidas; mapas passam sozinhos ---------- */
  $$('.rail').forEach((trilho) => {
    const redondo = trilho.classList.contains('round');
    const pe = trilho.nextElementSibling;
    if (pe && pe.classList.contains('rail-foot')) pe.classList.add('auto');
    if (!trilho.querySelector('.card')) return;
    $$('img', trilho).forEach((im) => { im.draggable = false; });
    const cards = () => $$('.card', trilho);
    const centro = redondo || (!!trilho.closest('#slides') && !trilho.classList.contains('doc'));
    const pad = () => parseFloat(getComputedStyle(trilho).paddingLeft) || 0;
    const alvo = (c) => {
      const tr = trilho.getBoundingClientRect(), cr = c.getBoundingClientRect();
      return trilho.scrollLeft + (cr.left - tr.left) - (centro ? (tr.width - cr.width) / 2 : pad());
    };
    const perto = () => {
      let m = null, dm = Infinity;
      cards().forEach((c) => { const d = Math.abs(alvo(c) - trilho.scrollLeft); if (d < dm) { dm = d; m = c; } });
      return m;
    };
    const ir = (c) => { if (c) trilho.scrollTo({ left: Math.max(0, alvo(c)), behavior: 'smooth' }); };
    const vizinho = (c, d) => (d > 0 ? c.nextElementSibling : c.previousElementSibling);

    /* bordas: esmaece só o lado que ainda tem conteúdo */
    const bordas = () => {
      const max = trilho.scrollWidth - trilho.clientWidth;
      trilho.classList.toggle('mais-esq', trilho.scrollLeft > 4);
      trilho.classList.toggle('mais-dir', trilho.scrollLeft < max - 4);
      /* setinhas: aparecem quando tem mais cartão pro lado, e apagam na ponta */
      if (pe && pe.classList.contains('rail-foot') && !redondo) {
        pe.classList.toggle('tem-mais', max > 4);
        const [ant, prox] = pe.querySelectorAll('.rail-btn');
        if (ant) ant.disabled = trilho.scrollLeft <= 4;
        if (prox) prox.disabled = trilho.scrollLeft >= max - 4;
      }
    };

    /* mapas: o do centro sobe; os outros descem. Sem cópias: o primeiro vai pro fim sem ninguém ver */
    const passo = () => {
      const c = cards()[0];
      return c ? c.getBoundingClientRect().width + (parseFloat(getComputedStyle(trilho).columnGap) || 0) : 0;
    };
    const equilibrar = () => {
      return;
      const lista = cards(), ativo = trilho.querySelector('.card.on') || perto();
      const i = lista.indexOf(ativo), meio = Math.floor(lista.length / 2);
      const prev = trilho.style.scrollBehavior;
      trilho.style.scrollBehavior = 'auto';
      for (let k = i; k > meio; k--) { const p = passo(); trilho.appendChild(trilho.querySelector('.card')); trilho.scrollLeft -= p; }
      for (let k = i; k < meio; k++) { const p = passo(); trilho.insertBefore(cards()[cards().length - 1], trilho.querySelector('.card')); trilho.scrollLeft += p; }
      trilho.style.scrollBehavior = prev;
    };
    const acender = () => {};

    let parado = 0, tFim;
    const segurar = (ms) => { parado = Math.max(parado, Date.now() + ms); };
    trilho.addEventListener('scroll', () => {
      bordas();
      clearTimeout(tFim);
      tFim = setTimeout(() => { if (redondo) { acender(perto()); equilibrar(); } }, 140);
    }, { passive: true });
    /* mapas: uma segunda volta igual à primeira, pra girar sem fim e sem buraco */
    let volta = 0;
    if (redondo) {
      trilho.style.scrollBehavior = 'auto';
      const orig = cards();
      $$('img', trilho).forEach((im) => { im.loading = 'eager'; });
      orig.forEach((c) => {
        const k = c.cloneNode(true);
        k.setAttribute('aria-hidden', 'true');
        $$('a,button', k).forEach((a) => a.setAttribute('tabindex', '-1'));
        trilho.appendChild(k);
      });
      const medir = () => { const t = cards(); volta = t[orig.length].offsetLeft - t[0].offsetLeft; };
      medir();
      window.addEventListener('resize', medir);
    }
    bordas();
    window.addEventListener('resize', bordas);
    trilho.addEventListener('touchstart', () => segurar(redondo ? 2500 : 6000), { passive: true });

    /* rodinha do mouse: um cartão por vez */
    let tRoda = 0;
    trilho.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { segurar(6000); return; }
      const max = trilho.scrollWidth - trilho.clientWidth;
      if (max < 4) return;
      const d = e.deltaY;
      if (!redondo && ((d > 0 && trilho.scrollLeft >= max - 2) || (d < 0 && trilho.scrollLeft <= 2))) return;
      e.preventDefault();
      segurar(6000);
      if (Date.now() - tRoda < 450 || Math.abs(d) < 2) return;
      tRoda = Date.now();
      const atual = redondo ? (trilho.querySelector('.card.on') || perto()) : perto();
      const prox = vizinho(atual, d > 0 ? 1 : -1);
      if (redondo && prox) acender(null);
      ir(prox);
    }, { passive: false });

    /* arrastar com o mouse */
    let x0 = 0, s0 = 0, t0 = 0, pegando = false, moveu = false;
    trilho.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      pegando = true; moveu = false; x0 = e.clientX; s0 = trilho.scrollLeft; t0 = Date.now();
    });
    window.addEventListener('pointermove', (e) => {
      if (!pegando) return;
      const dx = e.clientX - x0;
      if (!moveu && Math.abs(dx) > 5) { moveu = true; trilho.classList.add('pegando'); if (redondo) acender(null); }
      if (moveu) trilho.scrollLeft = s0 - dx;
    });
    window.addEventListener('pointerup', (e) => {
      if (!pegando) return;
      pegando = false; segurar(6000);
      if (!moveu) return;
      trilho.classList.remove('pegando');
      const dx = e.clientX - x0, rapido = Math.abs(dx) / Math.max(1, Date.now() - t0) > 0.5;
      let c = perto();
      if (rapido) c = vizinho(c, dx < 0 ? 1 : -1) || c;
      ir(c);
    });
    trilho.addEventListener('click', (e) => { if (moveu) { e.preventDefault(); e.stopPropagation(); moveu = false; } }, true);

    /* só os mapas passam sozinhos: o do centro desce, desliza pro próximo, que sobe */
    if (!redondo) return;
    let visivel = false;
    new IntersectionObserver((v) => { visivel = v[0].isIntersecting; }, { threshold: 0.05 }).observe(trilho);
    let sobre = false, pos = trilho.scrollLeft, tAnt = 0, focado = null, ultimoFoco = null;
    trilho.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') sobre = true; });
    trilho.addEventListener('pointerleave', () => { sobre = false; });
    const quieto = false;
    const girar = (t) => {
      const dt = tAnt ? Math.min(64, t - tAnt) : 0;
      tAnt = t;
      if (volta > 0) {
        if (Math.abs(trilho.scrollLeft - pos) > 2) pos = trilho.scrollLeft;
        if (visivel && !quieto && !pegando && !document.hidden && Date.now() >= parado) pos += dt * 0.03;
        if (pos >= volta) pos -= volta;
        if (pos < 1 && Date.now() < parado) pos += volta;
        if (Math.abs(trilho.scrollLeft - pos) > 0.4) trilho.scrollLeft = pos;
        /* o mapa que chega no meio dá uma paradinha e um zoom */
        if (visivel && !pegando && !sobre) {
          const agora = Date.now();
          if (agora >= parado && focado) { focado.classList.remove('foco'); }
          const meio = trilho.getBoundingClientRect().left + trilho.clientWidth / 2;
          let perto = null, dm = Infinity;
          cards().forEach((c) => { const r = c.getBoundingClientRect(); const d = Math.abs(r.left + r.width / 2 - meio); if (d < dm) { dm = d; perto = c; } });
          if (perto && dm < 2 && perto !== ultimoFoco && agora >= parado) {
            ultimoFoco = perto; focado = perto; perto.classList.add('foco'); parado = agora + 1500;
          }
        }
      }
      requestAnimationFrame(girar);
    };
    requestAnimationFrame(girar);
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
      if (slide) palco.scrollTo({ left: slide.offsetLeft - palco.children[0].offsetLeft, behavior: 'smooth' });
      marcar(n);
    };
    palco.addEventListener('scroll', () => {
      const n = Math.round(palco.scrollLeft / (palco.children[0] ? palco.children[0].offsetWidth + 16 : 1));
      if (n !== atual && n >= 0 && n < imagens.length) marcar(n);
    }, { passive: true });

    const abrir = (card) => {
      const tpl = card.querySelector('template').content;
      const info = tpl.querySelector('.pj-info');
      imagens = $$('img', tpl).map((i) => ({ src: i.dataset.src, alt: i.alt, print: i.dataset.print || '' }));
      titulo.textContent = info.dataset.nome;
      meta.innerHTML = info.innerHTML;
      palco.innerHTML = imagens.map((im, i) => `<div class="pj-slide"><span class="wm-box"><img src="${im.src}" alt="${im.alt}" ${i > 1 ? 'loading="lazy"' : ''}><i class="wm">lais3d.com.br · @lais_3d</i>${im.print ? `<button type="button" class="pj-print" data-i="${i}"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 4v16M8 8l-4 4 4 4M16 8l4 4-4 4"/></svg>comparar com o print</button>` : ''}</span></div>`).join('');
      $$('.pj-print', palco).forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); const im = imagens[+b.dataset.i]; window.abrirCmpSrc && window.abrirCmpSrc(im.src, im.print, info.dataset.nome); }));
      miniaturas.innerHTML = imagens.length > 1 ? imagens.map((im, i) => `<button aria-label="imagem ${i + 1}"><img src="${im.src}" alt="" loading="lazy"></button>`).join('') : '';
      miniaturas.hidden = imagens.length < 2;
      $$('button', miniaturas).forEach((b, i) => b.addEventListener('click', () => ir(i)));
      pj.hidden = false;
      fundo && (fundo.hidden = false);
      pj.scrollTop = 0;
      palco.scrollLeft = 0;
      travar(true);
      marcar(0);
      history.pushState({ pj: 1 }, '');
    };
    const fechar = (voltar = true) => {
      if (pj.hidden) return;
      pj.hidden = true;
      fundo && (fundo.hidden = true);
      travar(false);
      if (voltar && history.state && history.state.pj) history.back();
    };
    pj.querySelector('.pj-close').addEventListener('click', () => fechar());
    const fundo = document.querySelector('.pj-fundo');
    if (fundo) fundo.addEventListener('click', () => fechar());
    window.addEventListener('popstate', () => fechar(false));
    $$('[data-projeto]').forEach((card) => {
      card.addEventListener('click', () => abrir(card));
      card.addEventListener('keydown', (e) => { if (e.key === 'Enter') abrir(card); });
    });
    document.addEventListener('keydown', (e) => {
      if (pj.hidden || document.querySelector('.lightbox.open') || document.querySelector('.cmpx')) return;
      if (e.key === 'Escape') fechar();
      if (e.key === 'ArrowRight') ir(Math.min(imagens.length - 1, atual + 1));
      if (e.key === 'ArrowLeft') ir(Math.max(0, atual - 1));
    });
  }


  /* ---------- Cartões de projeto: as fotos do projeto passam sozinhas na capa (esmaecendo) ---------- */
  $$('.rail:not(.fit):not(.round):not(.wide):not(.diag) [data-projeto], .rail.doc [data-projeto]').forEach((card, k) => {
    const tpl = card.querySelector('template');
    const box = card.querySelector('.card-img');
    const base = box && box.querySelector('img');
    if (!tpl || !base) return;
    const fotos = $$('img', tpl.content).map((i) => i.dataset.src).slice(0, 8);
    if (fotos.length < 2) return;
    const camada = document.createElement('img');
    camada.className = 'card-gira'; camada.alt = ''; camada.decoding = 'async'; camada.setAttribute('aria-hidden', 'true');
    box.insertBefore(camada, base.nextSibling);
    let n = 0, visivel = false, t = null;
    const passo = () => {
      if (!visivel || document.hidden) return;
      n = (n + 1) % fotos.length;
      const pre = new Image();
      pre.onload = () => {
        camada.src = fotos[n];
        camada.classList.add('on');
        setTimeout(() => { base.src = fotos[n]; camada.classList.toggle('on', false); }, 950);
      };
      pre.src = fotos[n];
    };
    /* já deixa a próxima foto carregada, pra troca não demorar */
    const preparar = () => { const i = new Image(); i.src = fotos[(n + 1) % fotos.length]; };
    const pos = Array.prototype.indexOf.call(card.parentElement.children, card) % 4;
    let tIni = null;
    new IntersectionObserver(([e]) => {
      visivel = e.isIntersecting;
      clearInterval(t); clearTimeout(tIni);
      if (visivel) { preparar(); tIni = setTimeout(() => { passo(); t = setInterval(() => { passo(); setTimeout(preparar, 1000); }, 2800); }, 700 + pos * 450); }
    }, { threshold: 0.4 }).observe(card);
  });


  /* ---------- Passo a passo: quando a pessoa chega, o tracejado se preenche etapa por etapa até a entrega (uma vez só) ---------- */
  $$('[data-tl]').forEach((tl) => {
    const itens = $$('.tl-i', tl);
    if (itens.length < 2) return;
    const trilho = document.createElement('span');
    trilho.className = 'tl-trilho';
    trilho.setAttribute('aria-hidden', 'true');
    trilho.innerHTML = '<i></i>';
    tl.insertBefore(trilho, tl.firstChild);
    const cheio = trilho.firstChild;
    let k = -1;
    const centro = (el) => {
      const r = el.getBoundingClientRect(), base = tl.getBoundingClientRect();
      return { x: r.left - base.left + r.width / 2, y: r.top - base.top + r.height / 2 };
    };
    const medir = () => {
      const ic = itens.map((x) => x.querySelector('.tl-ic'));
      const a0 = centro(ic[0]), a1 = centro(ic[ic.length - 1]);
      const deitado = Math.abs(a1.x - a0.x) > Math.abs(a1.y - a0.y);
      trilho.classList.toggle('deitado', deitado);
      trilho.style.left = `${a0.x}px`; trilho.style.top = `${a0.y}px`;
      const fimX = a1.x;
      trilho.style.width = deitado ? `${fimX - a0.x}px` : '';
      trilho.style.height = deitado ? '' : `${a1.y - a0.y}px`;
      const total = deitado ? fimX - a0.x : a1.y - a0.y;
      const fim = k >= ic.length - 1;
      const ate = k < 0 ? 0 : fim ? total : (deitado ? centro(ic[k]).x - a0.x : centro(ic[k]).y - a0.y);
      cheio.style.setProperty('--cheio', total > 0 ? `${Math.max(0, 100 - (ate / total) * 100)}%` : '100%');
    };
    medir();
    window.addEventListener('resize', medir);
    const passo = () => {
      k += 1;
      itens.forEach((x, i) => { x.classList.toggle('feito', i <= k); x.classList.toggle('agora', i === k); });
      medir();
      if (k < itens.length - 1) setTimeout(passo, 950);
    };
    const quieto = false;
    tl.classList.add('espera');
    const ob = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      ob.disconnect();
      setTimeout(passo, 200);
    }, { threshold: 0.6, rootMargin: '0px 0px -12% 0px' });
    ob.observe(tl);
  });

  /* ---------- Diagramas: antes e depois no mesmo cartão. Ao chegar, mostra "como chegou" e revela "como ficou" uma vez ---------- */
  $$('[data-ad]').forEach((box) => {
    const ver = (q) => {
      box.classList.toggle('mostra-antes', q === 'antes');
      $$('[data-ad-ver]', box).forEach((bt) => bt.classList.toggle('on', bt.dataset.adVer === q));
    };
    $$('[data-ad-ver]', box).forEach((bt) => bt.addEventListener('click', (e) => { e.stopPropagation(); box.classList.add('mexeu'); ver(bt.dataset.adVer); }));
    const ob = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      ob.disconnect();
      if (box.classList.contains('mexeu')) return;
      box.classList.add('sem-trans'); ver('antes'); void box.offsetHeight; box.classList.remove('sem-trans');
      setTimeout(() => { if (!box.classList.contains('mexeu')) ver('depois'); }, 1700);
    }, { threshold: 0.6 });
    ob.observe(box);
  });

  /* ---------- Início: serviços. Os símbolos trocam a prancha do detalhamento; os cartões entram uma vez ---------- */
  $$('.svx').forEach((sec) => {
    const ob = new IntersectionObserver(([e]) => { if (e.isIntersecting) { sec.classList.add('visto'); ob.disconnect(); } }, { threshold: 0.12 });
    ob.observe(sec);
    const imgs = $$('.svx-dest-img img', sec), bts = $$('.svx-temas button', sec);
    const ver = (j) => {
      imgs.forEach((im, n) => im.classList.toggle('on', n === j));
      bts.forEach((b, n) => { b.classList.toggle('on', n === j); b.setAttribute('aria-selected', n === j ? 'true' : 'false'); });
    };
    bts.forEach((b, j) => {
      b.addEventListener('click', () => ver(j));
      b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') ver(j); });
    });
  });

  /* ---------- Arquitetos: os símbolos do detalhamento abrem as pranchas daquele tema ---------- */
  $$('[data-detalh]').forEach((bt) => bt.addEventListener('click', () => {
    const sec = bt.closest('section');
    const card = sec && $$('[data-projeto]', sec).find((c) => (c.querySelector('figcaption b') || {}).textContent === bt.dataset.detalh);
    if (card) card.click();
  }));

  /* ---------- Nível de detalhe: as partes da prancha real aparecem uma a uma; o número dá zoom naquela parte ---------- */
  $$('[data-nv]').forEach((nv) => {
    const zoom = nv.querySelector('.nv-zoom');
    const tudo = nv.querySelector('[data-nv-tudo]');
    const leg = nv.querySelector('.nv-leg');
    const pins = $$('.nv-pin', nv), partes = $$('.nv-parte', nv), itens = $$('.nv-lista button', nv);
    const nomes = itens.length ? itens.map((b) => b.querySelector('b').textContent) : pins.map((b) => b.getAttribute('aria-label'));
    let tour = null, mexeu = false;
    const marcar = (k) => {
      itens.forEach((b, n) => b.classList.toggle('on', n === k));
      pins.forEach((b, n) => b.classList.toggle('on', n === k));
      if (leg) { leg.textContent = k >= 0 ? `${k + 1} · ${nomes[k]}` : ''; leg.classList.toggle('on', k >= 0); }
    };
    const ver = (k) => {
      marcar(k);
      nv.classList.toggle('perto', k >= 0);
      if (tudo) tudo.hidden = k < 0;
      /* zoom: só a parte escolhida fica nítida; o resto da prancha desfoca */
      if (k < 0) { zoom.style.transform = ''; return; }
      const d = pins[k].dataset;
      /* vidro leve em volta: só a parte escolhida fica nítida */
      ['x', 'y', 'w', 'h'].forEach((c) => zoom.style.setProperty('--f' + c, d[c]));
      const x = +d.x, y = +d.y, w = +d.w, h = +d.h;
      const s = Math.min(0.9 / w, 0.9 / h, 2.2);
      let tx = 0.5 - s * (x + w / 2), ty = 0.5 - s * (y + h / 2);
      tx = Math.min(0, Math.max(1 - s, tx)); ty = Math.min(0, Math.max(1 - s, ty));
      zoom.style.transform = `translate(${(tx * 100).toFixed(2)}%, ${(ty * 100).toFixed(2)}%) scale(${s.toFixed(3)})`;
    };
    const fimMontagem = () => { nv.classList.add('montada'); nv.classList.remove('montando'); marcar(-1); };
    const parar = () => { mexeu = true; clearTimeout(tour); fimMontagem(); };
    itens.forEach((b, n) => b.addEventListener('click', () => { parar(); ver(b.classList.contains('on') && nv.classList.contains('perto') ? -1 : n); }));
    pins.forEach((b, n) => b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); parar(); ver(n); }));
    if (tudo) tudo.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); parar(); ver(-1); });
    nv.classList.add('montando');
    const ob = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      ob.disconnect();
      let n = 0;
      const passo = () => {
        if (mexeu) return;
        if (n < partes.length) {
          partes[n].classList.add('on'); pins[n].classList.add('visto'); marcar(n);
          n += 1; tour = setTimeout(passo, 850);
        } else fimMontagem();
      };
      tour = setTimeout(passo, 150);
    }, { threshold: 0.25 });
    ob.observe(nv.querySelector('.nv-tela'));
  });

  /* ---------- Apresentações e portfólios: duas listas, um botão troca entre elas ---------- */
  $$('.docs-sw').forEach((sw) => {
    const sec = sw.closest('section');
    const bts = $$('[data-docs]', sw);
    bts.forEach((b, j) => b.addEventListener('click', () => {
      bts.forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
      sw.classList.toggle('is-est', j === 1);
      $$('[data-docs-lista]', sec).forEach((l) => { l.hidden = l.dataset.docsLista !== b.dataset.docs; });
      window.dispatchEvent(new Event('resize'));
    }));
  });

  /* ---------- Book: o botão abre o celular por cima, com o fundo desfocado ---------- */
  $$('[data-bkabrir]').forEach((bt) => {
    const m = bt.closest('section').querySelector('[data-bkmodal]');
    if (!m) return;
    document.body.appendChild(m);
    const tela = m.querySelector('[data-bkcel-tela]');
    const fechar = () => { m.hidden = true; document.body.classList.remove('bk-aberto'); bt.focus(); };
    bt.addEventListener('click', () => { if (tela) tela.scrollTop = 0; m.hidden = false; document.body.classList.add('bk-aberto'); m.querySelector('[data-bkfechar]').focus(); });
    m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('[data-bkfechar]')) fechar(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !m.hidden) fechar(); });
  });

  /* ---------- Book no celular: as páginas rolam sozinhas; dá pra rolar com o dedo ---------- */
  $$('[data-bkcel]').forEach((cel) => {
    const tela = cel.querySelector('[data-bkcel-tela]');
    if (!tela || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let vis = false, pausa = 0, pos = 0, raf = 0;
    const parar = () => { pausa = performance.now() + 2500; pos = tela.scrollTop; };
    ['wheel', 'touchstart', 'pointerdown'].forEach((ev) => tela.addEventListener(ev, parar, { passive: true }));
    const passo = (t) => {
      raf = 0;
      if (!vis) return;
      if (t > pausa && !document.hidden) {
        const fim = tela.scrollHeight - tela.clientHeight;
        if (tela.scrollTop >= fim - 1) { pausa = t + 2600; pos = 0; setTimeout(() => tela.scrollTo({ top: 0, behavior: 'smooth' }), 1200); }
        else { pos += .45; tela.scrollTop = pos; }
      } else pos = tela.scrollTop;
      raf = requestAnimationFrame(passo);
    };
    new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis && !raf) raf = requestAnimationFrame(passo); }, { threshold: .3 }).observe(cel);
  });

  /* ---------- Notebook: os slides passam sozinhos pra baixo dentro da tela; dá pra rolar com o dedo ou o mouse ---------- */
  $$('[data-nb]').forEach((nb) => {
    const abas = $$('.nb-aba', nb), pags = $$('.nb-pag', nb);
    const vista = nb.querySelector('.nb-vista');
    const cont = nb.querySelector('[data-nb-n]');
    if (!pags.length || !vista) return;
    let i = 0, k = 0, t = null, visivel = false, pausa = 0;
    const quieto = false;
    const total = () => pags[i].children.length;
    const conta = () => {
      const h = vista.clientHeight || 1;
      k = Math.max(0, Math.min(total() - 1, Math.round(vista.scrollTop / h)));
      if (cont) cont.textContent = String(k + 1).padStart(2, '0') + ' / ' + String(total()).padStart(2, '0');
    };
    const ir = (j) => vista.scrollTo({ top: j * vista.clientHeight, behavior: quieto ? 'auto' : 'smooth' });
    const tit = nb.querySelector('[data-nb-t]');
    let tTit = null;
    const anunciar = () => {
      if (!tit) return;
      const a = abas[i]; const b = a && a.querySelector('b');
      tit.textContent = b ? b.textContent : '';
      tit.classList.remove('on'); void tit.offsetWidth; tit.classList.add('on');
      clearTimeout(tTit); tTit = setTimeout(() => tit.classList.remove('on'), 1900);
    };
    const mostrar = (j, avisar) => {
      i = (j + pags.length) % pags.length;
      abas.forEach((a, n) => { a.classList.toggle('on', n === i); a.setAttribute('aria-selected', n === i ? 'true' : 'false'); });
      pags.forEach((pg, n) => pg.classList.toggle('on', n === i));
      vista.scrollTop = 0;
      conta();
      if (avisar) anunciar();
    };
    const passo = () => {
      clearTimeout(t);
      if (!visivel) return;
      t = setTimeout(() => {
        if (document.hidden || Date.now() < pausa) { espera(); return; }
        conta();
        if (k + 1 < total()) ir(k + 1); else mostrar(i + 1, true);
        passo();
      }, 2600);
    };
    /* parou de mexer: volta a descer logo */
    const espera = () => { clearTimeout(t); if (!visivel) return; t = setTimeout(() => { if (document.hidden || Date.now() < pausa) { espera(); return; } conta(); if (k + 1 < total()) ir(k + 1); else mostrar(i + 1, true); passo(); }, Math.max(300, pausa - Date.now() + 300)); };
    const parar = () => { pausa = Date.now() + 2200; };
    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((ev) => vista.addEventListener(ev, parar, { passive: true }));
    vista.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pausa = Date.now() + 2500; });
    let rq = 0;
    vista.addEventListener('scroll', () => { cancelAnimationFrame(rq); rq = requestAnimationFrame(conta); }, { passive: true });
    abas.forEach((a, n) => a.addEventListener('click', () => { mostrar(n, true); pausa = Date.now() + 2000; passo(); }));
    window.addEventListener('resize', () => { vista.scrollTop = k * vista.clientHeight; });
    conta();
    new IntersectionObserver(([e]) => {
      const antes = visivel;
      visivel = e.isIntersecting;
      if (visivel && !antes) passo();
      if (!visivel) clearTimeout(t);
    }, { threshold: 0.4 }).observe(nb);
  });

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
    // nome sempre com inicial maiúscula (o cliente às vezes digita tudo minúsculo): "mariana m." vira "Mariana M."
    const cap = (w) => (w ? w.charAt(0).toLocaleUpperCase('pt-BR') + w.slice(1) : '');
    const curto = (n) => { const p = String(n || '').trim().replace(/\.$/, '').split(/\s+/).filter(Boolean); return p.length > 1 ? cap(p[0]) + ' ' + p[p.length - 1].charAt(0).toLocaleUpperCase('pt-BR') + '.' : cap(p[0] || ''); };
    // os "destaques" que o cliente marca ficam só na planê: no site, só o texto dele
    const limpo = (t) => String(t || '').replace(/\s*destaques:[\s\S]*$/i, '').trim();
    // serviço em minúsculo, mas siglas ficam (3D, IA, BIM, V-Ray)
    const minusc = (t) => String(t || '').trim().split(/(\s+)/).map((w) => (/^v-ray$/i.test(w) ? 'V-Ray' : /\d/.test(w) || /^[A-ZÀ-Ú]{2,}$/.test(w) || /^ia$/i.test(w) ? w.toUpperCase() : w.toLocaleLowerCase('pt-BR'))).join('');
    const frase = (t) => { const x = String(t || '').trim(); return x ? x.charAt(0).toLocaleUpperCase('pt-BR') + x.slice(1) : ''; };
    const esc = (t) => String(t || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    fetch(URL_SUPA, { method: 'POST', headers: { apikey: CHAVE, Authorization: 'Bearer ' + CHAVE, 'Content-Type': 'application/json' }, body: '{}' })
      .then((r) => (r.ok ? r.json() : []))
      .then((lista) => {
        if (!Array.isArray(lista) || !lista.length) return;
        const estrela = '<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/></svg>';
        avBox.querySelector('[data-avals-lista]').innerHTML = lista.map((a) => `
          <figure class="aval">
            <div class="aval-balao">
              <div class="aval-stars" aria-label="${a.estrelas} de 5">${estrela.repeat(Math.max(1, Math.min(5, a.estrelas || 5)))}</div>
              <blockquote>${esc(limpo(a.texto))}</blockquote>
              ${a.servico ? '<p class="aval-feito">' + esc(minusc(a.servico)) + '</p>' : ''}
            </div>
            <figcaption>
              <span class="aval-ini">${esc(curto(a.nome).charAt(0))}</span>
              <span class="aval-quem"><b>${esc(curto(a.nome))}</b>${a.papel ? '<small>' + esc(frase(a.papel)) + '</small>' : ''}</span>
            </figcaption>
          </figure>`).join('');
        avBox.hidden = false;
        const obAv = new IntersectionObserver(([e]) => { if (e.isIntersecting) { avBox.classList.add('visto'); obAv.disconnect(); } }, { threshold: 0.2 });
        obAv.observe(avBox);
        arruma(avBox.querySelector('[data-avals-lista]'), lista.length, lista);
        destaques(lista);
      })
      .catch(() => {});
    /* destaques: o que mais aparece nas avaliações (no texto e nas opções que o cliente marcou) */
    const TEMAS = [
      ['ótimo atendimento', /atend|atencios|atenc|gentil|educad|simpat|querid|acolh|carinh/, 'atendimento'],
      ['entrega no prazo', /prazo|rapid|agil|pontual|antes do tempo|super rapido|veloc/, 'prazo'],
      ['qualidade impecável', /qualidade|perfeit|impec|lind|incrivel|maravilh|excelente|espetac|\btop\b|realis/, 'qualidade'],
      ['comunicação fácil', /comunica|pacien|disponi|respond|ajuste|escut|entendeu|clara|clareza/, 'comunicação'],
      ['criatividade', /criativ|ideia|sugest|inova/, 'criatividade'],
      ['cuidado com os detalhes', /detalh|caprich|cuidado|minuc/, 'detalhes'],
      ['profissionalismo', /profission|competen|seguranc|confian|organiz|responsab/],
      ['superou as expectativas', /expectativ|surpreend|superou|alem do/],
      ['indicam pra outras pessoas', /recomend|indic/],
      ['voltariam a contratar', /voltar|de novo|novamente|proxim(o|a) projeto|sempre que/],
    ];
    const tira = (t) => String(t || '').toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    /* cada avaliação conta uma vez por tema: pelo que o cliente escreveu e pelas opções que ele marcou ("destaques: …") */
    function temasDe(a) {
      const bruto = String(a.texto || '');
      const m = bruto.match(/destaques:\s*([\s\S]*)$/i);
      const marcados = m ? m[1].split(/[,;\n]/).map((x) => tira(x).trim()).filter(Boolean) : [];
      const texto = tira(bruto.replace(/\s*destaques:[\s\S]*$/i, ''));
      return TEMAS.filter(([, re, tag]) => re.test(texto) || (tag && marcados.some((x) => x.includes(tira(tag)))));
    }
    function destaques(lista) {
      const conta = TEMAS.map((t) => ({ nome: t[0], n: lista.filter((a) => temasDe(a).includes(t)).length })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n);
      if (conta.length < 2) return;
      // número par, pra fechar as linhas certinho no celular
      const mostra = conta.slice(0, conta.length >= 6 ? 6 : conta.length >= 4 ? 4 : 2);
      const caixa = document.createElement('div');
      caixa.className = 'aval-dest';
      caixa.innerHTML = '<span class="aval-dest-t">o que mais aparece nas avaliações</span><div class="aval-dest-l"></div>';
      avBox.appendChild(caixa);
      const l = caixa.querySelector('.aval-dest-l');
      l.innerHTML = mostra.map((x) => `<span class="ad"><b>${esc(x.nome)}</b></span>`).join('');
      const ob = new IntersectionObserver(([e]) => { if (e.isIntersecting) { caixa.classList.add('on'); ob.disconnect(); } }, { threshold: 0.3 });
      ob.observe(caixa);
    }
    /* até 3: grandes e parados; 4 ou mais: passam sozinhos, devagar, sem parar */
    function arruma(rail, n, lista) {
      /* no celular sempre passam sozinhas, lado a lado; no computador, até 3 ficam paradas */
      
      if (n === 1) { rail.classList.add('poucas', 'n1'); return; }
      /* nota + iniciais em cima; embaixo, todas as avaliações passando devagar, sem parar
         (no computador, duas faixas em sentidos opostos). Cartões do mesmo tamanho: nada pula. */
      const cards = Array.from(rail.children);
      const media = (lista.reduce((t, a) => t + (a.estrelas || 5), 0) / lista.length).toFixed(1).replace('.', ',');
      const resumo = document.createElement('div');
      resumo.className = 'aval-resumo';
      resumo.innerHTML = `<b>${media}</b><span class="aval-resumo-e">${'<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/></svg>'.repeat(5)}</span><span class="aval-resumo-n">mais de 100 clientes atendidos · ${lista.length === 1 ? '1 avaliou' : lista.length + ' avaliaram'}</span><span class="aval-resumo-ini">${lista.slice(0, 6).map((a) => `<i>${esc(curto(a.nome).charAt(0))}</i>`).join('')}</span>`;
      rail.before(resumo);
      const duas = window.innerWidth >= 900 && cards.length >= 6;
      const grupos = duas ? [cards.filter((_, i) => i % 2 === 0), cards.filter((_, i) => i % 2 === 1)] : [cards];
      rail.className = 'avals-faixas';
      rail.innerHTML = '';
      grupos.forEach((g, gi) => {
        const faixa = document.createElement('div');
        faixa.className = 'aval-faixa' + (gi === 1 ? ' volta' : '');
        const trilha = document.createElement('div');
        trilha.className = 'aval-trilha';
        // duas cópias seguidas: quando a primeira sai, a segunda já está no lugar (giro contínuo, sem salto)
        // cada volta cobre a tela toda (com poucas avaliações, a sequência se repete) e vai em dobro
        const seq = [];
        while (seq.length * 316 < Math.max(window.innerWidth, 1200) + 316) seq.push(...g);
        [0, 1].forEach((c) => seq.forEach((card, i) => {
          const el = card.cloneNode(true);
          el.style.setProperty('--cor', String((cards.indexOf(card)) % 3));
          if (c || i >= g.length) el.setAttribute('aria-hidden', 'true');
          trilha.appendChild(el);
        }));
        trilha.style.setProperty('--dur', `${Math.max(30, seq.length * 9)}s`);
        faixa.appendChild(trilha);
        rail.appendChild(faixa);
      });
      return;
      const orig = Array.from(rail.children);
      orig.forEach((c) => { const d = c.cloneNode(true); d.setAttribute('aria-hidden', 'true'); rail.appendChild(d); });
      let pos = 0, ult = 0, visivel = false, mexendo = 0;
      const volta = () => rail.children[orig.length].offsetLeft - rail.children[0].offsetLeft;
      new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }, { threshold: 0.05 }).observe(rail);
      ['touchstart', 'pointerdown', 'wheel'].forEach((ev) => rail.addEventListener(ev, () => { mexendo = Date.now() + 2500; }, { passive: true }));
      const anda = (t) => {
        const dt = ult ? Math.min(64, t - ult) : 0; ult = t;
        if (visivel && !document.hidden && Date.now() >= mexendo) {
          pos += dt * 0.025;
          const v = volta();
          if (v > 0 && pos >= v) pos -= v;
          rail.scrollLeft = pos;
        } else { pos = rail.scrollLeft; }
        requestAnimationFrame(anda);
      };
      requestAnimationFrame(anda);
    }
  }

  /* ---------- Trilhos: encaixa quando cabe; degradê só do lado que tem mais ---------- */
  const LADO = '.cmp-rail, .guide-row, .steps, .nb-abas, .pj-thumbs';
  const encaixa = () => {
    $$('.rail:not(.round), .cmp-rail').forEach((t) => {
      const n = t.children.length;
      const pode = window.innerWidth >= 760 && n > 0 && n <= 3 && !t.closest('#pranchas');
      t.classList.remove('cabe');
      if (pode && t.scrollWidth - t.clientWidth < 140) { t.classList.add('cabe'); t.classList.remove('mais-esq', 'mais-dir'); t.scrollLeft = 0; }
    });
    $$(LADO).forEach((t) => {
      if (t.classList.contains('cabe')) return;
      const max = t.scrollWidth - t.clientWidth;
      t.classList.toggle('mais-esq', t.scrollLeft > 4);
      t.classList.toggle('mais-dir', t.scrollLeft < max - 4);
    });
  };
  $$(LADO).forEach((t) => t.addEventListener('scroll', encaixa, { passive: true }));
  window.addEventListener('resize', encaixa);
  window.addEventListener('load', encaixa);
  encaixa();

  /* ---------- Setinhas iguais em todo trilho que tem mais pro lado (e nenhuma quando tudo cabe) ---------- */
  const seta = (d) => `<button type="button" class="rail-btn" aria-label="${d < 0 ? 'anterior' : 'próximo'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="${d < 0 ? 'M15 18l-6-6 6-6' : 'M9 18l6-6-6-6'}"/></svg></button>`;
  $$('.rail:not(.round), .cmp-rail').forEach((t) => {
    let pe = t.nextElementSibling;
    const nova = !pe || !pe.classList.contains('rail-foot');
    if (nova) {
      pe = document.createElement('div');
      pe.className = 'rail-foot rail-foot-x';
      pe.innerHTML = seta(-1) + seta(1);
      t.after(pe);
    }
    const [ant, prox] = pe.querySelectorAll('.rail-btn');
    if (!ant || !prox) return;
    const passo = () => {
      const c = t.firstElementChild;
      return c ? c.getBoundingClientRect().width + (parseFloat(getComputedStyle(t).columnGap) || 12) : t.clientWidth;
    };
    if (nova) {
      ant.addEventListener('click', () => t.scrollBy({ left: -passo(), behavior: 'smooth' }));
      prox.addEventListener('click', () => t.scrollBy({ left: passo(), behavior: 'smooth' }));
    }
    const upd = () => {
      const max = t.scrollWidth - t.clientWidth;
      const tem = max > 4 && !t.classList.contains('cabe');
      pe.classList.toggle('tem-mais', tem);
      pe.classList.toggle('sem-mais', !tem);
      ant.disabled = t.scrollLeft <= 4;
      prox.disabled = t.scrollLeft >= max - 4;
    };
    t.addEventListener('scroll', upd, { passive: true });
    window.addEventListener('resize', upd);
    window.addEventListener('load', upd);
    upd();
  });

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
    cmp.addEventListener('touchend', (e) => { if (!modo && !e.target.closest('.cmp-open')) { e.preventDefault(); abrirCmp(cmp); } modo = ''; });
    /* mouse */
    let arrastando = false, mx = 0, moveu = false;
    cmp.addEventListener('mousedown', (e) => { arrastando = true; mx = e.clientX; moveu = false; e.preventDefault(); });
    window.addEventListener('mousemove', (e) => { if (!arrastando) return; if (Math.abs(e.clientX - mx) > 4) moveu = true; if (moveu) setPos(e.clientX); });
    window.addEventListener('mouseup', (e) => { if (arrastando && !moveu && cmp.contains(e.target) && !e.target.closest('.cmp-open')) abrirCmp(cmp); arrastando = false; });
  });

  /* ---------- Comparação em tela cheia, com zoom ---------- */
  const lupa = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/></svg>';
  $$('[data-cmp]').forEach((cmp) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'cmp-open'; b.setAttribute('aria-label', 'ver maior'); b.innerHTML = lupa;
    ['touchstart', 'mousedown'].forEach((ev) => b.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
    b.addEventListener('click', (e) => { e.stopPropagation(); abrirCmp(cmp); });
    cmp.appendChild(b);
  });
  function abrirCmp(cmp) {
    const ia = cmp.querySelector('.base img'), pr = cmp.querySelector('.over img');
    const cap = cmp.parentElement.querySelector('.cmp-cap');
    abrirCmpSrc(ia.currentSrc || ia.src, pr.currentSrc || pr.src, cap ? cap.innerHTML : '');
  }
  window.abrirCmpSrc = abrirCmpSrc;
  function abrirCmpSrc(iaSrc, prSrc, capHtml) {
    const box = document.createElement('div');
    box.className = 'cmpx';
    box.innerHTML = `<button type="button" class="cmpx-x" aria-label="fechar"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      <div class="cmpx-stage"><div class="cmpx-wrap"><span class="wm-box"><img class="cmpx-ia" src="${iaSrc}" alt=""><i class="wm">lais3d.com.br · @lais_3d</i></span><div class="cmpx-over"><img src="${prSrc}" alt=""></div><div class="cmpx-handle"></div><span class="lbl lb-base">IA</span><span class="lbl lb-over">PRINT</span></div></div>
      <div class="cmpx-foot"><p class="cmpx-cap">${capHtml}</p><div class="cmpx-modo" role="group"><button type="button" data-m="cmp" class="on">comparar</button><button type="button" data-m="zoom">zoom</button></div></div>`;
    document.body.appendChild(box);
    document.documentElement.classList.add('cmpx-aberto');
    const stage = box.querySelector('.cmpx-stage'), wrap = box.querySelector('.cmpx-wrap'), over = box.querySelector('.cmpx-over'), handle = box.querySelector('.cmpx-handle');
    let modo = 'cmp', s = 1, tx = 0, ty = 0;
    const aplicar = () => { wrap.style.transform = `translate(${tx}px,${ty}px) scale(${s})`; };
    const limitar = () => { const w = wrap.offsetWidth, h = wrap.offsetHeight; const mx = (w * s - w) / 2, my = (h * s - h) / 2; tx = Math.max(-mx, Math.min(mx, tx)); ty = Math.max(-my, Math.min(my, ty)); };
    const setPos = (x) => { const r = wrap.getBoundingClientRect(); const pct = Math.max(1, Math.min(99, ((x - r.left) / r.width) * 100)); over.style.clipPath = `inset(0 ${100 - pct}% 0 0)`; handle.style.left = pct + '%'; };
    const setModo = (m) => { modo = m; box.classList.toggle('is-zoom', m === 'zoom'); box.querySelectorAll('.cmpx-modo button').forEach((x) => x.classList.toggle('on', x.dataset.m === m)); if (m === 'zoom') { s = 2.2; } else { s = 1; tx = ty = 0; } limitar(); aplicar(); };
    box.querySelectorAll('.cmpx-modo button').forEach((x) => x.addEventListener('click', () => setModo(x.dataset.m)));
    /* um dedo: no comparar arrasta a linha; no zoom move a imagem. dois dedos: aproxima/afasta */
    let p0 = null, d0 = 0, s0 = 1, t0 = 0;
    const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    stage.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) { d0 = dist(e.touches); s0 = s; if (modo !== 'zoom') { modo = 'zoom'; box.classList.add('is-zoom'); box.querySelectorAll('.cmpx-modo button').forEach((x) => x.classList.toggle('on', x.dataset.m === 'zoom')); } }
      else { const t = e.touches[0]; p0 = { x: t.clientX, y: t.clientY, tx, ty }; if (modo === 'cmp') setPos(t.clientX);
        const agora = Date.now(); if (agora - t0 < 300) { setModo(modo === 'zoom' ? 'cmp' : 'zoom'); } t0 = agora; }
    }, { passive: true });
    stage.addEventListener('touchmove', (e) => {
      e.preventDefault();
      if (e.touches.length === 2 && d0) { s = Math.max(1, Math.min(4, s0 * dist(e.touches) / d0)); limitar(); aplicar(); return; }
      const t = e.touches[0]; if (!p0) return;
      if (modo === 'cmp') setPos(t.clientX); else { tx = p0.tx + t.clientX - p0.x; ty = p0.ty + t.clientY - p0.y; limitar(); aplicar(); }
    }, { passive: false });
    stage.addEventListener('touchend', (e) => { if (e.touches.length < 2) d0 = 0; if (!e.touches.length) { p0 = null; if (modo === 'zoom' && s <= 1.02) setModo('cmp'); } });
    let arr = false;
    stage.addEventListener('mousedown', (e) => { arr = true; p0 = { x: e.clientX, y: e.clientY, tx, ty }; if (modo === 'cmp') setPos(e.clientX); e.preventDefault(); });
    const mm = (e) => { if (!arr) return; if (modo === 'cmp') setPos(e.clientX); else { tx = p0.tx + e.clientX - p0.x; ty = p0.ty + e.clientY - p0.y; limitar(); aplicar(); } };
    const mu = () => { arr = false; };
    window.addEventListener('mousemove', mm); window.addEventListener('mouseup', mu);
    stage.addEventListener('wheel', (e) => { e.preventDefault(); s = Math.max(1, Math.min(4, s * (e.deltaY < 0 ? 1.12 : 0.89))); if (s > 1 && modo !== 'zoom') { modo = 'zoom'; box.classList.add('is-zoom'); box.querySelectorAll('.cmpx-modo button').forEach((x) => x.classList.toggle('on', x.dataset.m === 'zoom')); } if (s === 1) setModo('cmp'); limitar(); aplicar(); }, { passive: false });
    const fechar = () => { box.remove(); document.documentElement.classList.remove('cmpx-aberto'); window.removeEventListener('mousemove', mm); window.removeEventListener('mouseup', mu); document.removeEventListener('keydown', tecla); };
    const tecla = (e) => { if (e.key === 'Escape') fechar(); };
    document.addEventListener('keydown', tecla);
    box.querySelector('.cmpx-x').addEventListener('click', fechar);
    box.addEventListener('click', (e) => { if (e.target === box) fechar(); });
  }
});
