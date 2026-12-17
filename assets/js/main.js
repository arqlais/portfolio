document.addEventListener('DOMContentLoaded', () => {
  const $$ = (sel, raiz = document) => Array.from(raiz.querySelectorAll(sel));

  /* ---------- Cabeçalho ao rolar ---------- */
  const header = document.querySelector('.site-header');
  const onScroll = () => header && header.classList.toggle('scrolled', window.scrollY > 30);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Menu do celular ---------- */
  const navToggle = document.querySelector('.nav-toggle');
  const mobileNav = document.querySelector('.mobile-nav');
  const fecharMenu = () => {
    navToggle.classList.remove('open'); mobileNav.classList.remove('open'); document.body.style.overflow = '';
  };
  if (navToggle && mobileNav) {
    navToggle.addEventListener('click', () => {
      navToggle.classList.toggle('open');
      mobileNav.classList.toggle('open');
      document.body.style.overflow = mobileNav.classList.contains('open') ? 'hidden' : '';
    });
    $$('a', mobileNav).forEach((a) => a.addEventListener('click', fecharMenu));
  }

  /* ---------- Aparecer ao rolar ---------- */
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('in'); revealObs.unobserve(entry.target); }
    });
  }, { threshold: 0.12 });
  $$('.reveal, .reveal-stagger').forEach((el) => revealObs.observe(el));

  /* ---------- Números animados ---------- */
  const countObs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const alvo = parseInt(el.dataset.count, 10);
      const sufixo = document.createElement('span');
      sufixo.textContent = el.dataset.suffix || '';
      el.textContent = '0';
      el.appendChild(sufixo);
      const inicio = performance.now();
      const tick = (agora) => {
        const p = Math.min(1, (agora - inicio) / 1400);
        el.firstChild.textContent = Math.round(alvo * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      countObs.unobserve(el);
    });
  }, { threshold: 0.2 });
  $$('.stat .num').forEach((el) => countObs.observe(el));

  /* ---------- Filtros das grades (galeria e book) + "ver mais" no celular ---------- */
  const celular = () => window.matchMedia('(max-width:600px)').matches;
  $$('[data-grade]').forEach((grade) => {
    const nome = grade.dataset.grade;
    const botoes = $$(`[data-filtros="${nome}"] .filter-btn`);
    const itens = Array.from(grade.children);
    const mais = document.querySelector(`[data-mais="${nome}"]`);
    const botaoMais = mais && mais.querySelector('button');
    const limiteDe = () => parseInt((celular() ? grade.dataset.limiteCelular : grade.dataset.limite) || '0', 10);
    let aberto = false;
    const aplicar = () => {
      const ativo = (botoes.find((b) => b.classList.contains('active')) || {}).dataset?.filter || 'all';
      const limite = limiteDe();
      let mostrados = 0, total = 0;
      itens.forEach((item) => {
        let mostrar = ativo === 'all' || item.dataset.tag === ativo;
        if (mostrar) total++;
        if (mostrar && limite && !aberto && ++mostrados > limite) mostrar = false;
        item.classList.toggle('hide', !mostrar);
      });
      if (mais) mais.classList.toggle('show', !!limite && total > limite);
      if (botaoMais) botaoMais.textContent = aberto ? 'ver menos fotos' : 'ver mais fotos';
    };
    botoes.forEach((b) => b.addEventListener('click', () => {
      botoes.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      aberto = false;
      aplicar();
    }));
    if (botaoMais) botaoMais.addEventListener('click', () => {
      aberto = !aberto; aplicar();
      if (!aberto) grade.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    window.addEventListener('resize', aplicar);
    aplicar();
  });

  /* ---------- Janela de ampliar (todas as imagens com data-lb, navegando dentro do mesmo grupo) ---------- */
  const lightbox = document.querySelector('.lightbox');
  if (lightbox) {
    const lbImg = lightbox.querySelector('img');
    const lbCap = lightbox.querySelector('.lb-cap');
    const navs = $$('.lb-nav', lightbox);
    let grupo = [], pos = 0;
    const fonte = (el) => (el.tagName === 'IMG' ? el : el.querySelector('img'));
    const endereco = (el) => el.dataset.src || fonte(el).currentSrc || fonte(el).src;
    const mostrar = () => {
      const el = grupo[pos];
      lbImg.src = endereco(el);
      lbCap.textContent = el.dataset.caption || (fonte(el) ? fonte(el).alt : '') || '';
    };
    const abrir = (el) => {
      grupo = $$(`[data-lb="${el.dataset.lb}"]`).filter((x) => !x.classList.contains('hide') && !x.closest('[hidden]'));
      pos = Math.max(0, grupo.indexOf(el));
      navs.forEach((n) => { n.style.display = grupo.length > 1 ? '' : 'none'; });
      mostrar();
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
    };
    const fechar = () => { lightbox.classList.remove('open'); document.body.style.overflow = ''; };
    const passo = (d) => { if (grupo.length < 2) return; pos = (pos + d + grupo.length) % grupo.length; mostrar(); };
    $$('[data-lb]').forEach((el) => { if (!el.classList.contains('lb-extra')) el.addEventListener('click', () => abrir(el)); });
    lightbox.querySelector('.lb-close').addEventListener('click', fechar);
    lightbox.querySelector('.lb-prev').addEventListener('click', () => passo(-1));
    lightbox.querySelector('.lb-next').addEventListener('click', () => passo(1));
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) fechar(); });
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') fechar();
      if (e.key === 'ArrowRight') passo(1);
      if (e.key === 'ArrowLeft') passo(-1);
    });
    // deslizar o dedo para trocar de imagem
    let x0 = null;
    lightbox.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    lightbox.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) passo(dx < 0 ? 1 : -1);
      x0 = null;
    });
  }

  /* ---------- Abas (projetos de cada seção) ---------- */
  $$('.switch-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const conjunto = btn.dataset.switch;
      const irmaos = conjunto ? $$(`.switch-btn[data-switch="${conjunto}"]`) : $$('.switch-btn');
      irmaos.forEach((b) => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      const paineis = conjunto ? $$(`[data-pane-de="${conjunto}"]`) : $$('[data-pane]');
      paineis.forEach((p) => {
        p.hidden = p.id !== btn.dataset.target;
        if (!p.hidden) $$('.reveal-stagger', p).forEach((r) => r.classList.add('in'));
      });
    });
  });

  /* ---------- Trilho de slides (setas) ---------- */
  $$('[data-trilho-ir]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const trilho = btn.closest('.proj-wrap, .work-group').querySelector('[data-trilho]');
      const slide = trilho.querySelector('.slide, .proj-card');
      const passo = slide ? slide.getBoundingClientRect().width + 18 : trilho.clientWidth;
      trilho.scrollBy({ left: passo * parseInt(btn.dataset.trilhoIr, 10), behavior: 'smooth' });
    });
  });

  /* ---------- Ano atual ---------- */
  const ano = document.querySelector('.js-year');
  if (ano) ano.textContent = new Date().getFullYear();

  /* ---------- Arrastar para comparar (print × IA) ---------- */
  $$('[data-cmp]').forEach((cmp) => {
    const over = cmp.querySelector('.over');
    const handle = cmp.querySelector('.handle');
    let arrastando = false;
    const setPos = (clientX) => {
      const r = cmp.getBoundingClientRect();
      const pct = Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100));
      over.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
      handle.style.left = pct + '%';
      cmp.classList.add('touched');
    };
    cmp.addEventListener('pointerdown', (e) => { arrastando = true; cmp.setPointerCapture(e.pointerId); setPos(e.clientX); });
    cmp.addEventListener('pointermove', (e) => { if (arrastando) setPos(e.clientX); });
    const soltar = (e) => { arrastando = false; try { cmp.releasePointerCapture(e.pointerId); } catch (_) {} };
    cmp.addEventListener('pointerup', soltar);
    cmp.addEventListener('pointercancel', soltar);
  });
});
