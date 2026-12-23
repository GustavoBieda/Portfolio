// Tema, menu, abertura, canvas de projetos e desenhos de fluxo. Usado em todas as páginas.
(() => {
  const raiz = document.documentElement, $ = (s, b = document) => b.querySelector(s), $$ = (s, b = document) => [...b.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  $$('.tema').forEach((b) => b.addEventListener('click', () => {
    raiz.classList.add('trocando');
    const claro = raiz.classList.toggle('light');
    void document.body.offsetWidth;
    setTimeout(() => raiz.classList.remove('trocando'), 60);
    try { localStorage.setItem('theme', claro ? 'light' : 'dark'); } catch {}
  }));

  const menu = $('#menu'), botao = $('.menu-btn');
  const abrir = (v) => { menu.classList.toggle('aberto', v); botao.setAttribute('aria-expanded', v); };
  botao.addEventListener('click', () => abrir(!menu.classList.contains('aberto')));
  menu.addEventListener('click', (e) => e.target.closest('a') && abrir(false));
  addEventListener('keydown', (e) => e.key === 'Escape' && abrir(false));
  document.addEventListener('click', (e) => { if (!e.target.closest('.topo')) abrir(false); });

  // Aparecer ao rolar e seção atual no menu
  const ver = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('viu'); ver.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.revela').forEach((e) => ver.observe(e));
  if (document.body.classList.contains('inicio')) {
    const links = Object.fromEntries($$('#menu a').map((a) => [a.dataset.sec, a]));
    const atual = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { Object.values(links).forEach((a) => a.classList.remove('aqui')); links[e.target.id]?.classList.add('aqui'); } }), { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section[id]').forEach((s) => atual.observe(s));
  }

  // Abertura: texto digitado
  const alvo = $('[data-frases]');
  if (alvo && !calmo) {
    const frases = alvo.dataset.frases.split('|'); let f = 0, n = frases[0].length, volta = true;
    const passo = () => {
      n += volta ? -1 : 1; alvo.textContent = frases[f].slice(0, n) || '\u200b';
      let t = volta ? 38 : 75;
      if (volta && n === 0) { volta = false; f = (f + 1) % frases.length; t = 400; } else if (!volta && n === frases[f].length) { volta = true; t = 2200; }
      setTimeout(passo, t);
    };
    setTimeout(passo, 2200);
  }

  // Abertura: partículas, só enquanto a seção está visível
  const tela = $('#particulas');
  if (tela && !calmo) {
    const c = tela.getContext('2d'), N = innerWidth < 768 ? 24 : 46; let W, H, pts = [], roda = false;
    const medir = () => { const r = Math.min(devicePixelRatio, 2); W = tela.clientWidth; H = tela.clientHeight; tela.width = W * r; tela.height = H * r; c.setTransform(r, 0, 0, r, 0, 0); };
    medir(); new ResizeObserver(medir).observe(tela);
    pts = Array.from({ length: N }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .45, vy: (Math.random() - .5) * .45, r: Math.random() * 2 + .6, o: Math.random() * .5 + .15 }));
    const quadro = () => {
      if (!roda) return;
      c.clearRect(0, 0, W, H); const cor = raiz.classList.contains('light') ? '12,140,52' : '156,255,147';
      pts.forEach((p, i) => {
        p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
        c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fillStyle = `rgba(${cor},${p.o})`; c.fill();
        for (let j = i + 1; j < pts.length; j++) { const q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y); if (d < 150) { c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.strokeStyle = `rgba(${cor},${.16 * (1 - d / 150)})`; c.lineWidth = .6; c.stroke(); } }
      });
      requestAnimationFrame(quadro);
    };
    new IntersectionObserver(([e]) => { const v = e.isIntersecting; if (v && !roda) { roda = true; quadro(); } else if (!v) roda = false; }).observe(tela);
  }

  // Canvas de projetos: linhas do núcleo até cada nó
  const board = $('#board');
  if (board) {
    const svg = $('.fios', board), core = $('.nucleo', board), nos = $$('.sub-node', board);
    const desenhar = () => {
      if (innerWidth <= 900) return void (svg.innerHTML = '');
      const R = board.getBoundingClientRect(), caixa = (e) => { let x = 0, y = 0, a = e; while (a && a !== board) { x += a.offsetLeft; y += a.offsetTop; a = a.offsetParent; } return { l: x, t: y, r: x + e.offsetWidth, b: y + e.offsetHeight, x: x + e.offsetWidth / 2, y: y + e.offsetHeight / 2 }; };
      const k = caixa(core), lado = { 'g-ia': [], 'g-plat': [], 'g-saas': [], base: [] }; let s = '', q = 0;
      nos.forEach((n) => (lado[n.closest('.grupo').classList[1]] || lado.base).push(n));
      for (const [g, l] of Object.entries(lado)) l.forEach((n, i) => {
        // Cada linha sai de um ponto próprio do núcleo; em cima, dos dois lados da etiqueta
        const b = caixa(n), meio = i - (l.length - 1) / 2, d = g === 'g-ia' ? Math.sign(meio) * 58 + meio * 26 : meio * (g === 'base' ? 56 : 44), a = { 'g-ia': [k.x + d, k.t], 'g-plat': [k.l, k.y + d], 'g-saas': [k.r, k.y + d], base: [k.x + d, k.b] }[g], z = { 'g-ia': [b.x, b.b], 'g-plat': [b.r, b.y], 'g-saas': [b.l, b.y], base: [b.x, b.t] }[g];
        const deLado = g === 'g-plat' || g === 'g-saas', m = deLado ? (a[0] + z[0]) / 2 : (a[1] + z[1]) / 2, p = deLado ? `M${a}C${m} ${a[1]} ${m} ${z[1]} ${z}` : `M${a}C${a[0]} ${m} ${z[0]} ${m} ${z}`;
        s += `<path class="fio" data-s="${n.dataset.slug}" d="${p}"/><circle class="porta" cx="${a[0]}" cy="${a[1]}" r="3.5"/><circle class="porta" cx="${z[0]}" cy="${z[1]}" r="3.5"/><circle class="dado" r="3"><animateMotion dur="${(2.6 + (q % 5) * .5).toFixed(1)}s" begin="-${(q++ * .83 % 3).toFixed(2)}s" repeatCount="indefinite" path="${p}"/></circle>`;
      });
      svg.setAttribute('viewBox', `0 0 ${R.width} ${R.height}`); svg.innerHTML = s;
    };
    new ResizeObserver(desenhar).observe(board); document.fonts?.ready.then(desenhar);
    const acende = (n, v) => { $(`.fio[data-s="${n.dataset.slug}"]`, svg)?.classList.toggle('aceso', v); };
    nos.forEach((n) => { for (const [e, v] of [['pointerenter', 1], ['focus', 1], ['pointerleave', 0], ['blur', 0]]) n.addEventListener(e, () => acende(n, !!v)); });
    const chip = $('.filtro', board);
    const filtrar = (t) => { chip.hidden = !t; $('span', chip).textContent = t || ''; nos.forEach((n) => { const usa = t && n.dataset.usa.split('|').includes(t); n.classList.toggle('aceso', !!usa); n.classList.toggle('apagado', !!t && !usa); $(`.fio[data-s="${n.dataset.slug}"]`, svg)?.classList.toggle('aceso', !!usa); }); };
    chip.addEventListener('click', () => filtrar(''));
    $$('[data-tool]').forEach((b) => b.addEventListener('click', () => { filtrar(b.dataset.tool); board.scrollIntoView({ behavior: calmo ? 'auto' : 'smooth', block: 'start' }); }));
  }

  // Desenhos de fluxo: abas, zoom e arrastar
  $$('.fluxo').forEach((fx) => {
    const paineis = $$('.fpainel', fx), abas = $$('[role=tab]', fx), aplicar = (q, z) => { const t = $('.ftela', q); t.dataset.z = z; t.style.zoom = z; };
    const encaixe = (q) => { const t = $('.ftela', q); return (q.clientWidth - 2) / t.dataset.w; };
    const inicial = (q) => aplicar(q, Math.min(1, Math.max(innerWidth < 700 ? .85 : .8, encaixe(q))));
    const vis = () => $('.fquadro', paineis.find((p) => !p.hidden));
    inicial(vis());
    abas.forEach((a, i) => a.addEventListener('click', () => { abas.forEach((b, j) => { b.setAttribute('aria-selected', i === j); paineis[j].hidden = i !== j; }); inicial(vis()); vis().scrollLeft = 0; }));
    $$('[data-z]', $('.fzoom', fx)).forEach((b) => b.addEventListener('click', () => { const q = vis(), z = +$('.ftela', q).dataset.z; aplicar(q, b.dataset.z === '0' ? Math.min(1.2, encaixe(q)) : Math.min(1.8, Math.max(.35, z * (b.dataset.z === '+' ? 1.2 : 1 / 1.2)))); }));
    $$('.fquadro', fx).forEach((q) => {
      let x = null, s, y, u;
      q.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; x = e.clientX; y = e.clientY; s = q.scrollLeft; u = q.scrollTop; q.classList.add('puxa'); });
      addEventListener('pointermove', (e) => { if (x === null) return; q.scrollLeft = s - e.clientX + x; q.scrollTop = u - e.clientY + y; });
      addEventListener('pointerup', () => { x = null; q.classList.remove('puxa'); });
    });
  });
  // Pontos que correm pelas linhas param fora da tela
  const anima = new IntersectionObserver((es) => es.forEach((e) => $$('svg:not(.ic)', e.target).forEach((s) => (e.isIntersecting ? s.unpauseAnimations() : s.pauseAnimations()))));
  $$('.board, .fluxo').forEach((e) => anima.observe(e));
  // As demos avisam em que etapa estão e o nó correspondente acende
  const acender = (ids) => { const on = new Set(ids); $$('.fno').forEach((n) => n.classList.toggle('ligado', on.has(n.dataset.id))); };
  addEventListener('etapa', (e) => acender(e.detail)); acender(globalThis.etapaAtual); // a demo pode ter começado antes deste arquivo

  // Cursor do site antigo
  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !calmo) {
    const cria = (c) => { const d = document.createElement('div'); d.className = `cur ${c} some`; d.setAttribute('aria-hidden', 'true'); document.body.append(d); return d; };
    const anel = cria('anel'), ponto = cria('ponto'); let x = 0, y = 0, ax = 0, ay = 0, ativo = false;
    const segue = () => { ax += (x - ax) * .24; ay += (y - ay) * .24; anel.style.transform = `translate(${ax}px,${ay}px)`; if (Math.abs(x - ax) + Math.abs(y - ay) > .2) requestAnimationFrame(segue); else ativo = false; };
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      raiz.classList.add('com-cursor'); x = e.clientX; y = e.clientY; ponto.style.transform = `translate(${x}px,${y}px)`;
      const some = !!e.target.closest?.('.demo'); anel.classList.toggle('some', some); ponto.classList.toggle('some', some); anel.classList.toggle('grande', !!e.target.closest?.('a, button, .fquadro'));
      if (!ativo) { ativo = true; requestAnimationFrame(segue); }
    }, { passive: true });
    raiz.addEventListener('pointerleave', () => { anel.classList.add('some'); ponto.classList.add('some'); });
  }
})();
